import { expect, test } from "@playwright/test";

test("current professional record is consistent across public surfaces", async ({
  page,
}, testInfo) => {
  await page.goto("./");
  const hero = page.locator(".home-hero");
  await expect(hero.locator("#home-title")).toHaveAccessibleName(
    "Bongo Seakhoa",
  );
  await expect(hero.locator("#system-profile-title")).toHaveText(
    "What should an AI assistant be allowed to read?",
  );
  await expect(
    hero.getByRole("link", { name: "Explore my work" }),
  ).toHaveAttribute("href", "/profile/work/");
  await expect(hero.getByRole("link", { name: "Résumé & CV" })).toHaveAttribute(
    "href",
    "/profile/documents/",
  );
  await expect(
    hero.getByRole("link", { name: "Follow a project request" }),
  ).toHaveAttribute(
    "href",
    "/profile/work/metapos-app-data-management/#request-demo",
  );
  const selected = page.locator(".featured-work-grid").getByRole("link");
  await expect(selected).toHaveCount(4);
  for (const [slug, title] of [
    ["metapos-app-data-management", "MetaPOS Mind"],
    ["best-eleven", "Best Eleven"],
    ["omnimind", "OmniMind"],
    ["fxpm-validation-system", "FXPM"],
  ] as const) {
    const project = selected.filter({ hasText: title });
    await expect(project).toBeVisible();
    await expect(project).toHaveAttribute("href", `/profile/work/${slug}/`);
  }
  await expect(selected.nth(1)).toContainText("Best Eleven");
  await page.screenshot({
    path: testInfo.outputPath("homepage.png"),
    fullPage: true,
    animations: "disabled",
  });
  await page.goto("experience/");
  await expect(page.locator("main .experience-record").first()).toHaveAttribute(
    "data-record-id",
    "metapos-data-engineering-scientist",
  );
  await expect(page.locator("main")).not.toContainText("Remote, Remote");
  const blossom = page.locator('[data-record-id="blossom-superagent-mentor"]');
  await expect(blossom).toContainText("Nov 2024 to Jun 2025");
  await expect(blossom).not.toContainText("Present");
  await expect(blossom).not.toContainText("Current role");
  await page.goto("research/");
  await expect(page.locator(".accepted-paper")).toContainText(
    "Accepted for ISM 2026",
  );
  await page.goto("credentials/");
  await expect(
    page.locator('[data-record-id="google-project-management"]'),
  ).toContainText("Google Project Management Professional Certificate");
  await expect(
    page.locator('[data-record-id="google-project-management"] a'),
  ).toHaveAttribute("href", /TN8RXZY8M354/);
  for (const kind of ["resume", "cv"]) {
    for (const name of ["bongo-seakhoa", "bongo-kosa"]) {
      await page.goto(`documents/${kind}/${name}/`);
      await expect(
        page.locator('[data-record-id="blossom-superagent-mentor"]'),
      ).toContainText("Jun 2025");
      await expect(
        page.locator('[data-record-id="blossom-superagent-mentor"]'),
      ).not.toContainText("Present");
      if (kind === "cv") {
        await expect(
          page.locator('[data-record-id="best-eleven"] a'),
        ).toHaveAttribute(
          "href",
          "https://bongo-seakhoa.github.io/profile/work/best-eleven/",
        );
      }
      await expect(
        page.locator('[data-record-id="google-project-management"] a'),
      ).toHaveAttribute("href", /TN8RXZY8M354/);
      await expect(
        page.locator('[data-record-id="ism-2026-validation-gates"]'),
      ).toContainText("Accepted for ISM 2026");
    }
  }
  await page.goto("work/omnimind/");
  await expect(page.locator("main")).toContainText("57.66%");
  await expect(page.locator("main")).toContainText(
    "does not establish improved answer quality",
  );
  await expect(
    page.getByRole("link", { name: "View repository", exact: true }),
  ).toHaveCount(0);
  await page.screenshot({
    path: testInfo.outputPath("omnimind-case-study.png"),
    fullPage: true,
    animations: "disabled",
  });

  await page.goto("work/");
  const work = page.getByRole("region", { name: "Applied AI and data work" });
  await work.getByRole("button", { name: /Best Eleven/ }).click();
  await work.getByRole("link", { name: "Best Eleven", exact: true }).click();
  await expect(page).toHaveURL(/\/work\/best-eleven\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Best Eleven" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /^Try the live demo/ }),
  ).toHaveAttribute("href", "https://bongo-seakhoa.github.io/best-eleven-lab/");
  await expect(
    page.getByRole("link", { name: /^View repository/ }),
  ).toHaveAttribute("href", "https://github.com/Bongo-Seakhoa/best-eleven-lab");
});
