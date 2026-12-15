import { expect, test } from "@playwright/test";
import { archive } from "../../src/components/content/work/projects";

const meta = "work/metapos-app-data-management/";
test.describe("Professional project examples", () => {
  test("role changes withhold records and preserve the stage of a simulated review", async ({
    page,
  }) => {
    await page.goto(meta + "#request-demo");
    const demo = page.locator("#request-demo");
    const member = demo.getByRole("button", {
      name: "Project member",
      exact: true,
    });
    const outsider = demo.getByRole("button", { name: "Outside the project" });
    await expect(
      demo.getByRole("heading", { name: "Wait for approval." }),
    ).toBeVisible();
    await expect(page.locator("#notes")).toBeHidden();
    await expect(page.locator("#method")).toBeHidden();
    await expect(
      demo.getByText("Release review", { exact: true }),
    ).toBeVisible();
    await demo
      .getByRole("button", { name: "Simulate an edit by the lead" })
      .click();
    await expect(demo.getByText("Pause the handoff.")).toBeVisible();
    await expect(demo.getByText("Release review · updated")).toBeHidden();
    await outsider.focus();
    await page.keyboard.press("Space");
    await expect(outsider).toBeFocused();
    await expect(outsider).toHaveAttribute("aria-pressed", "true");
    await expect(demo.getByText("No project access.")).toBeVisible();
    await expect(demo).not.toContainText(
      /test report|release review|desktop test|mobile test|lead changed/i,
      { useInnerText: true },
    );
    await expect(
      demo.getByRole("button", { name: "Prepare a handoff" }),
    ).toHaveCount(0);
    await member.focus();
    await page.keyboard.press("Enter");
    await expect(member).toBeFocused();
    await expect(demo.getByText("Pause the handoff.")).toBeVisible();
    await demo
      .getByRole("button", { name: "Read the updated records" })
      .click();
    await expect(demo.getByText("Release review · updated")).toBeVisible();
    await expect(demo.getByText("Test on mobile first.")).toBeVisible();
    await demo.getByRole("button", { name: "Prepare a handoff" }).click();
    await expect(demo.getByText("Draft only · nothing sent")).toBeVisible();
    await demo.getByRole("button", { name: "Restart the example" }).click();
    await expect(demo.getByText("Wait for approval.")).toBeVisible();
    await expect(page).toHaveURL(
      /\/work\/metapos-app-data-management\/#request-demo$/,
    );
  });

  test("follows all four steps and stops at the first failed check", async ({
    page,
  }) => {
    await page.goto(meta + "#method");
    const steps = page.locator("#method");
    await expect(steps).toBeVisible();
    await expect(page.locator("#request-demo")).toBeHidden();
    for (const [index, name] of [
      "Check the reader’s access.",
      "Check the record itself.",
      "Hand over a read-only copy.",
      "Catch changes before handoff.",
    ].entries()) {
      const button = steps.locator("button[data-work-select]").nth(index);
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await expect(steps.getByRole("heading", { name })).toBeVisible();
    }
    await steps.getByRole("link", { name: "Try a failure case" }).click();
    const notes = page.locator("#notes");
    await expect(notes).toBeVisible();
    for (const [index, name] of [
      "No project records",
      "Incomplete record",
      "Refresh required",
      "Read-only handoff",
    ].entries()) {
      await notes.getByRole("button").nth(index).click();
      const output = notes.locator(".traceout:visible");
      await expect(output.getByRole("heading", { name })).toBeVisible();
      await expect(output.locator(".audit .pass")).toHaveCount(index);
      await expect(output.locator(".audit .fail")).toHaveCount(
        index === 3 ? 0 : 1,
      );
    }
    await page.goBack();
    await expect(steps).toBeVisible();
    await expect(notes).toBeHidden();
  });

  test("compares the feasible pairs, missing evidence and independent coin trials", async ({
    page,
  }) => {
    for (const [slug, expected] of [
      [
        "best-eleven",
        ["Gain 13 points.", "One pair fits.", "The keeper slot is empty."],
      ],
      ["omnimind", ["The key code is missing.", "Now inspect the result."]],
      [
        "fxpm-validation-system",
        ["3.1% by chance.", "27.2% by chance.", "79.6% by chance."],
      ],
    ] as const) {
      await page.goto("work/" + slug + "/");
      for (const [index, result] of expected.entries()) {
        await page.locator(".lab .switches button").nth(index).click();
        await expect(page.locator(".result h2:visible")).toHaveText(result);
      }
    }
  });

  test("archive entries use real routes, with inputs, methods and outputs", async ({
    page,
  }) => {
    await page.goto("work/#archive");
    const links = page.locator("#archive .project-card h3 a");
    await expect(links).toHaveCount(Object.keys(archive).length);
    await links.first().click();
    for (const [slug, item] of Object.entries(archive)) {
      const link = page.locator('.archive-list a[href$="/' + slug + '/"]');
      await link.click();
      await expect(page.locator("h1")).toHaveText(item.name);
      await expect(page.locator(".archive-detail dt")).toHaveText([
        "Input",
        "Method",
        "Output",
      ]);
      await expect(link).toHaveAttribute("aria-current", "page");
    }
  });

  test("examples remain readable without JavaScript", async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      baseURL: baseURL!,
    });
    try {
      const page = await context.newPage();
      await page.goto(meta);
      for (const text of [
        "Wait for approval.",
        "No project access.",
        "A note for the team.",
        "Check the reader’s access.",
        "Read-only handoff",
      ]) {
        await expect(page.getByText(text, { exact: true })).toBeVisible();
      }
      await expect(page.locator(".work-view button:visible")).toHaveCount(0);
    } finally {
      await context.close();
    }
  });
});
