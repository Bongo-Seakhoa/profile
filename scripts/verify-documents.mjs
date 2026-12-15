import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { URL } from "node:url";

import { PDFDict, PDFDocument, PDFName } from "pdf-lib";

import credentials from "../src/data/profile/credentials.json" with { type: "json" };
import manifest from "../src/data/profile/document-manifest.json" with { type: "json" };
import identities from "../src/data/profile/identity.json" with { type: "json" };
import projects from "../src/data/profile/projects.json" with { type: "json" };
import settings from "../src/data/profile/site-settings.json" with { type: "json" };

const repositoryRoot = process.cwd();
const distDirectory = resolve(repositoryRoot, "dist");
const { siteUrl } = settings[0];
const identity = identities[0];
const projectUrls = new Map(
  projects.map(({ id, slug }) => [id, new URL(`work/${slug}/`, siteUrl).href]),
);
const credentialUrls = new Map(
  credentials.map(({ id, verificationUrl }) => [id, verificationUrl]),
);
const buildReport = JSON.parse(
  await readFile(
    resolve(distDirectory, "documents", "build-report.json"),
    "utf8",
  ),
);
const failures = [];

function expectedLinks(plan, variant) {
  const targets = new Set();
  for (const { kind, itemIds } of plan.sections) {
    if (kind === "identity") {
      const home =
        variant.displayName === identity.primaryName ? "" : "bongo-kosa/";
      targets.add(new URL(home, siteUrl).href);
      targets.add(`mailto:${identity.email}`);
      for (const link of identity.links) {
        if (["linkedin", "github"].includes(link.id)) targets.add(link.url);
      }
    } else if (kind === "projects") {
      for (const id of itemIds) targets.add(projectUrls.get(id));
    } else if (kind === "research") {
      targets.add(new URL("research/", siteUrl).href);
    } else if (kind === "credentials") {
      for (const id of itemIds) targets.add(credentialUrls.get(id));
    }
  }
  return targets;
}

function pdfLinks(page) {
  // Chromium can split a wrapped anchor into several link annotations.
  const targets = new Set();
  for (const ref of page.node.Annots()?.asArray() ?? []) {
    const annotation = page.doc.context.lookup(ref, PDFDict);
    if (annotation.lookup(PDFName.of("Subtype")) !== PDFName.of("Link"))
      continue;
    const action = annotation.lookup(PDFName.of("A"), PDFDict);
    if (action.lookup(PDFName.of("S")) !== PDFName.of("URI")) {
      throw new Error("Expected an external URI in the PDF link annotation");
    }
    targets.add(action.lookup(PDFName.of("URI")).decodeText());
  }
  return targets;
}

for (const documentManifest of manifest) {
  for (const variant of documentManifest.variants) {
    const outputPath = resolve(distDirectory, variant.pdfPath);
    try {
      await access(outputPath);
      const pdfBytes = await readFile(outputPath);
      const pdf = await PDFDocument.load(pdfBytes);
      const pages = pdf.getPages();

      if (pages.length !== documentManifest.pageCount) {
        failures.push(
          `${variant.id}: expected ${documentManifest.pageCount} pages, found ${pages.length}`,
        );
      }

      for (const [index, page] of pages.entries()) {
        const { width, height } = page.getSize();
        const widthMm = (width * 25.4) / 72;
        const heightMm = (height * 25.4) / 72;
        if (Math.abs(widthMm - 210) > 0.5 || Math.abs(heightMm - 297) > 0.5) {
          failures.push(
            `${variant.id} page ${index + 1}: expected A4, found ${widthMm.toFixed(2)}×${heightMm.toFixed(2)}mm`,
          );
        }
        const expected = expectedLinks(documentManifest.pages[index], variant);
        const actual = pdfLinks(page);
        for (const url of expected.difference(actual)) {
          failures.push(`${variant.id} page ${index + 1}: missing link ${url}`);
        }
        for (const url of actual.difference(expected)) {
          failures.push(
            `${variant.id} page ${index + 1}: unexpected link ${url}`,
          );
        }
      }

      const title = pdf.getTitle();
      const author = pdf.getAuthor();
      if (title !== `${variant.displayName} | ${documentManifest.label}`) {
        failures.push(`${variant.id}: unexpected PDF title metadata`);
      }
      if (author !== variant.displayName) {
        failures.push(`${variant.id}: unexpected PDF author metadata`);
      }

      const pdfSource = pdfBytes.toString("latin1");
      if (
        !pdfSource.includes("/StructTreeRoot") ||
        !pdfSource.includes("/MarkInfo")
      ) {
        failures.push(`${variant.id}: PDF is missing a tagged structure tree`);
      }
      if (!/IBM[+\s_-]*Plex[+\s_-]*Sans/i.test(pdfSource)) {
        failures.push(
          `${variant.id}: intended IBM Plex Sans font is not embedded`,
        );
      }
    } catch (error) {
      failures.push(`${variant.id}: ${error.message}`);
    }
  }
}

if (buildReport.documents.length !== 4) {
  failures.push(
    `Expected four build-report entries, found ${buildReport.documents.length}`,
  );
}

if (failures.length > 0) {
  console.error("Document verification failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(
  `Verified ${buildReport.documents.length} A4 PDFs, including page counts, metadata and public link destinations.`,
);
