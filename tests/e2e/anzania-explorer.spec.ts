import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
async function beginJourney(page: Page, location?: string) {
  await page.goto(location ? `explore/#${location}` : "explore/", {
    waitUntil: "networkidle",
  });
  await expect(page.locator("[data-arrival-gate]")).toBeVisible();
  await expect(
    page.getByText("Anzania is a fictional place.", { exact: true }),
  ).toBeVisible();
  await page.locator("[data-begin-journey]").click();
  await expect(page.locator("[data-explorer]")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute(
    "data-experience-state",
    "exploring",
  );
}
const stops = [
  ["threshold-dunes", [0.755, 0.296], [0.9, 0.565], ["threshold-route-map"]],
  [
    "stone-pass",
    [0.78, 0.483],
    [0.26, 0.62],
    ["workbench", "source-books", "validation-scroll"],
  ],
  [
    "garden-origins",
    [0.7, 0.57],
    [0.835, 0.44],
    ["garden-study-record", "garden-mentoring-record"],
  ],
  [
    "archive-echoes",
    [0.567, 0.615],
    [0.61, 0.51],
    ["archive-astrolabe", "archive-shelves"],
  ],
  [
    "forge-resolve",
    [0.565, 0.71],
    [0.82, 0.5],
    ["forge-release-checklist", "forge-handoff-record"],
  ],
  [
    "bazaar-skill",
    [0.465, 0.64],
    [0.733, 0.51],
    ["bazaar-capability-map", "bazaar-model-service"],
  ],
  [
    "observatory-horizons",
    [0.537, 0.68],
    [0.605, 0.48],
    ["observatory-research-chart", "observatory-execution-instrument"],
  ],
  [
    "oasis-audience",
    [0.607, 0.475],
    [0.74, 0.7],
    ["oasis-documents", "oasis-contact"],
  ],
] as const;

async function expectLandmark(page: Page, point: readonly [number, number]) {
  const portal = page.locator('[data-primary="true"]:visible');
  await expect(portal).toHaveCount(1);
  await expect(portal).toBeInViewport({ ratio: 0.95 });
  await expect
    .poll(() =>
      portal.evaluate(
        (node, [x, y]) => {
          const photo = document.querySelector<HTMLElement>(
            "[data-scene-current]",
          )!;
          const bounds = photo.getBoundingClientRect();
          const position = getComputedStyle(photo)
            .backgroundPosition.split(" ")
            .map((p) => parseFloat(p) / 100);
          const width = Math.max(bounds.width, (bounds.height * 16) / 9),
            height = (width * 9) / 16;
          const pin = node
            .querySelector("[data-pilot-pin]")!
            .getBoundingClientRect();
          const cx = pin.left + pin.width / 2,
            cy = pin.top + pin.height / 2;
          if (!node.contains(document.elementFromPoint(cx, cy)))
            return Infinity;
          return Math.hypot(
            cx -
              (bounds.left + width * x + (bounds.width - width) * position[0]!),
            cy -
              (bounds.top +
                height * y +
                (bounds.height - height) * position[1]!),
          );
        },
        [point[0], point[1]] as [number, number],
      ),
    )
    .toBeLessThan(3);
  const button = page.locator(".journey-cta[data-inspect]");
  await expect(button).toBeVisible();
  await button.hover();
  await expect(button).not.toHaveCSS("color", "rgb(255, 218, 147)");
  return portal;
}
test.describe("Anzania journey", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
  });
  for (const [id, entrance, artifact, actions] of stops) {
    test(`anchors the ${id} entrance and opens each object in place`, async ({
      page,
    }) => {
      await beginJourney(page, id);
      const stop = page.locator("[data-experience]");
      await expect(stop).toHaveAttribute("data-scene-mode", "outer");
      await expect(page.locator("[data-companion-image]")).toBeVisible();
      await expect(page.locator("[data-companion]")).toBeInViewport({
        ratio: 0.98,
      });
      await expect(page.locator("[data-ask-guide]")).toBeVisible();
      await expect(page.locator("[data-pilot-action]:visible")).toHaveCount(1);
      const doorway = await expectLandmark(page, entrance);
      await doorway.click();
      await expect(stop).toHaveAttribute("data-scene-mode", "inner");
      const primary = await expectLandmark(page, artifact);
      for (const action of actions) {
        const control =
          action === actions[0]
            ? primary
            : page.locator('[data-inspect="' + action + '"]');
        await control.click();
        if (action === "threshold-route-map") {
          const atlas = page.locator("[data-map-dialog]");
          await expect(atlas).toBeVisible();
          await expect(atlas.locator("[data-map-location-index]")).toHaveCount(
            8,
          );
          await page.keyboard.press("Escape");
          await expect(control).toBeFocused();
          continue;
        }
        const panel = page.locator(
          'dialog[open] [data-journey-panel="' +
            action +
            '"],dialog[open] [data-chamber-panel="' +
            action +
            '"],dialog[open] [data-archive-panel="' +
            action +
            '"]',
        );
        await expect(panel.locator("h2")).toBeVisible();
        await expect(page.locator("dialog[open]")).toHaveCount(1);
        if (action === "archive-astrolabe") {
          await panel.locator('[data-review-choice="announce"]').click();
          await expect(panel.locator("[data-review-result]")).toContainText(
            "unapproved",
          );
          await panel.locator('[data-review-choice="hold"]').click();
          await expect(panel.locator("[data-review-result]")).toContainText(
            "release lead",
          );
        }
        if (action === "garden-study-record") {
          await expect(panel.locator(".awards > li")).toHaveCount(23);
          await expect(panel).toContainText("Cloud Engineer");
        }
        if (action === "garden-mentoring-record") {
          await expect(panel).toContainText("Blossom Academy");
          await expect(panel).toContainText("2U");
        }
        if (action === "archive-shelves") {
          const choices = page.locator('input[name="archive-project"]');
          await expect(choices).toHaveCount(4);
          for (const [i, title] of [
            "omni",
            "eleven",
            "cnn",
            "mind",
          ].entries()) {
            await choices.nth(i).locator("..").click();
            await expect(page.locator("#archive-" + title)).toBeVisible();
          }
        }
        if (action === "forge-release-checklist") {
          for (const [index, answer] of [
            "100 − 30 = 70",
            "Correct the report to 90",
            "Block the guest view",
            "Return focus",
          ].entries()) {
            await panel
              .locator('label[for="inspection-' + index + '"]')
              .click();
            const one = panel.locator("article:visible");
            await expect(one).toHaveCount(1);
            await one.locator("summary").click();
            await expect(one.locator("details p")).toContainText(answer);
          }
        }
        if (action === "bazaar-capability-map") {
          const balance = panel.locator(".adjustment > div:visible");
          await expect(balance).toContainText("70 kept");
          await panel.locator("#return-scarf").uncheck();
          await expect(balance).toContainText("100 kept");
        }
        await expect(page.locator("dialog[open]")).toHaveCSS(
          "overflow-y",
          "clip",
        );
        const scrolls = await page
          .locator("dialog[open]")
          .evaluate(
            (el) =>
              [...el.querySelectorAll("*")].filter(
                (it) =>
                  it.clientHeight > 0 &&
                  it.scrollHeight > it.clientHeight + 1 &&
                  /scroll|auto/.test(getComputedStyle(it).overflowY),
              ).length,
          );
        expect(scrolls).toBeLessThanOrEqual(1);
        await page.keyboard.press("Escape");
        await expect(panel).toBeHidden();
        await expect(control).toBeFocused();
      }
      await page.locator("[data-read-record]").click();
      const reader = page.locator("[data-record-dialog]");
      await expect(reader).toBeVisible();
      await expect(reader.locator("[data-inside-tab]")).toHaveCount(3);
      await reader.locator('[data-inside-tab="logic"]').click();
      await expect(reader.locator('[data-inside-tab="logic"]')).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await page.keyboard.press("Escape");
      await page.locator("[data-scene-portal]").click();
      await expect(stop).toHaveAttribute("data-scene-mode", "outer");
      await expect(doorway).toBeVisible();
    });
  }
  test("keeps the guide in the world and offers advice and travel mode on request", async ({
    page,
  }) => {
    await beginJourney(page, "bazaar-skill");
    await page.locator("[data-ask-guide]").click();
    await expect(page.locator("[data-note-dialog]")).toContainText("receipt");
    await page.locator("[data-guide-button]").click();
    await expect(page.locator("[data-guide-id]")).toHaveCount(12);
    await page.locator('[data-guide-id="dn-n-sea-01"]').click();
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await expect(page.locator("[data-ask-guide] img")).toHaveAttribute(
      "src",
      /sol-portrait\.webp/i,
    );
    await page.locator("[data-crossing]").click();
    await expect(page.locator("[data-power-id]")).toHaveCount(4);
    await page.locator("[data-power-id]").last().click();
    await page.keyboard.down("v");
    await expect(page.locator("[data-pilot-waypoints]")).toBeHidden();
    await page.keyboard.up("v");
    await expect(page.locator("[data-pilot-waypoints]")).toBeVisible();
  });
  test("lets a visitor choose a route at arrival and return from the room", async ({
    page,
  }) => {
    await page.goto("explore/");
    await page.locator("[data-open-atlas]").click();
    await expect(page.locator("[data-map-location-index]")).toHaveCount(8);
    await page.locator('[data-map-location-index="0"]').click();
    await page.locator(".journey-cta[data-inspect]").click();
    await expect(
      page.locator('[data-inspect="threshold-route-map"]'),
    ).toBeVisible();
    await page.locator(".journey-cta[data-inspect]").click();
    await expect(page.locator("[data-map-dialog]")).toBeVisible();
    await expect(
      page.locator("[data-map-location-index][aria-current]"),
    ).toHaveAttribute("data-map-location-index", "0");
    await page.keyboard.press("Escape");
    await page.locator('[data-inspect="threshold-field-notes"]').click();
    await page.locator('[data-visit-stop="1"]').click();
    await expect(page).toHaveURL(/#stone-pass$/);
    await page.locator("[data-previous-location]").click();
    await expect(page).toHaveURL(/#threshold-dunes$/);
    await page.locator("[data-home]").click();
    await expect(page.locator("[data-arrival-gate]")).toBeVisible();
  });
  test("keeps the room open until the visitor confirms leaving", async ({
    page,
    context,
  }) => {
    await beginJourney(page, "context-chamber");
    await page.locator(".journey-cta[data-inspect]").click();
    const chamber = page.locator("[data-chamber-dialog]");
    const link = chamber.locator('a[href*="work/metapos"]:visible');
    await link.click();
    const exit = page.locator("[data-exit-dialog]");
    await expect(exit).toContainText("new tab");
    await page.keyboard.press("Escape");
    await expect(chamber).toBeVisible();
    await expect(exit).toBeHidden();
    await link.click();
    const opened = context.waitForEvent("page");
    await exit.locator("[data-confirm-exit]").click();
    const professional = await opened;
    await professional.waitForLoadState("domcontentloaded");
    await expect(professional).toHaveURL(
      /work\/metapos-app-data-management\/#request-demo$/,
    );
    await expect(chamber).toBeVisible();
    await professional.close();
  });
  test("preserves the role across the request, evidence and validation tabs", async ({
    page,
  }) => {
    await page.goto("explore/#request-demo");
    const dialog = page.locator("[data-chamber-dialog]");
    await expect(dialog).toHaveAccessibleName("Trace a request");
    await expect(page.locator("[data-arrival-gate]")).toBeHidden();
    await expect(dialog.locator("[data-chamber-sources]")).toContainText(
      "Desktop test report",
    );
    await dialog.getByRole("radio", { name: "Outside the project" }).check();
    await expect(dialog.locator("[data-chamber-result]")).toHaveAttribute(
      "data-access",
      "limited",
    );
    await expect(dialog.locator("[data-chamber-sources]")).toBeHidden();
    await expect(dialog.locator("[data-chamber-route]:visible")).toHaveCount(1);
    await dialog.locator('[data-inspection="source-books"]').click();
    await expect(dialog.locator("[data-books-limited]")).toBeVisible();
    await expect(dialog.locator("[data-books-records]")).toBeHidden();
    await dialog.locator('[data-inspection="validation-scroll"]').click();
    await expect(dialog).toContainText("librarian");
    await dialog.locator('[name="handoff-revision"][value="18"]').check();
    await expect(dialog.locator(".revision-stale")).toBeVisible();
    await expect(dialog.locator(".revision-match")).toBeHidden();
    await dialog.locator('[data-inspection="workbench"]').click();
    await dialog.getByRole("radio", { name: "Project contributor" }).check();
    await dialog.locator('[data-inspection="source-books"]').click();
    await expect(dialog.locator("[data-books-records]")).toBeVisible();
    await dialog.locator('[name="claim"][value="devices"]').check();
    await expect(
      dialog.locator('.claim-lab [role="status"] p:visible'),
    ).toContainText("mobile test");
    await dialog.locator('[name="claim"][value="publish"]').check();
    await expect(
      dialog.locator('.claim-lab [role="status"] p:visible'),
    ).toContainText("Blocked by 02");
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/#context-chamber$/);
    await expect(page.locator('[data-pilot-action="workbench"]')).toBeFocused();
  });
  test("offers work, documents and contact at the end of the journey", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await beginJourney(page, "oasis-audience");
    const forward = page.locator("[data-next-location]");
    await forward.click();
    await expect(forward).toHaveAccessibleName("Finish journey");
    await forward.click();
    const end = page.getByRole("dialog", { name: "Journey complete" });
    await expect(end).toBeVisible();
    await expect(
      end.getByRole("link", { name: "Explore my work" }),
    ).toHaveAttribute("href", "/profile/work/");
    await expect(
      end.getByRole("link", { name: "Choose a résumé or CV" }),
    ).toHaveAttribute("href", "/profile/documents/");
    await expect(end.getByRole("link", { name: "Contact me" })).toHaveAttribute(
      "href",
      "/profile/contact/",
    );
    await page.keyboard.press("Escape");
    await expect(end).toBeHidden();
    await expect(forward).toBeFocused();
  });

  test("has no serious accessibility violations after the crossing opens", async ({
    page,
  }) => {
    await beginJourney(page);
    const accessibility = await new AxeBuilder({ page }).analyze();
    const seriousOrCritical = accessibility.violations.filter((violation) =>
      ["serious", "critical"].includes(violation.impact ?? ""),
    );

    expect(seriousOrCritical).toEqual([]);
  });
});
