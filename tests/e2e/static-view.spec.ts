import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import documentPlans from "../../src/data/profile/document-manifest.json" with { type: "json" };
import projects from "../../src/data/profile/projects.json" with { type: "json" };

const coreRoutes = [
  "",
  "work/",
  "capabilities/",
  "experience/",
  "research/",
  "education/",
  "credentials/",
  "about/",
  "documents/",
  "documents/bongo-kosa/",
  "services/",
  "contact/",
  "bongo-kosa/",
] as const;

const projectRoutes = projects
  .filter((project) => project.public)
  .map((project) => `work/${project.slug}/`);

const methodologyRoutes = ["work/human-governed-ai-delivery-method/"] as const;
const requestDemo = "/profile/work/metapos-app-data-management/#request-demo";

const workRoutes = [...projectRoutes, ...methodologyRoutes] as const;

const documentRoutes = [
  "documents/resume/bongo-seakhoa/",
  "documents/resume/bongo-kosa/",
  "documents/cv/bongo-seakhoa/",
  "documents/cv/bongo-kosa/",
] as const;

const pdfRoutes = [
  "documents/bongo-seakhoa-resume.pdf",
  "documents/bongo-kosa-resume.pdf",
  "documents/bongo-seakhoa-cv.pdf",
  "documents/bongo-kosa-cv.pdf",
] as const;

test.describe("Static View route and accessibility contract", () => {
  for (const route of [...coreRoutes, ...workRoutes]) {
    test(`${route || "overview"} renders semantic, static content`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") consoleErrors.push(message.text());
      });
      page.on("pageerror", (error) => pageErrors.push(error.message));

      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(200);
      await expect(page.locator("main h1")).toHaveCount(1);
      await expect(page.locator("header.site-header")).toHaveCount(1);
      await expect(page.locator("footer.site-footer")).toHaveCount(1);
      await expect(page.locator("canvas")).toHaveCount(0);
      await expect(
        page.locator('header.site-header a[href="/profile/explore/"]'),
      ).toHaveCount(1);
      await expect(page.locator('main a[href*="/explore/"]')).toHaveCount(
        route === "" ? 1 : 0,
      );
      await expect(page.locator('footer a[href*="/explore/"]')).toHaveCount(0);
      await expect(page.locator("[data-command-trigger]")).toBeVisible();

      const staticState = await page.evaluate(() => ({
        bodyText: document.body.innerText,
        horizontalOverflow:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
        enhanced:
          document.documentElement.classList.contains("static-enhanced"),
        scriptSources: Array.from(document.scripts)
          .map((script) => script.getAttribute("src"))
          .filter(Boolean),
      }));

      expect(staticState.bodyText).not.toContain("\u2014");
      expect(staticState.horizontalOverflow).toBeLessThanOrEqual(1);
      expect(staticState.enhanced).toBe(true);
      expect(staticState.scriptSources).toEqual([
        "/profile/assets/static/static-runtime.js",
      ]);
      expect(consoleErrors).toEqual([]);
      expect(pageErrors).toEqual([]);

      if (projectRoutes.includes(route as (typeof projectRoutes)[number])) {
        await expect(
          page.getByRole("heading", { name: "Technology stack", exact: true }),
        ).toHaveCount(1);
        expect(
          await page.locator(".technology-list li").count(),
        ).toBeGreaterThan(0);
      }

      if (
        methodologyRoutes.includes(route as (typeof methodologyRoutes)[number])
      ) {
        await expect(
          page.getByRole("heading", { name: "Delivery stack", exact: true }),
        ).toHaveCount(1);
        expect(
          await page.locator(".technology-list li").count(),
        ).toBeGreaterThan(0);
      }

      const accessibility = await new AxeBuilder({ page }).analyze();
      const seriousOrCritical = accessibility.violations.filter((violation) =>
        ["serious", "critical"].includes(violation.impact ?? ""),
      );
      expect(seriousOrCritical).toEqual([]);
    });
  }

  test("work index gives every project a summary and clearly separates the methodology", async ({
    page,
  }) => {
    await page.goto("work/", { waitUntil: "networkidle" });

    const cards = page.locator(".project-card");
    await expect(cards).toHaveCount(workRoutes.length);
    const featured = page.getByRole("region", {
      name: "Applied AI and data work",
    });
    await expect(featured.getByRole("button")).toHaveCount(4);
    await expect(
      featured.getByRole("button", { name: /MetaPOS Mind/ }),
    ).toHaveAttribute("aria-pressed", "true");
    const archive = page.getByRole("region", { name: "Earlier projects" });
    await expect(archive.locator(".project-card")).toHaveCount(
      projectRoutes.length - 4,
    );
    await expect(
      page.getByRole("link", { name: /Earlier projects/ }),
    ).toHaveAttribute("href", "#archive");
    await expect(featured.locator(".project-card:visible")).toHaveCount(1);
    const accessDemo = featured.getByRole("link", {
      name: "Try the access demo",
    });
    await expect(accessDemo).toHaveAttribute("href", requestDemo);
    await featured.getByRole("button", { name: /Best Eleven/ }).click();
    await expect(
      featured.getByRole("button", { name: /Best Eleven/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(featured.locator(".project-card:visible")).toHaveCount(1);
    await expect(accessDemo).toBeHidden();
    await expect(
      page
        .locator(".project-card")
        .getByRole("link", { name: /^Try the live demo for Best Eleven/ }),
    ).toHaveAttribute(
      "href",
      "https://bongo-seakhoa.github.io/best-eleven-lab/",
    );

    for (const card of await page
      .locator('.project-card[data-record-kind="project"]')
      .all()) {
      await expect(card.locator(".project-card__summary")).toHaveCount(1);
      await expect(
        card.getByText("Technology stack", { exact: true }),
      ).toHaveCount(1);
      expect(await card.locator(".technology-list li").count()).toBeGreaterThan(
        0,
      );
    }

    const methodologyCard = page.locator(
      '.project-card[data-record-kind="methodology"]',
    );
    await expect(methodologyCard).toHaveCount(methodologyRoutes.length);
    await expect(methodologyCard.locator(".project-card__summary")).toHaveCount(
      1,
    );
    await expect(
      methodologyCard.getByText("Delivery stack", { exact: true }),
    ).toHaveCount(1);
    expect(
      await methodologyCard.locator(".technology-list li").count(),
    ).toBeGreaterThan(0);
  });

  test("related work requires real technology overlap", async ({ page }) => {
    await page.goto("work/metapos-app-data-management/", {
      waitUntil: "networkidle",
    });

    let relatedWork = page.getByRole("region", { name: "Related work" });
    await expect(relatedWork).toContainText("OmniMind");
    await expect(relatedWork).toContainText("FXPM: validation and execution");
    await expect(relatedWork).not.toContainText("Visualizing Filters of a CNN");
    await expect(relatedWork).not.toContainText("FxPM 1.4");

    await page.goto("work/institutional-ls-sr-trading-ea/", {
      waitUntil: "networkidle",
    });
    relatedWork = page.getByRole("region", { name: "Related work" });
    await expect(relatedWork).toContainText("MQL5 Expert Advisor");
    await expect(relatedWork).not.toContainText("MetaPOS Mind");
    await expect(relatedWork).not.toContainText("Visualizing Filters of a CNN");

    for (const route of [
      "work/visualizing-filters-cnn/",
      "work/human-governed-ai-delivery-method/",
    ]) {
      await page.goto(route, { waitUntil: "networkidle" });
      await expect(
        page.getByRole("region", { name: "Related work" }),
      ).toHaveCount(0);
    }
  });

  test("the homepage opens the MetaPOS request within the professional case study", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", ({ message }) => pageErrors.push(message));

    await page.goto("");
    await page.getByRole("link", { name: "Follow a project request" }).click();
    await expect(page).toHaveURL(requestDemo);
    await expect(
      page.getByRole("heading", { level: 1, name: "MetaPOS Mind" }),
    ).toBeVisible();
    const demo = page.locator("#request-demo");
    await expect(demo).toBeInViewport();
    await expect(demo).toContainText("Can we announce the new returns page?");
    await expect(
      demo.getByRole("button", { name: "Project member" }),
    ).toBeVisible();
    await expect(
      demo.getByRole("button", { name: "Outside the project" }),
    ).toBeVisible();
    await expect(page.locator("[data-experience]")).toHaveCount(0);
    expect(pageErrors).toEqual([]);
  });

  test("methodology publishes HowTo metadata and methodology social naming", async ({
    page,
  }) => {
    await page.goto("work/human-governed-ai-delivery-method/", {
      waitUntil: "networkidle",
    });

    const jsonLd = JSON.parse(
      (await page
        .locator('script[type="application/ld+json"]')
        .textContent()) ?? "{}",
    ) as { "@graph"?: Array<Record<string, unknown>> };
    const methodology = jsonLd["@graph"]?.find(
      (entry) => entry.name === "Human-Governed AI Delivery Method",
    );

    expect(methodology).toMatchObject({
      "@type": "HowTo",
      name: "Human-Governed AI Delivery Method",
    });
    expect(JSON.stringify(methodology)).not.toContain("CreativeWork");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /\/assets\/social\/methodology-human-governed-ai-delivery-method\.jpg$/,
    );
  });

  test("FXPM links to the coauthored research and its conference listing", async ({
    page,
  }) => {
    await page.goto("work/fxpm-validation-system/");
    await page
      .getByRole("link", { name: "View the ISM 2026 research" })
      .click();
    await expect(page).toHaveURL(/\/research\/#accepted-paper-title$/);
    const paper = page.locator(".accepted-paper");
    await expect(paper).toContainText("Domicián Máté and Bongo Bokoa Kosa");
    await expect(
      paper.getByRole("link", { name: /ISM 2026 programme/ }),
    ).toHaveAttribute(
      "href",
      /^https:\/\/www\.msc-les\.org\/ism2026\/.+\.pdf#page=32$/,
    );
    await expect(
      paper.getByRole("link", { name: "FXPM: validation and execution" }),
    ).toHaveAttribute("href", "/profile/work/fxpm-validation-system/");
  });

  test("key routes remain complete without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();

    for (const route of ["", "work/", "documents/", "services/", "contact/"]) {
      const response = await page.goto(
        new URL(route, "http://127.0.0.1:4321/profile/").href,
      );
      expect(response?.status()).toBe(200);
      await expect(page.locator("main h1")).toHaveCount(1);
      if (route === "") {
        const fallback = page.locator("header .menu-fallback");
        await expect(fallback).toBeVisible();
        await fallback.locator("summary").press("Enter");
        await expect(
          fallback.getByRole("link", { name: "Work", exact: true }),
        ).toHaveAttribute("href", "/profile/work/");
        await expect(
          fallback.getByRole("link", { name: "Education", exact: true }),
        ).toHaveAttribute("href", "/profile/education/");
      }
      if (route === "work/") {
        await expect(page.locator(".project-card:visible")).toHaveCount(
          workRoutes.length,
        );
        await expect(
          page.getByRole("link", { name: "Best Eleven", exact: true }),
        ).toBeVisible();
      }
      expect(await page.locator('a[href^="mailto:"]').count()).toBeGreaterThan(
        0,
      );
    }

    await page.goto("http://127.0.0.1:4321/profile/documents/");
    for (const pdfRoute of pdfRoutes) {
      expect(
        await page.locator(`a[href="/profile/${pdfRoute}"]`).count(),
      ).toBeGreaterThan(0);
    }

    await context.close();
  });

  test("skip link reaches the main landmark", async ({ page }) => {
    await page.goto("");
    await page.keyboard.press("Tab");
    const skipLink = page.locator(".skip-link");
    await expect(skipLink).toBeFocused();
    await skipLink.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
  });

  test("command navigator opens, filters and closes accessibly", async ({
    page,
  }) => {
    await page.goto("", { waitUntil: "networkidle" });
    await expect(page.locator("[data-command-trigger]")).toBeVisible();
    await page.keyboard.press("Control+K");

    const dialog = page.locator("[data-command-dialog]");
    await expect(dialog).toBeVisible();
    await expect(page.locator("[data-command-search]")).toBeFocused();

    await page.locator("[data-command-search]").fill("research");
    await expect(
      page.locator(
        '[data-command-item]:not([hidden]) a[href="/profile/research/"]',
      ),
    ).toHaveCount(1);
    await expect(page.locator("[data-command-item]:not([hidden])")).toHaveCount(
      1,
    );

    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(page.locator("[data-command-trigger]")).toBeFocused();
    await page.keyboard.press("/");
    const filter = dialog.locator("[data-command-search]");
    await expect(filter).toBeFocused();
    await expect(filter).toHaveValue("");
    await filter.fill("unmatched-page");
    await expect(dialog.locator("[data-command-empty]")).toBeVisible();
    await filter.fill("education");
    await filter.press("Enter");
    await expect(page).toHaveURL(/\/profile\/education\/$/);
  });

  test("reduced motion keeps every record visible", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("", { waitUntil: "networkidle" });
    await expect(page.locator('html[data-motion="reduced"]')).toHaveCount(1);
    const projects = page.locator(".featured-work-grid a");
    await expect(projects).toHaveCount(4);
    for (const record of await page
      .locator("main section, #system-profile-title, .featured-work-grid a")
      .all()) {
      await expect(record).toBeVisible();
      await expect(record).toHaveCSS("opacity", "1");
    }
  });
});

test.describe("Responsive layout", () => {
  for (const viewport of [
    { width: 320, height: 720 },
    { width: 360, height: 800 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
    { width: 1280, height: 900 },
    { width: 1366, height: 650 },
    { width: 1440, height: 1000 },
  ]) {
    test(`overview contains content at ${viewport.width}x${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto("", { waitUntil: "networkidle" });

      const result = await page.evaluate(() => ({
        overflow:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
        overflowSources: Array.from(document.body.querySelectorAll("*"))
          .map((element) => {
            const box = element.getBoundingClientRect();
            return {
              selector: `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ""}${element.classList.length ? `.${Array.from(element.classList).join(".")}` : ""}`,
              left: Math.round(box.left),
              right: Math.round(box.right),
              width: Math.round(box.width),
            };
          })
          .filter(
            (element) =>
              element.left < -1 || element.right > window.innerWidth + 1,
          )
          .slice(0, 12),
        h1: (() => {
          const box = document.querySelector("h1")?.getBoundingClientRect();
          return box
            ? { left: box.left, right: box.right, width: box.width }
            : null;
        })(),
        featuredDemo: (() => {
          const box = document
            .querySelector("#system-profile-title")
            ?.getBoundingClientRect();
          return box
            ? { left: box.left, right: box.right, width: box.width }
            : null;
        })(),
      }));

      expect(
        result.overflow,
        `Overflow sources: ${JSON.stringify(result.overflowSources)}`,
      ).toBeLessThanOrEqual(1);
      expect(result.h1?.width ?? 0).toBeGreaterThan(0);
      expect(result.featuredDemo?.width ?? 0).toBeGreaterThan(0);
      expect(result.h1?.left ?? -2).toBeGreaterThanOrEqual(-1);
      expect(result.featuredDemo?.left ?? -2).toBeGreaterThanOrEqual(-1);
      expect(result.h1?.right ?? 0).toBeLessThanOrEqual(viewport.width + 1);
      expect(result.featuredDemo?.right ?? 0).toBeLessThanOrEqual(
        viewport.width + 1,
      );
    });
  }

  test("professional header keeps primary links and search reachable across breakpoints", async ({
    page,
  }) => {
    await page.goto("", { waitUntil: "networkidle" });
    const header = page.locator(".site-header");
    const primary = header.locator(".desktop-navigation > ul");
    const trigger = header.getByRole("button", {
      name: "Navigate the portfolio",
    });
    const wordmark = header.locator(".site-header__wordmark");
    await expect(wordmark).toHaveText("Bongo Seakhoa");
    for (const width of [390, 1180, 1181, 1280, 1366, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(primary).toBeVisible({ visible: width > 1180 });
      await expect(trigger).toBeVisible();
      await expect(header.locator(".menu-fallback")).toBeHidden();
      await expect(wordmark).toBeVisible();
      if (width > 1180) {
        await expect(primary.getByRole("link")).toHaveText([
          "Work",
          "Experience",
          "Research",
          "About",
        ]);
        await expect(trigger).toContainText("More");
        await expect(
          header.getByRole("link", { name: "Résumé & CV" }),
        ).toHaveAttribute("href", "/profile/documents/");
      }
      const overflow = await header.evaluate(async (element) => {
        await document.fonts.ready;
        return [...element.querySelectorAll<HTMLElement>("a, button"), element]
          .filter((node) => node.getBoundingClientRect().width > 0)
          .filter((node) => {
            const box = node.getBoundingClientRect();
            return (
              box.left < -1 ||
              box.right > window.innerWidth + 1 ||
              node.scrollWidth > node.clientWidth + 1
            );
          })
          .map((node) => node.className);
      });
      expect(overflow, `Header at ${width}px`).toEqual([]);
    }
  });
});

test("desktop More menu and phone navigation support downloads, search and focus return", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("");
  const header = page.locator(".site-header");
  const trigger = header.getByRole("button", {
    name: "Navigate the portfolio",
  });
  const dialog = page.locator("[data-command-dialog]");
  const search = dialog.locator("[data-command-search]");
  await trigger.press("Enter");
  await expect(dialog).toBeVisible();
  await expect(search).toBeFocused();
  const curriculumVitae = dialog.getByRole("link", {
    name: "Download Curriculum vitae PDF",
    exact: true,
  });
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    curriculumVitae.click(),
  ]);
  expect(download.suggestedFilename()).toBe("bongo-seakhoa-cv.pdf");
  expect(await download.failure()).toBeNull();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await header.getByRole("link", { name: "Résumé & CV" }).click();
  await expect(page).toHaveURL(/\/profile\/documents\/$/);
  await page.setViewportSize({ width: 390, height: 844 });
  await trigger.click();
  await expect(search).toBeFocused();
  await search.fill("contact");
  await dialog.getByRole("link", { name: "Contact", exact: true }).click();
  await expect(page).toHaveURL(/\/profile\/contact\/$/);
  await trigger.press("Space");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test.describe("Shareable surname routes", () => {
  test.use({ javaScriptEnabled: false });
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("opens the Kosa profile and its named documents directly", async ({
    page,
  }) => {
    const profile = await page.goto("bongo-kosa/");
    expect(profile?.ok()).toBe(true);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Bongo Kosa",
    );
    await expect(
      page.getByRole("heading", { name: "MetaPOS Mind", exact: true }),
    ).toBeVisible();
    await expect(page.locator(".site-header__brand")).toHaveAttribute(
      "href",
      "/profile/bongo-kosa/",
    );

    await page
      .getByRole("main")
      .getByRole("link", { name: "Resume and CV" })
      .click();
    await expect(page).toHaveURL(/\/profile\/documents\/bongo-kosa\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Bongo Kosa Resume and CV",
    );
    const nameNavigation = page.getByRole("navigation", {
      name: "Document names",
    });
    const seakhoa = nameNavigation.getByRole("link", {
      name: "Bongo Seakhoa",
      exact: true,
    });
    const kosa = nameNavigation.getByRole("link", {
      name: "Bongo Kosa",
      exact: true,
    });
    await expect(kosa).toHaveAttribute("aria-current", "page");
    await expect(seakhoa).not.toHaveAttribute("aria-current");
    for (const kind of ["Resume", "CV"]) {
      await expect(
        page.getByRole("link", { name: `Download PDF of Bongo Kosa ${kind}` }),
      ).toHaveAttribute(
        "href",
        `/profile/documents/bongo-kosa-${kind.toLowerCase()}.pdf`,
      );
      await expect(
        page.getByRole("link", {
          name: `View browser preview of Bongo Kosa ${kind}`,
        }),
      ).toHaveAttribute(
        "href",
        `/profile/documents/${kind.toLowerCase()}/bongo-kosa/`,
      );
    }
    await expect(page.locator("main a[href*='bongo-seakhoa']")).toHaveCount(0);
    await expect(page.locator("link[rel='canonical']")).toHaveAttribute(
      "href",
      "https://bongo-seakhoa.github.io/profile/documents/",
    );

    await page
      .locator('main a[href="/profile/documents/resume/bongo-kosa/"]')
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Bongo Kosa",
    );
    await expect(
      page.getByRole("link", { name: "All documents" }),
    ).toHaveAttribute("href", "/profile/documents/bongo-kosa/");

    await page.getByRole("link", { name: "All documents" }).click();
    await expect(kosa).toHaveAttribute("aria-current", "page");
    await seakhoa.click();
    await expect(page).toHaveURL(/\/profile\/documents\/$/);
    await expect(seakhoa).toHaveAttribute("aria-current", "page");
    await expect(kosa).not.toHaveAttribute("aria-current");
    await expect(page.locator("#alternate-documents-title")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Download PDF of Bongo Seakhoa Resume" }),
    ).toHaveAttribute("href", "/profile/documents/bongo-seakhoa-resume.pdf");
    await kosa.click();
    await expect(page).toHaveURL(/\/profile\/documents\/bongo-kosa\/$/);
    await expect(kosa).toHaveAttribute("aria-current", "page");

    await page.goto("./");
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "Bongo Seakhoa",
    );
  });
});

test("document previews and direct PDFs are available", async ({
  page,
  request,
}) => {
  for (const route of documentRoutes) {
    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    const expectedPages = documentPlans.find((plan) =>
      route.includes(`/${plan.id}/`),
    )!.pageCount;
    await expect(page.locator("[data-document-page]")).toHaveCount(
      expectedPages,
    );
    await expect(page.locator('a[href*="/explore/"]')).toHaveCount(0);
    await expect(page.locator(".document-toolbar__download")).toHaveAttribute(
      "href",
      /\/profile\/documents\/.+\.pdf$/,
    );
  }

  for (const route of pdfRoutes) {
    const response = await request.get(`/profile/${route}`);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/pdf");
    expect((await response.body()).byteLength).toBeGreaterThan(10_000);
  }
});

test("document previews remain contained at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const route of [
    "documents/resume/bongo-seakhoa/",
    "documents/cv/bongo-seakhoa/",
  ]) {
    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);

    const containment = await page.evaluate(() => ({
      bodyClientWidth: document.body.clientWidth,
      bodyScrollWidth: document.body.scrollWidth,
      rootClientWidth: document.documentElement.clientWidth,
      rootScrollWidth: document.documentElement.scrollWidth,
    }));

    expect(
      containment.bodyScrollWidth - containment.bodyClientWidth,
    ).toBeLessThanOrEqual(1);
    expect(
      containment.rootScrollWidth - containment.rootClientWidth,
    ).toBeLessThanOrEqual(1);
  }
});
