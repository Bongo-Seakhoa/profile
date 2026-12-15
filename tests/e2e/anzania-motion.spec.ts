import { createHash } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";

// Keep a small failure video alongside the full-size screenshots and DOM trace.
test.use({
  video: { mode: "retain-on-failure", size: { width: 480, height: 300 } },
  trace: { mode: "retain-on-failure", screenshots: false, snapshots: true },
});

async function beginJourney(page: Page, location?: string, manualTime = false) {
  if (manualTime) await page.clock.install();
  await page.goto(location ? `explore/#${location}` : "explore/", {
    waitUntil: "domcontentloaded",
  });
  await expect(page.locator("[data-arrival-gate]")).toBeVisible();
  await expect(
    page.getByText("Anzania is a fictional place.", { exact: true }),
  ).toBeVisible();
  // Let the loading gate use real time. Freeze only the timers that follow it.
  if (manualTime)
    await page.clock.pauseAt(
      new Date((await page.evaluate(() => Date.now())) + 1500),
    );
  await page.locator("[data-begin-journey]").click();
  await expect(page.locator("[data-explorer]")).toBeVisible();

  await expect(page.locator("[data-companion-image]")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute(
    "data-experience-state",
    "exploring",
  );
}

async function chooseCrossing(page: Page, powerId: string) {
  await page.locator("[data-crossing]").click();
  const chooser = page.locator("[data-power-dialog]");
  await expect(chooser).toBeVisible();
  const power = chooser.locator(`[data-power-id="${powerId}"]`);
  await power.click();
  await expect(chooser).toBeHidden();
  await expect(power).toHaveAttribute("aria-pressed", "true");
}

type TransitionTraceEntry = {
  phase: "departure" | "arrival";
  className: string;
  duration: string;
  renderer: string;
  canvasWidth: number;
  canvasHeight: number;
  canvasOpacity: string;
  previousBackground: string;
  currentBackground: string;
};
type TraceWindow = typeof window & {
  __anzaniaTransitionTrace?: TransitionTraceEntry[];
  __anzaniaTransitionObserver?: MutationObserver;
};

async function previewTransition(
  page: Page,
  powerId: string,
  progress: number,
) {
  return page.evaluate(
    async ({ powerId, progress }) => {
      const debugWindow = window as typeof window & {
        __ANZANIA_DEBUG__: {
          previewTransition: (options: {
            powerId: string;
            fromIndex: number;
            toIndex: number;
            progress: number;
          }) => Promise<{
            available: boolean;
            signature: string;
            opaquePixels: number;
            pixelCount: number;
          }>;
        };
      };
      return debugWindow.__ANZANIA_DEBUG__.previewTransition({
        powerId,
        fromIndex: 2,
        toIndex: 3,
        progress,
      });
    },
    { powerId, progress },
  );
}

// Sample the rendered canvas in-page so short lift and landing phases cannot
// fall between Playwright's polling intervals.
async function captureInkPhases(page: Page) {
  return page.evaluate(async () => {
    const root = document.querySelector<HTMLElement>("[data-experience]");
    const companion = document.querySelector<HTMLElement>("[data-companion]");
    const sample = document.createElement("canvas");
    sample.width = 32;
    sample.height = 18;
    const context = sample.getContext("2d", { willReadFrequently: true });
    if (!root || !companion || !context)
      throw new Error("Missing ink recorder inputs");
    const frames: {
      phase: string;
      pose: string | undefined;
      support: string | undefined;
      guide: string | undefined;
      crossing: string | undefined;
      direction: string | undefined;
      heading: string | undefined;
      footX: number;
      companionHidden: boolean;
      painted: boolean;
      contrast: number;
    }[] = [];
    const deadline = performance.now() + 15_000;
    while (performance.now() < deadline) {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
      const stage = document.querySelector<HTMLCanvasElement>(
        "canvas[data-ink-stage]",
      );
      if (!stage || root.dataset.effectRenderer !== "ink" || stage.hidden) {
        if (frames.length) break;
        continue;
      }
      const { phase, pose, support, guide } = stage.dataset;
      const previous = frames.at(-1);
      if (!phase || (previous?.phase === phase && previous.pose === pose))
        continue;
      const { opacity, visibility } = getComputedStyle(stage);
      if (
        Number(opacity) === 0 ||
        visibility !== "visible" ||
        !stage.clientWidth
      )
        continue;
      context.clearRect(0, 0, sample.width, sample.height);
      context.drawImage(stage, 0, 0, sample.width, sample.height);
      const { data } = context.getImageData(0, 0, sample.width, sample.height);
      let opaque = 0;
      let light = 0;
      let dark = 255;
      for (let i = 3; i < data.length; i += 4) {
        if ((data[i] ?? 0) <= 200) continue;
        opaque++;
        const green = data[i - 2] ?? 0;
        light = Math.max(light, green);
        dark = Math.min(dark, green);
      }
      const style = getComputedStyle(companion);
      frames.push({
        phase,
        pose,
        support,
        guide,
        crossing: root.dataset.pilotCrossing,
        direction: root.dataset.travelDirection,
        heading: stage.dataset.heading,
        footX: Number(stage.dataset.footX),
        companionHidden:
          style.visibility === "hidden" ||
          Number(style.opacity) === 0 ||
          companion.getClientRects().length === 0,
        painted: opaque > sample.width * sample.height * 0.9,
        contrast: light - dark,
      });
    }
    return frames;
  });
}

async function waitForTwoPaintFrames(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        window.requestAnimationFrame(() =>
          window.requestAnimationFrame(() => resolve()),
        ),
      ),
  );
}

function pairwiseDifferenceProfiles(frames: readonly Buffer[]) {
  const differences: Array<{
    rootMeanSquare: number;
    changedChannelRatio: number;
  }> = [];
  for (let left = 0; left < frames.length; left += 1) {
    for (let right = left + 1; right < frames.length; right += 1) {
      const leftFrame = frames[left];
      const rightFrame = frames[right];
      if (!leftFrame || !rightFrame) continue;
      let squaredDifference = 0;
      let changedChannels = 0;
      for (let channel = 0; channel < leftFrame.length; channel += 1) {
        const leftValue = leftFrame[channel];
        const rightValue = rightFrame[channel];
        if (leftValue === undefined || rightValue === undefined) continue;
        const delta = Math.abs(leftValue - rightValue);
        squaredDifference += delta * delta;
        if (delta >= 2) changedChannels += 1;
      }
      differences.push({
        rootMeanSquare: Math.sqrt(squaredDifference / leftFrame.length),
        changedChannelRatio: changedChannels / leftFrame.length,
      });
    }
  }
  return differences;
}

// Framing can change through both the image transform and the companion's
// top/left/size transitions. Wait for active CSS transitions and then require
// several geometrically stable frames before sampling the full-body contract.
async function settleCompanionFrame(page: Page) {
  await page.evaluate(async () => {
    const companion = document.querySelector<HTMLElement>("[data-companion]");
    const image = document.querySelector<HTMLElement>("[data-companion-image]");
    if (!companion || !image) return;

    const nextFrame = () =>
      new Promise<void>((resolve) =>
        window.requestAnimationFrame(() => resolve()),
      );

    // Allow a just-applied state class to instantiate its CSS transitions.
    await nextFrame();
    await nextFrame();

    const transitions = companion
      .getAnimations({ subtree: true })
      .filter((animation) => {
        const isCssTransition =
          typeof CSSTransition !== "undefined" &&
          animation instanceof CSSTransition;
        return (
          isCssTransition &&
          animation.playState !== "finished" &&
          animation.playState !== "idle"
        );
      });
    await Promise.allSettled(
      transitions.map((animation) => animation.finished),
    );

    type FrameSnapshot = {
      transform: string;
      imageTop: number;
      imageLeft: number;
      imageWidth: number;
      imageHeight: number;
      companionTop: number;
      companionLeft: number;
      companionWidth: number;
      companionHeight: number;
    };

    let previous: FrameSnapshot | null = null;
    let stableFrames = 0;
    for (let frame = 0; frame < 120 && stableFrames < 4; frame += 1) {
      const imageRect = image.getBoundingClientRect();
      const companionRect = companion.getBoundingClientRect();
      const current: FrameSnapshot = {
        transform: window.getComputedStyle(image).transform,
        imageTop: imageRect.top,
        imageLeft: imageRect.left,
        imageWidth: imageRect.width,
        imageHeight: imageRect.height,
        companionTop: companionRect.top,
        companionLeft: companionRect.left,
        companionWidth: companionRect.width,
        companionHeight: companionRect.height,
      };
      const transformInFlight = image
        .getAnimations()
        .some(
          (animation) =>
            typeof CSSTransition !== "undefined" &&
            animation instanceof CSSTransition &&
            animation.transitionProperty === "transform" &&
            (animation.pending || animation.playState === "running"),
        );
      const stable =
        !transformInFlight &&
        previous !== null &&
        current.transform === previous.transform &&
        Math.abs(current.imageTop - previous.imageTop) < 0.1 &&
        Math.abs(current.imageLeft - previous.imageLeft) < 0.1 &&
        Math.abs(current.imageWidth - previous.imageWidth) < 0.1 &&
        Math.abs(current.imageHeight - previous.imageHeight) < 0.1 &&
        Math.abs(current.companionTop - previous.companionTop) < 0.1 &&
        Math.abs(current.companionLeft - previous.companionLeft) < 0.1 &&
        Math.abs(current.companionWidth - previous.companionWidth) < 0.1 &&
        Math.abs(current.companionHeight - previous.companionHeight) < 0.1;

      stableFrames = stable ? stableFrames + 1 : 0;
      previous = current;
      await nextFrame();
    }

    if (stableFrames < 4) {
      throw new Error(
        "Companion geometry did not settle before framing was sampled.",
      );
    }
  });
}

async function framingMetrics(page: Page) {
  await settleCompanionFrame(page);
  return page.evaluate(() => {
    const avatar = document
      .querySelector<HTMLElement>("[data-companion-image]")
      ?.getBoundingClientRect();
    const panel = document
      .querySelector<HTMLElement>("[data-chapter-panel]")
      ?.getBoundingClientRect();

    if (!avatar || !panel) return null;
    const overlapsPanel = !(
      avatar.right <= panel.left ||
      avatar.left >= panel.right ||
      avatar.bottom <= panel.top ||
      avatar.top >= panel.bottom
    );

    return {
      viewport: { width: window.innerWidth, height: window.innerHeight },
      avatar: {
        top: avatar.top,
        right: avatar.right,
        bottom: avatar.bottom,
        left: avatar.left,
        width: avatar.width,
        height: avatar.height,
      },
      panel: {
        top: panel.top,
        right: panel.right,
        bottom: panel.bottom,
        left: panel.left,
      },
      ratio: avatar.height / window.innerHeight,
      overlapsPanel,
      frameStatus:
        document.querySelector<HTMLElement>("[data-companion]")?.dataset
          .frameStatus,
    };
  });
}

async function toastCollisionMetrics(page: Page) {
  return page.evaluate(() => {
    const toast = document
      .querySelector<HTMLElement>("[data-experience-toast]")
      ?.getBoundingClientRect();
    if (!toast) return null;

    const namedTargets = [
      ["chapter", "[data-chapter-panel]"],
      ["companion", "[data-companion-image]"],
      ["navigation", ".compass-footer"],
      ["topbar", "[data-world-header]"],
      ["landmark", "[data-pilot-action]:not([hidden]) [data-pilot-label]"],
      ["pin", "[data-pilot-action]:not([hidden]) [data-pilot-pin]"],
    ] as const;

    const collisions = namedTargets.flatMap(([name, selector]) => {
      const overlaps = [
        ...document.querySelectorAll<HTMLElement>(selector),
      ].some((element) => {
        const target = element.getBoundingClientRect();
        return (
          target.width > 0 &&
          target.height > 0 &&
          !(
            toast.right <= target.left ||
            toast.left >= target.right ||
            toast.bottom <= target.top ||
            toast.top >= target.bottom
          )
        );
      });
      return overlaps ? [name] : [];
    });

    return {
      toast: {
        top: toast.top,
        right: toast.right,
        bottom: toast.bottom,
        left: toast.left,
      },
      viewport: { width: innerWidth, height: innerHeight },
      collisions,
    };
  });
}

function expectCompleteFullBody(
  metrics: Awaited<ReturnType<typeof framingMetrics>>,
  mark?: { height: number; bottom: number },
) {
  expect(metrics).not.toBeNull();
  if (!metrics) return;

  expect(metrics.avatar.top).toBeGreaterThanOrEqual(-0.5);
  expect(metrics.avatar.left).toBeGreaterThanOrEqual(-0.5);
  expect(metrics.avatar.right).toBeLessThanOrEqual(
    metrics.viewport.width + 0.5,
  );
  expect(metrics.avatar.bottom).toBeLessThanOrEqual(
    metrics.viewport.height + 0.5,
  );
  if (mark) {
    // The desk, mosaic, awnings and observatory tiles establish scale in each painting.
    expect(Math.abs(metrics.avatar.height - mark.height)).toBeLessThan(4);
    expect(Math.abs(metrics.avatar.bottom - mark.bottom)).toBeLessThan(5);
  } else {
    expect(metrics.ratio).toBeGreaterThanOrEqual(0.14);
    expect(metrics.ratio).toBeLessThanOrEqual(0.24);
  }
  expect(metrics.overlapsPanel).toBe(false);
  expect(metrics.frameStatus).toBe("safe");
}

test.describe("Anzania motion and full-body guide", () => {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 844, height: 390 },
    { width: 768, height: 1024 },
    { width: 1024, height: 650 },
    { width: 1440, height: 1000 },
  ]) {
    test(`keeps the full-body guide visible at ${viewport.width}x${viewport.height}`, async ({
      page,
    }) => {
      test.setTimeout(90_000);
      await page.setViewportSize(viewport);
      await beginJourney(page);
      const guide = page.locator("[data-companion]");
      await expect(page.locator("[data-experience]")).not.toHaveClass(
        /is-presenting/,
      );
      await expect(guide).toHaveAttribute("aria-busy", "false");
      await expect(guide).toHaveAttribute("data-frame-status", "safe");
      const frame = await framingMetrics(page);
      expect(frame?.frameStatus).toBe("safe");
      expectCompleteFullBody(frame);
    });
  }

  for (const viewport of [
    { width: 390, height: 844 },
    { width: 844, height: 390 },
  ]) {
    test(`keeps guidance toast inside its safe zone at ${viewport.width}x${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await beginJourney(page, undefined, true);
      await page.clock.fastForward(1200);
      await chooseCrossing(page, "solar-propulsion");
      await page.clock.runFor(34);
      const toast = page.locator("[data-experience-toast]");
      await expect(toast).toContainText("Solar Step");
      await expect(toast).toHaveCSS("opacity", "1");
      await expect(toast).toHaveClass(/is-visible/);

      const metrics = await toastCollisionMetrics(page);
      expect(metrics).not.toBeNull();
      if (!metrics) return;
      expect(metrics.toast.top).toBeGreaterThanOrEqual(0);
      expect(metrics.toast.left).toBeGreaterThanOrEqual(0);
      expect(metrics.toast.right).toBeLessThanOrEqual(metrics.viewport.width);
      expect(metrics.toast.bottom).toBeLessThanOrEqual(metrics.viewport.height);
      expect(metrics.collisions).toEqual([]);
      await page.clock.fastForward(3500);
      await expect(toast).not.toHaveClass(/is-visible/);
    });
  }

  test("keeps the normal-motion guide confirmation in bounds on desktop", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "chrome-desktop");
    await page.setViewportSize({ width: 1280, height: 720 });
    await beginJourney(page, "context-chamber", true);
    await page.clock.fastForward(1200);
    await page.locator("[data-options-button]").click();
    await page.locator("[data-options-dialog] [data-change-guide]").click();
    await page.locator('[data-guide-id="dn-f-afr-02"]').click();
    await page.clock.runFor(34);
    const toast = page.locator("[data-experience-toast]");
    await expect(toast).toContainText("Nia");
    await expect(toast).toHaveClass(/is-visible/);
    await expect
      .poll(() =>
        toast.evaluate((element) => {
          const box = element.getBoundingClientRect();
          return (
            Number(getComputedStyle(element).opacity) >= 0.99 &&
            box.left >= 0 &&
            box.top >= 0 &&
            box.right <= window.innerWidth &&
            box.bottom <= window.innerHeight
          );
        }),
      )
      .toBe(true);
  });

  for (const { action, name, viewport } of [
    {
      action: "workbench",
      name: "Working table",
      viewport: { width: 1024, height: 768 },
    },
    {
      action: "source-books",
      name: "Source books",
      viewport: { width: 1280, height: 720 },
    },
  ]) {
    test(`keeps the compact ${name} label attached and clear`, async ({
      page,
    }, testInfo) => {
      test.skip(testInfo.project.name !== "chrome-desktop");
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await beginJourney(page, "context-chamber");
      const waypoint = page.locator(`[data-pilot-action="${action}"]`);
      const label = waypoint.locator("[data-pilot-label]");
      await expect(label).toHaveText(name);
      const labelBox = await label.boundingBox();
      const pinBox = await waypoint.locator("[data-pilot-pin]").boundingBox();
      if (!labelBox || !pinBox) throw new Error(`${name} waypoint is missing`);
      expect(labelBox.y + labelBox.height).toBeLessThanOrEqual(pinBox.y);
      expect(labelBox.x).toBeGreaterThanOrEqual(0);
      expect(labelBox.x + labelBox.width).toBeLessThanOrEqual(viewport.width);
      expect(labelBox.x).toBeLessThan(pinBox.x + pinBox.width / 2);
      expect(labelBox.x + labelBox.width).toBeGreaterThan(
        pinBox.x + pinBox.width / 2,
      );
      await label.click();
      await expect(page.locator("[data-chamber-dialog]")).toBeVisible();
    });
  }

  test("preserves full-body framing through look-back, traversal and return", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await beginJourney(page);

    await expect(page.locator("[data-companion]")).toHaveAttribute(
      "data-at-ease",
      "amani",
    );
    await expect(page.locator("[data-experience]")).not.toHaveClass(
      /is-presenting/,
    );
    const before = await framingMetrics(page);
    expectCompleteFullBody(before);

    await page.keyboard.down("l");
    await expect(page.locator("[data-experience]")).toHaveClass(
      /is-looking-back/,
    );
    await expect(page.locator("[data-companion]")).toHaveAttribute(
      "data-guide-pose",
      "lookback",
    );
    const lookingBack = await framingMetrics(page);
    expectCompleteFullBody(lookingBack);
    expect(
      Math.abs((lookingBack?.ratio ?? 0) - (before?.ratio ?? 0)),
    ).toBeLessThan(0.005);
    await page.keyboard.up("l");
    await expect(page.locator("[data-experience]")).not.toHaveClass(
      /is-looking-back/,
    );

    await chooseCrossing(page, "solar-propulsion");
    await expect(page.locator("[data-selected-ability-name]")).toHaveText(
      "Solar Step",
    );

    const shortcutsDispatched = await page.evaluate(
      () =>
        new Promise<boolean>((resolve, reject) => {
          const experience =
            document.querySelector<HTMLElement>("[data-experience]");
          const nextButton = document.querySelector<HTMLButtonElement>(
            "[data-next-location]",
          );
          if (!experience || !nextButton) {
            reject(new Error("Traversal shortcut probe could not start."));
            return;
          }

          const timeout = window.setTimeout(() => {
            observer.disconnect();
            reject(new Error("Traversal shortcut probe timed out."));
          }, 10_000);

          const observeTraversal = () => {
            if (
              document.documentElement.dataset.experienceState !==
                "traversing" ||
              !experience.classList.contains("is-traversing") ||
              !experience.classList.contains("is-solar-propelling")
            ) {
              return;
            }

            for (const key of ["m", "g"]) {
              window.dispatchEvent(
                new KeyboardEvent("keydown", {
                  key,
                  code: `Key${key.toUpperCase()}`,
                  bubbles: true,
                }),
              );
            }
            window.clearTimeout(timeout);
            observer.disconnect();
            resolve(true);
          };

          const observer = new MutationObserver(observeTraversal);
          observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["data-experience-state"],
          });
          observer.observe(experience, {
            attributes: true,
            attributeFilter: ["class"],
          });
          observeTraversal();
          nextButton.click();
        }),
    );
    expect(shortcutsDispatched).toBe(true);
    await expect(page.locator("[data-map-dialog]")).not.toBeVisible();
    await expect(page.locator("[data-guide-dialog]")).not.toBeVisible();
    await expect(page.locator("canvas[data-ink-stage]")).toHaveAttribute(
      "data-guide",
      "amani",
    );
    await expect(page.locator("[data-location-name]")).toHaveText("Stone Pass");
    await expect(page.locator("html")).toHaveAttribute(
      "data-experience-state",
      "exploring",
    );
    await expect(page.locator("[data-companion]")).toHaveAttribute(
      "data-at-ease",
      "amani",
    );
    expectCompleteFullBody(await framingMetrics(page), {
      height: 254,
      bottom: 694,
    });
  });

  test("renders four distinct WebGL crossings if the guide sheet fails to load", async ({
    page,
  }, testInfo) => {
    // Four live crossings, each with three pixel readbacks.
    test.setTimeout(4 * 60_000);
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    const testViewport =
      testInfo.project.name === "chrome-mobile"
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 };
    await page.setViewportSize(testViewport);
    await page.route("**/immersive/ink/amani.webp", (route) => route.abort());
    await beginJourney(page, "garden-origins");

    await expect(
      page.locator(
        "[data-power-transition], .scene__sky, .scene__light-rays, .scene__weather, .scene__environment, .scene__cursor-field",
      ),
    ).toHaveCount(0);

    const abilities = [
      {
        id: "dune-surfing",
        className: "is-dune-surfing",
        duration: "2100ms",
      },
      {
        id: "sand-teleportation",
        className: "is-sand-teleporting",
        duration: "2350ms",
      },
      {
        id: "solar-propulsion",
        className: "is-solar-propelling",
        duration: "2250ms",
      },
      {
        id: "reality-bending",
        className: "is-reality-bending",
        duration: "2400ms",
      },
    ] as const;
    const signatures = new Set<string>();
    const midpointSignatures = new Set<string>();
    const startSignatures = new Set<string>();
    const endSignatures = new Set<string>();
    const frameSamples: Buffer[] = [];
    const sceneCanvas = page.locator("[data-scene-effects]");
    const scene = await page.locator(".scene").boundingBox();
    if (!scene) throw new Error("Missing scene");
    expect(scene.width).toBeGreaterThanOrEqual(testViewport.width - 1);
    expect(scene.height).toBeGreaterThanOrEqual(
      testViewport.height *
        (testViewport.width < testViewport.height ? 0.5 : 1) -
        1,
    );

    for (const ability of abilities) {
      await chooseCrossing(page, ability.id);
      const outgoingBackground = await page
        .locator("[data-scene-current]")
        .evaluate((element) => (element as HTMLElement).style.backgroundImage);

      await page.evaluate(() => {
        const traceWindow = window as TraceWindow;
        const experience =
          document.querySelector<HTMLElement>("[data-experience]");
        const canvas = document.querySelector<HTMLCanvasElement>(
          "[data-scene-effects]",
        );
        const previous = document.querySelector<HTMLElement>(
          "[data-scene-previous]",
        );
        const current = document.querySelector<HTMLElement>(
          "[data-scene-current]",
        );
        if (!experience || !canvas || !previous || !current) {
          throw new Error(
            "Transition recorder could not find the scene layers.",
          );
        }

        traceWindow.__anzaniaTransitionObserver?.disconnect();
        traceWindow.__anzaniaTransitionTrace = [];

        const recordPhase = () => {
          const phase = experience.dataset.transitionPhase;
          if (phase !== "departure" && phase !== "arrival") return;
          if (
            traceWindow.__anzaniaTransitionTrace?.some(
              (entry) => entry.phase === phase,
            )
          ) {
            return;
          }

          const rect = canvas.getBoundingClientRect();
          traceWindow.__anzaniaTransitionTrace?.push({
            phase,
            className: experience.className,
            duration: getComputedStyle(document.documentElement)
              .getPropertyValue("--ability-duration")
              .trim(),
            renderer: experience.dataset.effectRenderer ?? "css-fallback",
            canvasWidth: rect.width,
            canvasHeight: rect.height,
            canvasOpacity: getComputedStyle(canvas).opacity,
            previousBackground: previous.style.backgroundImage,
            currentBackground: current.style.backgroundImage,
          });
        };

        const observer = new MutationObserver(recordPhase);
        observer.observe(experience, {
          attributes: true,
          attributeFilter: ["data-transition-phase", "class"],
        });
        traceWindow.__anzaniaTransitionObserver = observer;
      });

      await page.locator("[data-next-location]").click();
      const experience = page.locator("[data-experience]");
      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const traceWindow = window as TraceWindow;
              return Boolean(
                traceWindow.__anzaniaTransitionTrace?.some(
                  (entry) => entry.phase === "departure",
                ),
              );
            }),
          { timeout: 10_000 },
        )
        .toBe(true);
      await expect(page.locator("html")).toHaveAttribute(
        "data-experience-state",
        "exploring",
        { timeout: 12_000 },
      );
      await expect(experience).not.toHaveAttribute("data-transition-phase");

      const trace = await page.evaluate(() => {
        const traceWindow = window as TraceWindow;
        traceWindow.__anzaniaTransitionObserver?.disconnect();
        return traceWindow.__anzaniaTransitionTrace ?? [];
      });

      expect(trace.map((entry) => entry.phase)).toEqual([
        "departure",
        "arrival",
      ]);
      const departure = trace[0];
      const arrival = trace[1];
      if (!departure || !arrival) {
        throw new Error(`Missing transition phases for ${ability.id}`);
      }
      expect(departure.className).toContain(ability.className);
      expect(departure.duration).toBe(ability.duration);
      expect(departure.canvasWidth).toBeGreaterThanOrEqual(scene.width - 1);
      expect(departure.canvasHeight).toBeGreaterThanOrEqual(scene.height - 1);
      expect(departure.previousBackground).toBe(outgoingBackground);
      expect(departure.currentBackground).not.toBe(outgoingBackground);
      expect(arrival.className).toContain(ability.className);
      expect(departure.renderer).toBe("webgl");
      expect(arrival.renderer).toBe("webgl");
      expect(departure.canvasOpacity).toBe("1");
      expect(arrival.canvasOpacity).toBe("1");
      await expect(sceneCanvas).toHaveAttribute("data-relief", /-outer$/);
      await expect(sceneCanvas).toHaveCSS("opacity", "1");
      await expect(sceneCanvas).not.toHaveClass(/is-active/);

      await page.mouse.move(testViewport.width / 2, testViewport.height / 2);
      await waitForTwoPaintFrames(page);
      const preview = await previewTransition(page, ability.id, 0.5);

      expect(preview.available).toBe(true);
      expect(preview.opaquePixels).toBeGreaterThan(preview.pixelCount * 0.99);
      midpointSignatures.add(preview.signature);
      await expect(sceneCanvas).toHaveCSS("opacity", "1");
      await waitForTwoPaintFrames(page);
      const frame = await sceneCanvas.screenshot({
        animations: "disabled",
      });
      signatures.add(createHash("sha256").update(frame).digest("hex"));
      const sample = await sharp(frame)
        .resize(64, 36, { fit: "fill" })
        .removeAlpha()
        .raw()
        .toBuffer();
      const mean =
        sample.reduce((total, value) => total + value, 0) / sample.length;
      const standardDeviation = Math.sqrt(
        sample.reduce((total, value) => total + Math.pow(value - mean, 2), 0) /
          sample.length,
      );
      expect(standardDeviation).toBeGreaterThan(12);
      frameSamples.push(sample);

      for (const endpoint of [
        { progress: 0, signatures: startSignatures },
        { progress: 1, signatures: endSignatures },
      ]) {
        const endpointPreview = await previewTransition(
          page,
          ability.id,
          endpoint.progress,
        );
        expect(endpointPreview.available).toBe(true);
        expect(endpointPreview.opaquePixels).toBeGreaterThan(
          endpointPreview.pixelCount * 0.99,
        );
        endpoint.signatures.add(endpointPreview.signature);
      }

      await page.evaluate(() => {
        (
          window as typeof window & {
            __ANZANIA_DEBUG__: { clearTransitionPreview: () => void };
          }
        ).__ANZANIA_DEBUG__.clearTransitionPreview();
      });
      await expect(sceneCanvas).toHaveAttribute("data-relief", /-outer$/);
      await expect(sceneCanvas).toHaveCSS("opacity", "1");
    }

    expect(signatures.size).toBe(abilities.length);
    expect(midpointSignatures.size).toBe(abilities.length);
    expect(startSignatures.size).toBe(1);
    expect(endSignatures.size).toBe(1);
    const frameDifferences = pairwiseDifferenceProfiles(frameSamples);
    expect(
      Math.min(...frameDifferences.map(({ rootMeanSquare }) => rootMeanSquare)),
    ).toBeGreaterThan(3);
    expect(
      Math.min(
        ...frameDifferences.map(
          ({ changedChannelRatio }) => changedChannelRatio,
        ),
      ),
    ).toBeGreaterThan(0.05);
    expect(pageErrors).toEqual([]);
  });

  test("keeps a painted crossing when WebGL is unavailable", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "chrome-desktop",
      "The controlled fallback check runs once on desktop Chrome.",
    );
    await page.addInitScript({
      content: `(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          if (type === "webgl" || type === "experimental-webgl") return null;
          return original.call(this, type, ...args);
        };
      })();`,
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route("**/immersive/ink/amani.webp", (route) => route.abort());
    await beginJourney(page, "garden-origins");

    await chooseCrossing(page, "reality-bending");
    await page.locator("[data-next-location]").click();
    const experience = page.locator("[data-experience]");
    await expect(experience).toHaveAttribute(
      "data-effect-renderer",
      "css-fallback",
    );
    await expect(page.locator("html")).toHaveAttribute(
      "data-experience-state",
      "traversing",
    );
    await page.waitForTimeout(420);

    const fallbackFrame = await page.evaluate(() => {
      const style = (selector: string) => {
        const element = document.querySelector<HTMLElement>(selector);
        if (!element) throw new Error(`Missing fallback layer: ${selector}`);
        return getComputedStyle(element);
      };
      const previous = style(".scene__image--previous");
      const current = style(".scene__image--current");
      const previousForeground = style(".scene__foreground--previous");
      const currentForeground = style(".scene__foreground--current");
      return {
        backgroundOpacity: Number(previous.opacity) + Number(current.opacity),
        foregroundOpacity:
          Number(previousForeground.opacity) +
          Number(currentForeground.opacity),
        previousAnimation: previous.animationName,
        currentAnimation: current.animationName,
        previousForegroundAnimation: previousForeground.animationName,
        currentForegroundAnimation: currentForeground.animationName,
        canvasOpacity: style("[data-scene-effects]").opacity,
      };
    });

    expect(fallbackFrame.backgroundOpacity).toBeGreaterThan(0.8);
    expect(fallbackFrame.foregroundOpacity).toBeGreaterThan(0.5);
    expect(fallbackFrame.previousAnimation).toContain("cinematic-fold-out");
    expect(fallbackFrame.currentAnimation).toContain("cinematic-fold-in");
    expect(fallbackFrame.previousForegroundAnimation).toContain(
      "cinematic-foreground-out",
    );
    expect(fallbackFrame.currentForegroundAnimation).toContain(
      "cinematic-foreground-in",
    );
    expect(fallbackFrame.canvasOpacity).toBe("0");

    await expect(page.locator("html")).toHaveAttribute(
      "data-experience-state",
      "exploring",
      { timeout: 12_000 },
    );
    await expect(page.locator("[data-location-name]")).toHaveText(
      "Archive of Echoes",
    );
  });

  test("hands an active crossing to the CSS fallback after context loss", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "chrome-desktop",
      "The controlled context-loss check runs once on desktop Chrome.",
    );
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route("**/immersive/ink/amani.webp", (route) => route.abort());
    await beginJourney(page, "garden-origins");
    await chooseCrossing(page, "dune-surfing");
    await page.locator("[data-next-location]").click();

    const experience = page.locator("[data-experience]");
    const sceneCanvas = page.locator("[data-scene-effects]");
    await expect(experience).toHaveAttribute("data-effect-renderer", "webgl");
    await sceneCanvas.dispatchEvent("webglcontextlost");
    await expect(experience).toHaveAttribute(
      "data-effect-renderer",
      "css-fallback",
    );
    await expect(experience).not.toHaveClass(/has-scene-effects/);
    await expect(sceneCanvas).toHaveCSS("opacity", "0");

    const paintedOpacity = await page.evaluate(() => {
      const opacity = (selector: string) => {
        const element = document.querySelector<HTMLElement>(selector);
        return element ? Number(getComputedStyle(element).opacity) : 0;
      };
      return (
        opacity(".scene__image--previous") + opacity(".scene__image--current")
      );
    });
    expect(paintedOpacity).toBeGreaterThan(0.5);

    await expect(page.locator("html")).toHaveAttribute(
      "data-experience-state",
      "exploring",
      { timeout: 12_000 },
    );
  });

  test("matches guide support to the terrain while keeping the doorway and reading panel clear", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "chrome-desktop");
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: "reduce" });

    for (const [location, support, width, height, guideHeight, footY] of [
      ["threshold-dunes/inside", "ground", 390, 844, 278, 418],
      ["threshold-dunes/inside", "ground", 1440, 900, 503, 755],
      ["bazaar-skill", "ground", 1440, 900, 311, 700],
      ["bazaar-skill", "ground", 390, 844, 208, 408],
      ["garden-origins", "hover", 1440, 900],
      ["garden-origins/inside", "ground", 390, 844, 170, 322],
      ["garden-origins/inside", "ground", 1440, 900, 230, 583],
      ["forge-resolve", "ground", 390, 844],
      ["forge-resolve", "ground", 1440, 900, 155, 777],
      ["forge-resolve/inside", "hover", 1440, 900, 171, 662],
      ["archive-echoes", "ground", 1024, 768],
      ["observatory-horizons", "flight", 390, 844],
      ["observatory-horizons/inside", "ground", 390, 844, 179, 350],
      ["observatory-horizons/inside", "ground", 1440, 900, 233, 777],
      ["oasis-audience", "hover", 390, 844],
      ["oasis-audience/inside", "ground", 390, 844, 260, 423],
      ["oasis-audience/inside", "ground", 1440, 900, 442, 777],
      ["stone-pass", "ground", 1440, 900, 254, 694],
      ["context-chamber", "ground", 1440, 900, 401, 777],
      ["bazaar-skill/inside", "ground", 1440, 900, 401, 765],
    ] as const) {
      await test.step(location, async () => {
        await page.goto("about:blank");
        await page.setViewportSize({ width, height });
        await beginJourney(page, location);
        const guide = page.locator("[data-companion]");
        await expect(guide).toHaveAttribute("data-support", support);
        expect(
          await guide.evaluate((el) => el.hasAttribute("data-grounded")),
        ).toBe(support === "ground");
        await expect(page.locator("[data-experience]")).not.toHaveClass(
          /is-presenting/,
        );
        await expect(guide).toHaveAttribute("data-at-ease", "amani");
        const frame = await framingMetrics(page);
        expectCompleteFullBody(
          frame,
          guideHeight && footY
            ? { height: guideHeight, bottom: footY }
            : undefined,
        );
        if (guideHeight) {
          const marker = page.locator(
            '[data-pilot-action][data-primary="true"]:not([hidden])',
          );
          await marker.click({ trial: true });
        }
        const entry = await page
          .locator('[data-pilot-action][data-primary="true"]:not([hidden])')
          .boundingBox();
        if (!entry || !frame) throw new Error("Missing guide or primary pin");
        expect(
          frame.avatar.right <= entry.x ||
            frame.avatar.left >= entry.x + entry.width ||
            frame.avatar.bottom <= entry.y ||
            frame.avatar.top >= entry.y + entry.height,
        ).toBe(true);
      });
    }
  });

  test("paints the ink crossing and supports Skip and browser history", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await beginJourney(page, undefined, true);
    const experience = page.locator("[data-experience]");
    const skip = page.locator("[data-pilot-skip]");

    await page.locator("[data-next-location]").click();
    await expect(experience).toHaveAttribute("data-effect-renderer", "ink");
    await expect(experience).toHaveAttribute("data-pilot-crossing", "dune");
    const stage = page.locator("canvas[data-ink-stage]");
    await expect(stage).toBeVisible();
    await expect(stage).toHaveAttribute("data-guide", "amani");
    await skip.click();
    await expect(page).toHaveURL(/#stone-pass$/);
    await expect(experience).toHaveAttribute("data-pilot-setting", "pass");
    await expect(experience).not.toHaveAttribute("data-pilot-crossing");
    await expect(skip).toBeHidden();
    await expect(stage).toBeHidden();

    await page.locator('[data-pilot-action="chamber-enter"]').click();
    await skip.click();
    await expect(page).toHaveURL(/#context-chamber$/);
    await expect(experience).toHaveAttribute("data-pilot-setting", "chamber");

    await page.clock.resume();
    await page.goBack();
    await expect(page).toHaveURL(/#stone-pass$/);
    await expect(experience).toHaveAttribute("data-pilot-setting", "pass");
    await expect(experience).toHaveAttribute("data-scene-mode", "outer");

    await page.goForward();
    await expect(page).toHaveURL(/#context-chamber$/);
    await expect(experience).toHaveAttribute("data-pilot-setting", "chamber");
    await expect(experience).toHaveAttribute("data-scene-mode", "inner");
  });

  test("preserves Observatory look-back orientation after arrival settles", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "chrome-desktop");
    await page.setViewportSize({ width: 1900, height: 800 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await beginJourney(page, "observatory-horizons/inside", true);

    const experience = page.locator("[data-experience]");
    const guide = page.locator("[data-companion-image]");
    const facing = () =>
      guide.evaluate(
        (element) =>
          new DOMMatrixReadOnly(getComputedStyle(element).transform).m11,
      );
    await expect(experience).toHaveClass(/is-presenting/);
    await page.keyboard.down("l");
    try {
      await expect(guide).toHaveAttribute("data-guide-pose", "lookback");
      await expect.poll(facing).toBeGreaterThan(0.99);
      await page.clock.fastForward(1150);
      await expect(experience).not.toHaveClass(/is-presenting/);
      await expect(guide).toHaveAttribute("data-guide-pose", "lookback");
      await page.clock.resume();
      await waitForTwoPaintFrames(page);
      expect(await facing()).toBeGreaterThan(0.99);
    } finally {
      await page.keyboard.up("l");
    }
    await expect(guide).toHaveAttribute("data-guide-pose", "idle");
  });

  test("points from the landing hand to the Forge doorway", async ({
    page,
  }, testInfo) => {
    await page.setViewportSize(
      testInfo.project.name === "chrome-mobile"
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
    );
    await page.emulateMedia({ reducedMotion: "no-preference" });
    test.setTimeout(90_000);
    await beginJourney(page, "archive-echoes", true);

    // Sample on animation frames before the landing canvas is cleared.
    await page.locator("[data-next-location]").click();
    await expect(page.locator("canvas[data-ink-stage]")).toBeVisible();
    await page.clock.fastForward(3600);
    const sample = await page.waitForFunction(() => {
      const stage = document.querySelector<HTMLCanvasElement>(
        "canvas[data-ink-stage]",
      );
      if (!stage || stage.hidden || stage.dataset.phase !== "land") return;
      const { gesture, handX, beaconX } = stage.dataset;
      if (gesture !== "left" && gesture !== "right") return;
      const rect = stage.getBoundingClientRect();
      const pxPerUnit = rect.height / 900;
      return {
        gesture,
        hand: rect.left + Number.parseFloat(handX ?? "") * pxPerUnit,
        beacon: rect.left + Number.parseFloat(beaconX ?? "") * pxPerUnit,
      };
    });
    const landing = await sample.jsonValue();
    await page.clock.resume();
    if (!landing) throw new Error("Missing Forge landing gesture");
    await expect(page).toHaveURL(/#forge-resolve$/);
    await expect(page.locator("canvas[data-ink-stage]")).toBeHidden();
    await waitForTwoPaintFrames(page);
    const pin = page.locator(
      '[data-pilot-action][data-primary="true"]:not([hidden]) .pilot-waypoint__pin',
    );
    await expect(pin).toBeVisible();
    const box = await pin.boundingBox();
    if (!box) throw new Error("Missing Forge doorway pin");
    const center = box.x + box.width / 2;
    // The live pin can pan with the pointer after the canvas hands off.
    const pan = await page.locator("[data-pilot-waypoints]").evaluate((el) => {
      const { transform } = getComputedStyle(el);
      return transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m41;
    });
    expect(Number.isFinite(landing.hand)).toBe(true);
    expect(Math.abs(landing.beacon - center)).toBeLessThanOrEqual(
      2 + Math.abs(pan),
    );
    expect(landing.gesture).toBe(landing.hand < center ? "right" : "left");
  });

  test("Sandfold changes surface between Stone Pass and the Garden", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    test.setTimeout(90_000);
    await beginJourney(page, "stone-pass", true);
    await chooseCrossing(page, "sand-teleportation");
    for (const [control, destination, from, to, waterPhase] of [
      ["next", "garden-origins", "sand", "water", "arrival"],
      ["previous", "stone-pass", "water", "sand", "departure"],
    ] as const) {
      await test.step(`${from} to ${to}`, async () => {
        const water = page.locator(
          '[data-pilot-crossing="sand"] canvas[data-ink-stage]' +
            `[data-from-surface="${from}"][data-to-surface="${to}"]` +
            `[data-phase="${waterPhase}"][data-medium="water"]`,
        );
        await page.locator(`[data-${control}-location]`).click();
        await expect(page.locator("canvas[data-ink-stage]")).toBeVisible();
        await page.clock.fastForward(waterPhase === "arrival" ? 2400 : 800);
        await expect(water).toBeVisible();
        await page.clock.fastForward(3300);
        await expect(page).toHaveURL(new RegExp(`#${destination}$`));
        await expect(page.locator("canvas[data-ink-stage]")).toBeHidden();
        await expect(page.locator("html")).toHaveAttribute(
          "data-experience-state",
          "exploring",
        );
      });
    }
  });

  test("paints each ink crossing in both directions and settles on the new terrain", async ({
    page,
  }) => {
    test.setTimeout(8 * 30_000);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await beginJourney(page, "garden-origins", true);

    const experience = page.locator("[data-experience]");
    const guide = page.locator("[data-companion]");
    const crossings = [
      {
        control: "next",
        direction: "forward",
        destination: "archive-echoes",
        support: "ground",
      },
      {
        control: "previous",
        direction: "backward",
        destination: "garden-origins",
        support: "hover",
      },
    ] as const;
    for (const [id, name] of [
      ["dune-surfing", "dune"],
      ["sand-teleportation", "sand"],
      ["solar-propulsion", "solar"],
      ["reality-bending", "fold"],
    ] as const) {
      await chooseCrossing(page, id);
      for (const crossing of crossings) {
        await test.step(`${name} ${crossing.direction}`, async () => {
          const [frames] = await Promise.all([
            captureInkPhases(page),
            (async () => {
              await page.locator(`[data-${crossing.control}-location]`).click();
              const stage = page.locator("canvas[data-ink-stage]");
              await expect(stage).toBeVisible();
              // Sample across the whole painting, including both edges of the fold.
              for (let frame = 0; frame < 23; frame++)
                await page.clock.fastForward(185);
            })(),
          ]);
          // Check actual projected motion, independent of the direction on the buttons.
          if (name === "dune" || name === "solar") {
            const launch = frames
              .filter((f) => f.phase === "departure")
              .map((f) => f.footX);
            const sign = crossing.direction === "forward" ? 1 : -1;
            expect(launch.some((x) => (x - (launch[0] ?? x)) * sign > 12)).toBe(
              true,
            );
          }
          const settling = crossing.support === "ground" ? "land" : "hover";
          const phases = frames
            .map((frame) => frame.phase)
            .filter((phase, i, all) => phase !== all[i - 1]);
          expect(phases).toEqual(
            name === "fold"
              ? ["lift", "fold", settling]
              : ["departure", "arrival"],
          );
          expect(
            new Set(frames.map((frame) => frame.pose)).size,
          ).toBeGreaterThan(1);
          expect(frames.some((frame) => frame.contrast > 30)).toBe(true);
          for (const frame of frames) {
            expect(frame).toMatchObject({
              crossing: name,
              direction: crossing.direction,
              heading: crossing.direction,
              guide: "amani",
              pose: expect.stringMatching(/^\d+$/),
              companionHidden: true,
              painted: true,
            });
          }
          if (name === "fold") {
            expect(
              frames.find((frame) => frame.phase === "fold")?.support,
            ).toBe("levitating");
            expect(frames.at(-1)?.support).toBe(crossing.support);
          }
          await expect(page).toHaveURL(new RegExp(`#${crossing.destination}$`));
          await expect(experience).toHaveAttribute(
            "data-location",
            crossing.destination,
          );
          await expect(page.locator("html")).toHaveAttribute(
            "data-experience-state",
            "exploring",
          );
          await expect(experience).not.toHaveAttribute("data-pilot-crossing");
          await expect(page.locator("canvas[data-ink-stage]")).toBeHidden();
          await expect(page.locator("[data-pilot-skip]")).toBeHidden();
          await expect(guide).toBeVisible();
          await expect(guide).toHaveAttribute("data-support", crossing.support);
        });
      }
    }
  });
});

test("uses the current guide for local powers, a visitor lock, and recovery", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  test.setTimeout(120_000);
  await beginJourney(page, undefined, true);
  await page.clock.fastForward(1200);
  const scene = page.locator("[data-experience]");
  const power = page.locator("[data-selected-ability-name]");
  const guide = page.locator("[data-companion]");
  await expect(power).toHaveText("Dune Surf");
  await expect(page.locator("[data-show-companion]")).toHaveCount(0);
  await page.locator("[data-ask-guide]").click();
  await page.locator("[data-guide-button]").click();
  await page.locator('[data-guide-id="dn-n-sea-01"]').click();
  await page.locator("[data-crossing]").click();
  await expect(page.locator("[data-crossing-guide]")).toHaveText("Sol");
  const art = page.locator("[data-power-id] img");
  await expect(page.locator("[data-power-id] .power-frame img")).toHaveCount(4);
  await expect(page.locator("[data-power-id] .ability-icon")).toHaveCount(4);
  await expect(art).toHaveCount(8);
  await expect(page.locator("[data-crossing-symbol] img")).toHaveAttribute(
    "src",
    /dune-surfing-icon\.webp$/,
  );
  await expect
    .poll(() =>
      art.evaluateAll((images) =>
        images.every(
          (i) => i instanceof HTMLImageElement && i.naturalWidth > 0,
        ),
      ),
    )
    .toBe(true);
  await page.locator("[data-route-power]").click();
  await page.locator("[data-next-location]").click();
  await expect(scene).toHaveAttribute("data-pilot-crossing", "dune");
  const stage = page.locator("canvas[data-ink-stage]");
  await expect(stage).toBeVisible();
  await expect(stage).toHaveAttribute("data-guide", "sol");
  await page.locator("[data-pilot-skip]").click();
  await expect(power).toHaveText("Sandfold");
  await expect(guide).toBeVisible();
  await expect(page.locator("[data-companion-image]")).toBeVisible();
  await chooseCrossing(page, "solar-propulsion");
  await page.locator("[data-next-location]").click();
  await expect(scene).toHaveAttribute("data-pilot-crossing", "solar");
  await expect(stage).toHaveAttribute("data-guide", "sol");
  await page.clock.resume();
  await expect(page.locator("html")).toHaveAttribute(
    "data-experience-state",
    "exploring",
    { timeout: 12000 },
  );
  await expect(power).toHaveText("Solar Step");
  await expect(page.locator("[data-companion-image]")).toBeVisible();
  await page.locator("[data-crossing]").click();
  await page.locator("[data-route-power]").click();
  await expect(power).toHaveText("Reality Fold");
});

test("Amani charge responds to keys or taps, rests and clears on travel", async ({
  page,
  hasTouch,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  test.setTimeout(90_000);
  await beginJourney(page, "archive-echoes", true);
  await page.clock.fastForward(1200);
  const guide = page.locator("[data-companion]");
  const image = guide.locator("[data-companion-image]");
  const button = guide.locator("[data-charge-guide]");
  const energy = guide.locator("canvas.guide-current");
  await expect(guide).toHaveAttribute("data-at-ease", "amani");
  await expect(image).toHaveAttribute("src", /ink\/amani-rest\.webp$/);
  await expect(button).toBeVisible();

  const activate = (key: string) =>
    hasTouch ? button.tap() : button.press(key);
  for (const [i, key] of ["Enter", "Space", "Enter", "Space"].entries()) {
    await activate(key);
    await page.clock.fastForward(180);
    await expect(guide).toHaveAttribute("data-charge", String(i + 1));
  }
  await expect(energy).toBeVisible();
  await expect(image).toBeHidden();
  await expect(guide).toHaveAttribute("data-power-phase", "hold");
  await page.clock.fastForward(1250);
  await expect(guide).toHaveAttribute("data-power-phase", "burst");
  await page.clock.fastForward(750);
  await expect(guide).toHaveAttribute("data-power-phase", "settle");
  await page.clock.fastForward(900);
  await expect(guide).not.toHaveAttribute("data-charge");
  await expect(energy).toBeHidden();
  await expect(image).toBeVisible();

  await activate("Space");
  await expect(guide).toHaveAttribute("data-charge", "1");
  await page.keyboard.press("Escape");
  expect(await guide.getAttribute("data-charge")).toBeNull();
  await expect(energy).toBeHidden();

  await activate("Enter");
  await expect(energy).toBeVisible();
  await page.clock.resume();
  await page.locator("[data-next-location]").click();
  expect(await guide.getAttribute("data-charge")).toBeNull();
  await expect(page).toHaveURL(/#forge-resolve$/);
  await expect(page.locator("html")).toHaveAttribute(
    "data-experience-state",
    "exploring",
  );
  await expect(button).toBeVisible();
  await expect(image).toBeVisible();
  await expect(energy).toBeHidden();
});

test("an arrival portrait that loads late preserves the first charge", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  let release!: () => void;
  const wait = new Promise<void>((ready) => {
    release = ready;
  });
  await page.route("**/characters/amani-present.webp", async (route) => {
    await wait;
    await route.continue();
  });
  const guide = page.locator("[data-companion]");
  try {
    await page.goto("explore/#archive-echoes", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator("[data-arrival-gate]")).toBeVisible();
    await expect(
      guide.locator("[data-charge-guide]:not([hidden])"),
    ).toBeAttached();
    // Start both actions in one task, before the presentation timer can expire.
    const first = await page.evaluate(() => {
      document
        .querySelector<HTMLButtonElement>("[data-begin-journey]")!
        .click();
      document.querySelector<HTMLButtonElement>("[data-charge-guide]")!.click();
      const host = document.querySelector<HTMLElement>("[data-companion]")!;
      return [host.dataset.guidePosePending, host.dataset.charge];
    });
    expect(first).toEqual(["present", "1"]);
  } finally {
    release();
  }
  await expect(guide).toHaveAttribute("aria-busy", "false");
  await expect(guide).not.toHaveAttribute("data-guide-pose-pending");
  await expect(guide).toHaveAttribute("data-guide-pose", "idle");
  await expect(guide).toHaveAttribute("data-charge", "1");
});

test("Amani charge holds still with reduced motion and ends on guide change", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await beginJourney(page, "archive-echoes");
  const guide = page.locator("[data-companion]");
  const button = guide.locator("[data-charge-guide]");
  const energy = guide.locator("canvas.guide-current");
  const sample = () =>
    energy.evaluate((canvas) => {
      const probe = document.createElement("canvas");
      probe.width = 120;
      probe.height = 72;
      const ctx = probe.getContext("2d");
      if (!ctx || !(canvas instanceof HTMLCanvasElement))
        throw new Error("Missing charge canvas");
      ctx.drawImage(canvas, 0, 0, 120, 72);
      return probe.toDataURL();
    });

  await button.click();
  const spark = await sample();
  await button.click({ clickCount: 3 });
  await expect(guide).toHaveAttribute("data-charge", "4");
  const full = await sample();
  expect(full).not.toBe(spark);
  await waitForTwoPaintFrames(page);
  expect(await sample()).toBe(full);
  const shaking = await page.locator(".scene").evaluate((scene) => {
    return scene.getAnimations().some(({ effect }) => {
      if (!(effect instanceof KeyframeEffect)) return false;
      return effect.getKeyframes().some((key) => "translate" in key);
    });
  });
  expect(shaking).toBe(false);

  await page.keyboard.press("g");
  await page.locator('[data-guide-id="dn-f-afr-02"]').click();
  await expect(guide).toHaveAttribute("data-at-ease", "nia");
  await expect(guide).not.toHaveAttribute("data-charge");
  await expect(energy).toBeHidden();
  await expect(button).toHaveAccessibleName(/Nia.*Paper flock/);
  await button.press("Enter");
  await expect(guide).toHaveAttribute("data-charge", "1");
  await button.click({ clickCount: 3 });
  await expect(guide).toHaveAttribute("data-charge", "4");
  const flock = await sample();
  expect(flock).not.toBe(full);
  await waitForTwoPaintFrames(page);
  expect(await sample()).toBe(flock);
  await expect(guide.locator(".guide-breath")).toBeHidden();
});

test("each guide breathes at rest and has a distinct four-tap power", async ({
  page,
}) => {
  test.setTimeout(12 * 20_000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await beginJourney(page, "archive-echoes", true);
  await page.clock.fastForward(1200);
  const guide = page.locator("[data-companion]");
  const button = guide.locator("[data-charge-guide]");
  const labels = new Set<string>();
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const roster: [string, string][] = [
    ["amani", "dn-m-afr-01"],
    ["ren", "dn-m-eas-01"],
    ["zayd", "dn-m-mena-01"],
    ["zuri", "dn-f-afr-01"],
    ["priya", "dn-f-sas-01"],
    ["avery", "dn-n-eur-01"],
    ["nia", "dn-f-afr-02"],
    ["lucia", "dn-f-lat-01"],
    ["mateo", "dn-m-lat-01"],
    ["hana", "dn-f-eas-02"],
    ["sol", "dn-n-sea-01"],
    ["manu", "dn-m-pac-01"],
  ];
  for (const [name, id] of roster) {
    if (name !== "amani") {
      await page.keyboard.press("g");
      await page.locator('[data-guide-id="' + id + '"]').click();
    }
    await expect(guide).toHaveAttribute("data-at-ease", name);
    await expect(guide.locator(".guide-breath")).toBeVisible();
    await expect(button).toBeVisible();
    const label = await button.getAttribute("aria-label");
    if (!label) throw new Error("Missing guide power name");
    const power = label.split("’s ")[1];
    if (!power) throw new Error("Missing distinctive power label");
    labels.add(power);
    const effects = await guide.evaluate((el) =>
      el
        .getAnimations({ subtree: true })
        .map((a) => (a instanceof CSSAnimation ? a.animationName : "")),
    );
    expect(effects).toEqual(
      expect.arrayContaining([
        "guide-inhale",
        "guide-adjust",
        "guide-blink",
        "guide-glint",
      ]),
    );
    // Observe at paint time. A slow test runner can miss the 700 ms burst
    // while making the round trips for the hold and visibility checks.
    const phases = await guide.evaluateHandle((el) => {
      const scene = document.querySelector(".scene")!;
      const current = el.querySelector(".guide-current")!;
      const samples: string[] = [];
      const observer = new MutationObserver(() => {
        const phase = el.getAttribute("data-power-phase");
        if (!phase) return;
        const visible =
          current.getBoundingClientRect().width > 0 &&
          getComputedStyle(current).visibility === "visible";
        samples.push(
          [phase, el.getAttribute("data-charge"), visible].join("/"),
        );
        if (phase === "burst")
          samples.push(getComputedStyle(scene).animationName);
        if (phase === "settle") observer.disconnect();
      });
      observer.observe(el, {
        attributes: true,
        attributeFilter: ["data-power-phase"],
      });
      return samples;
    });
    await button.click({ clickCount: 4 });
    for (const ms of [180, 180, 180, 1400, 750])
      await page.clock.fastForward(ms);
    await expect
      .poll(() => phases.jsonValue())
      .toEqual([
        "hold/4/true",
        "burst/4/true",
        expect.stringMatching(/impact-light/),
        "settle/4/true",
      ]);
    await phases.dispose();
    await page.keyboard.press("Escape");
    await expect(guide).not.toHaveAttribute("data-charge");
  }
  expect(labels.size).toBe(12);
  expect(errors).toEqual([]);
});

test("renders depth in all eight landscapes and rooms, suspending it for reduced motion", async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== "chrome-desktop",
    "Desktop depth coverage includes the two plate sizes.",
  );
  test.setTimeout(150000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1500, height: 886 });
  await beginJourney(page, "threshold-dunes");
  const canvas = page.locator("[data-scene-effects]");
  const slugs = [
    "threshold-dunes",
    "stone-pass",
    "garden-origins",
    "archive-echoes",
    "forge-resolve",
    "bazaar-skill",
    "observatory-horizons",
    "oasis-audience",
  ];
  for (const slug of slugs) {
    for (const mode of ["outer", "inner"]) {
      const hash =
        mode === "outer"
          ? slug
          : slug === "stone-pass"
            ? "context-chamber"
            : slug + "/inside";
      await page.goto("explore/#" + hash);
      await expect(canvas).toHaveAttribute("data-relief", slug + "-" + mode);
      await expect(canvas).toHaveCSS("opacity", "1");
    }
  }
  await page.setViewportSize({ width: 1024, height: 700 });
  await expect(page.locator("[data-scene-current]")).toHaveAttribute(
    "data-source",
    /960.webp$/,
  );
  await expect(canvas).toHaveAttribute("data-relief", "oasis-audience-inner");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(canvas).not.toHaveAttribute("data-relief");
  await expect(canvas).toHaveCSS("opacity", "0");
});

test("keeps the water column planted under the guide in both pools", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "chrome-desktop");
  test.setTimeout(75_000);
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await beginJourney(page, "garden-origins");
  const heights: number[] = [];
  for (const scene of ["garden-origins", "oasis-audience"]) {
    if (scene !== "garden-origins") await page.goto("explore/#" + scene);
    await expect(page.locator("[data-experience]")).toHaveAttribute(
      "data-location",
      scene,
    );
    const guide = page.locator("[data-companion][data-water]");
    await expect(guide.locator(".water-spout")).toBeVisible();
    await expect(guide.locator(".spout-spin")).toHaveCSS(
      "animation-name",
      "spout-turn",
    );
    const result = await guide.evaluate(async (host) => {
      const bob = host
        .getAnimations()
        .find(
          (a) => a instanceof CSSAnimation && a.animationName === "water-bob",
        );
      const spout = host.querySelector(".water-spout");
      if (!bob || !spout) throw Error("Missing water animation");
      await bob.ready;
      bob.pause();
      const measure = (t: number) => {
        bob.currentTime = t;
        const column = spout.getBoundingClientRect();
        return {
          height: column.height,
          root: column.bottom,
          gap: Math.abs(column.top - host.getBoundingClientRect().bottom),
        };
      };
      const a = measure(0),
        b = measure(1900);
      bob.play();
      return { a, b };
    });
    expect(result.a.gap).toBeLessThan(1);
    expect(result.b.gap).toBeLessThan(1);
    expect(result.b.height).toBeGreaterThan(result.a.height + 2);
    expect(Math.abs(result.a.root - result.b.root)).toBeLessThan(1);
    heights.push(result.a.height);
  }
  expect(Number(heights[0])).toBeGreaterThan(Number(heights[1]) * 1.4);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".spout-spin")).toHaveCSS("animation-name", "none");
  const widthAtBase = () =>
    page
      .locator(".water-spout > g[filter] > use")
      .evaluate((water) => (water as SVGUseElement).getBBox().width);
  const initialWidth = await widthAtBase();
  expect(initialWidth).toBeGreaterThan(0);
  await page.keyboard.press("g");
  await page.locator('[data-guide-id="dn-m-pac-01"]').click();
  await expect(page.locator("[data-companion]")).toHaveAttribute(
    "data-at-ease",
    "manu",
  );
  await expect.poll(widthAtBase).toBeGreaterThan(initialWidth * 1.15);
  await page.goto("explore/#forge-resolve/inside");
  await expect(page.locator(".water-spout")).toBeHidden();
});
