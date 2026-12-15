import { makeCompanion } from "./ink/companion.js";
import { crossingNote, paintCrossing } from "./ink/crossing.js";
import { createSceneEffects } from "./anzania-scene-effects.js";

const manifestUrl = new URL("./runtime-manifest.json", import.meta.url);
const assetRootUrl = new URL("./", import.meta.url);
const siteRootUrl = new URL("../../", import.meta.url);

const selectors = {
  skipLink: ".explore-skip-link",
  experience: "[data-experience]",
  loadingGate: "[data-loading-gate]",
  loadingProgress: "[data-loading-progress]",
  loadingStatus: "[data-loading-status]",
  arrivalGate: "[data-arrival-gate]",
  beginJourney: "[data-begin-journey]",
  explorer: "[data-explorer]",
  scenePrevious: "[data-scene-previous]",
  sceneCurrent: "[data-scene-current]",
  sceneForegroundPrevious: "[data-scene-foreground-previous]",
  sceneForeground: "[data-scene-foreground]",
  sceneEffects: "[data-scene-effects]",
  progressLabel: "[data-progress-label]",
  progressBar: "[data-progress-bar]",
  locationRailList: "[data-location-rail-list]",
  mapLocationList: "[data-map-location-list]",
  locationNumber: "[data-location-number]",
  locationRegion: "[data-location-region]",
  locationName: "[data-location-name]",
  sceneBrief: "[data-scene-brief]",
  sceneEvidence: "[data-scene-evidence]",
  scenePortal: "[data-scene-portal]",
  chapterPanel: "[data-chapter-panel]",
  chapterBody: "[data-chapter-body]",
  chapterEyebrow: "[data-chapter-eyebrow]",
  chapterTitle: "[data-chapter-title]",
  chapterLead: "[data-chapter-lead]",
  chapterSignal: "[data-chapter-signal]",
  chapterSignalValue: "[data-chapter-signal-value]",
  chapterEvidence: "[data-chapter-evidence]",
  chapterFacts: "[data-chapter-facts]",
  chapterActions: "[data-chapter-actions]",
  chapterInsideKicker: "[data-chapter-inside-kicker]",
  chapterInsideTitle: "[data-chapter-inside-title]",
  chapterInsideSummary: "[data-chapter-inside-summary]",
  chapterTabs: "[data-chapter-tabs]",
  chapterTabPanel: "[data-chapter-tab-panel]",
  chapterArtifact: "[data-chapter-artifact]",
  companion: "[data-companion]",
  companionImage: "[data-companion-image]",
  companionName: "[data-companion-name]",
  guideSpecialty: "[data-guide-specialty]",
  guideTemperament: "[data-guide-temperament]",
  guideInsight: "[data-guide-insight]",
  lookBackButton: "[data-look-back-button]",
  previousLocation: "[data-previous-location]",
  nextLocation: "[data-next-location]",
  modeIndicator: "[data-mode-indicator]",
  modeCopy: "[data-mode-copy]",
  abilityDock: "[data-ability-dock]",
  abilityList: "[data-ability-list]",
  selectedAbilityName: "[data-selected-ability-name]",
  mapButton: "[data-map-button]",
  guideButton: "[data-guide-button]",
  viewSceneButton: "[data-view-scene-button]",
  viewSceneLabel: "[data-view-scene-label]",
  viewSceneStatus: "[data-scene-view-status]",
  optionsButton: "[data-options-button]",
  mapDialog: "[data-map-dialog]",
  journeyEnd: "[data-journey-end]",
  guideDialog: "[data-guide-dialog]",
  optionsDialog: "[data-options-dialog]",
  guideGrid: "[data-guide-grid]",
  motionToggle: "[data-motion-toggle]",
  toast: "[data-experience-toast]",
  announcer: "[data-experience-announcer]",
  pilotWaypoints: "[data-pilot-waypoints]",
  chamberDialog: "[data-chamber-dialog]",
  pilotSkip: "[data-pilot-skip]",
  inkStage: "[data-ink-stage]",
};

const elements = Object.fromEntries(
  Object.entries(selectors).map(([key, selector]) => [
    key,
    document.querySelector(selector),
  ]),
);

const sceneEffects = createSceneEffects(elements.sceneEffects, {
  onContextLost: () => {
    elements.experience?.classList.remove("has-scene-effects");
    if (elements.experience) {
      elements.experience.dataset.effectRenderer = "css-fallback";
    }
  },
});

const solarAnchors = {
  "threshold-dunes": {
    outer: [0.57, 0.32],
    inner: [0.14, 0.22],
  },
  "stone-pass": {
    outer: [0.62, 0.24],
    inner: [0.56, 0.2],
  },
  "garden-origins": {
    outer: [0.84, 0.18],
    inner: [0.75, 0.13],
  },
  "archive-echoes": {
    outer: [0.28, 0.34],
    inner: [0.64, 0.2],
  },
  "forge-resolve": {
    outer: [0.28, 0.17],
    inner: [0.2, 0.14],
  },
  "bazaar-skill": {
    outer: [0.54, 0.23],
    inner: [0.62, 0.2],
  },
  "observatory-horizons": {
    outer: [0.76, 0.21],
    inner: [0.58, 0.16],
  },
  "oasis-audience": {
    outer: [0.83, 0.25],
    inner: [0.39, 0.43],
  },
};

const storageKeys = {
  guide: "anzania-guide-v2",
  power: "anzania-power-v2",
  motion: "anzania-motion-v2",
  visited: "anzania-visited-v2",
};

const scenePilot = {
  dunes: {
    location: "threshold-dunes",
    mode: "outer",
    guides: [
      [0.673, 0.813, 0.215],
      [0.741, 0.61, 0.145],
    ],
  },
  pass: {
    location: "stone-pass",
    mode: "outer",
    guides: [
      [0.665, 0.799, 0.225],
      [0.756, 0.614, 0.153],
    ],
  },
  chamber: {
    location: "stone-pass",
    mode: "inner",
    guides: [
      [0.559, 0.824, 0.393],
      [0.552, 0.781, 0.287],
    ],
    waypoints: {
      workbench: { point: [0.26, 0.62], label: "Working table" },
      "source-books": { point: [0.36, 0.42], label: "Source books" },
      "validation-scroll": { point: [0.08, 0.57], label: "Validation scroll" },
    },
  },
};

const archiveWaypoints = {
  "archive-shelves": { point: [0.9, 0.48], label: "Scroll shelves" },
  "archive-astrolabe": { point: [0.61, 0.51], label: "Review instrument" },
};

const state = {
  manifest: null,
  locationIndex: 0,
  sceneMode: "outer",
  selectedGuideId: "dn-m-afr-01",
  selectedPowerId: "dune-surfing",
  lockedPowerId: null,
  activeInsideTab: "now",
  motionEnabled: true,
  isTraversing: false,
  isLookingBack: false,
  isViewingScene: false,
  hasBegun: false,
  guidePose: "idle",
  guidePoseGuideId: null,
  guidePoseSource: null,
  guidePoseRequest: 0,
  visited: new Set(),
  lastFrame: null,
  toastTimer: 0,
  presentTimer: 0,
  idleTimer: 0,
  reframeTimer: 0,
  chapterScrollFrame: 0,
  parallaxFrame: 0,
  pendingHash: false,
  crossing: null,
  inspection: null,
};

const guidePoseNames = new Set(["idle", "present", "travel", "lookback"]);
const guidePoseDescriptions = {
  idle: "Standing at ease.",
  present: "Presenting the current evidence with an open hand.",
  travel: "Moving forward through the crossing.",
  lookback: "Looking back over their shoulder.",
};

const wait = (duration) =>
  new Promise((resolve) => window.setTimeout(resolve, duration));
const clamp = (value, minimum, maximum) =>
  Math.min(maximum, Math.max(minimum, value));

function safeStorageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable in privacy-restricted browsing contexts.
  }
}

function resolveAsset(relativePath) {
  return new URL(relativePath.replace(/^\.\//, ""), assetRootUrl).href;
}

function resolveSitePath(relativePath) {
  return new URL(relativePath.replace(/^\//, ""), siteRootUrl).href;
}

function setLoadingProgress(progress, message) {
  if (elements.loadingProgress) {
    elements.loadingProgress.style.width = `${clamp(progress, 0, 100)}%`;
  }
  if (elements.loadingStatus && message) {
    elements.loadingStatus.textContent = message;
  }
}

function loadImage(src) {
  return new Promise((resolve) => {
    const image = new Image();
    const timeout = window.setTimeout(
      () => resolve({ src, loaded: false, timedOut: true }),
      7_500,
    );
    image.decoding = "async";
    image.onload = async () => {
      window.clearTimeout(timeout);
      if (typeof image.decode === "function") {
        try {
          await image.decode();
        } catch {
          // A completed load is still safe to cache when decode is unavailable.
        }
      }
      resolve({ src, loaded: true, timedOut: false, image });
    };
    image.onerror = () => {
      window.clearTimeout(timeout);
      resolve({ src, loaded: false, timedOut: false });
    };
    image.src = src;
  });
}

function chooseSceneSource(scene) {
  const requiredWidth =
    window.innerWidth * clamp(window.devicePixelRatio || 1, 1, 2);
  return resolveAsset(requiredWidth <= 1_050 ? scene.small : scene.large);
}

function getPilotSetting(
  location = getCurrentLocation(),
  mode = state.sceneMode,
) {
  return Object.keys(scenePilot).find(
    (key) =>
      scenePilot[key].location === location?.id &&
      scenePilot[key].mode === mode,
  );
}

function sceneGuide(location = getCurrentLocation(), mode = state.sceneMode) {
  return location?.[mode]?.guideStage;
}

const stops = [
  [
    "Threshold Dunes",
    "The waystation",
    "How does an AI assistant know what it can share?",
    "Inside Threshold Dunes, the Waystation keeps a map of all eight destinations. Pick a landmark or follow a question.",
    "threshold-route-map",
  ],
  [
    "Stone Pass",
    "Context Chamber",
    "What should an AI assistant be allowed to read?",
    "Two people ask about the same release. Use the working table to see how access changes the answer.",
    "workbench",
  ],
  [
    "Garden of Origins",
    "Memory Court",
    "How did teaching change the way I engineer systems?",
    "Follow the studies and the mentoring work that taught me to test assumptions by changing one input.",
    "garden-study-record",
  ],
  [
    "Archive of Echoes",
    "Project archive",
    "What would convince you that a result is sound?",
    "Choose a record to inspect, or use the instrument to see how a second reviewer could check my work.",
    "archive-astrolabe",
  ],
  [
    "Forge of Resolve",
    "Foundry floor",
    "Can another developer pick up a decision where I left it?",
    "Inspect the checks behind a release, then trace how I pass decisions and unresolved questions to another developer.",
    "forge-release-checklist",
  ],
  [
    "Bazaar of Skill",
    "Market Court",
    "Where does a transaction become a useful report?",
    "Explore the work behind the numbers. Follow a data pipeline or see how an application asks a model for an estimate.",
    "bazaar-capability-map",
  ],
  [
    "Observatory of Horizons",
    "Charting chamber",
    "When is the evidence too weak to act?",
    "Examine how I evaluate a result, then see which conditions can still stop a system from acting.",
    "observatory-research-chart",
  ],
  [
    "Oasis of Audience",
    "Hiring pavilion",
    "What could we build together?",
    "Choose a résumé or CV at the table, or open the lantern to find my contact details.",
    "oasis-documents",
  ],
];
const roomActions = [
  "Open the Atlas",
  "Try the request",
  "See my training",
  "Test a decision",
  "Check a release",
  "Follow a receipt",
  "Examine the study",
  "View résumé & CV",
];
const qs = (selector) => document.querySelector(selector);
const pins = (location, mode) => {
  if (mode === "outer")
    return {
      [location.id === "stone-pass" ? "chamber-enter" : "checkpoint-enter"]: {
        ...location.outer.checkpointEntry,
        label: stops[Number(location.number) - 1][1],
      },
    };
  if (location.id === "archive-echoes") return archiveWaypoints;
  if (location.id === "stone-pass") return scenePilot.chamber.waypoints;
  return location.inner.checkpoint;
};
function pinFor(action) {
  return elements.pilotWaypoints.querySelector(
    `[data-pilot-action="${action}"]`,
  );
}
function sceneFocus(
  setting,
  stage,
  location = getCurrentLocation(),
  mode = state.sceneMode,
) {
  // Use the very same crop for the painted layer, its foreground and its landmarks.
  const art = pins(location, mode);
  const primary =
    mode === "outer"
      ? Object.values(art)[0]
      : art[stops[Number(location.number) - 1][4]];
  const [x, y] = primary.point;
  const { clientWidth: w, clientHeight: h } = elements.sceneCurrent;
  const bw = Math.max(w, (h * 16) / 9),
    bh = (bw * 9) / 16;
  const portrait = window.matchMedia(
    "(max-aspect-ratio: 1/1), (max-width:580px) and (min-height:550px)",
  ).matches;
  // Give the guide and the beacon separate space in a narrow crop.
  const targetX = portrait
    ? (guideFootings[location.id]?.[mode]?.pinX ?? 0.5)
    : x < 0.42
      ? 0.3
      : 0.68;
  const u = bw - w > 0.5 ? clamp((x * bw - targetX * w) / (bw - w), 0, 1) : 0.5;
  // Keep the lower pool inside the cover crop on ultrawide displays.
  const v =
    location.id === "garden-origins" && mode === "outer"
      ? 1
      : bh - h > 0.5
        ? clamp((y * bh - 0.5 * h) / (bh - h), 0, 1)
        : 0.5;
  return [100 * u, 100 * v];
}
function setSceneFocus(setting, stage, location, mode) {
  const focus = sceneFocus(setting, stage, location, mode)
    .map((axis) => `${axis}%`)
    .join(" ");
  elements.sceneCurrent.style.backgroundPosition = focus;
  elements.sceneForeground.style.backgroundPosition = focus;
}
function projectPilotPoint(point, setting, stage) {
  const { clientWidth: w, clientHeight: h } = elements.sceneCurrent;
  const width = Math.max(w, (h * 16) / 9),
    height = (width * 9) / 16;
  const [x, y] = sceneFocus(setting, stage);
  return [
    point[0] * width + ((w - width) * x) / 100,
    point[1] * height + ((h - height) * y) / 100,
  ];
}
function renderPilotWaypoints() {
  const layer = elements.pilotWaypoints,
    location = getCurrentLocation();
  const setting = getPilotSetting();
  if (setting) elements.experience.dataset.pilotSetting = setting;
  else delete elements.experience.dataset.pilotSetting;
  if (!layer || !location) return;
  layer.hidden =
    !state.hasBegun ||
    (state.isTraversing &&
      elements.experience.dataset.transitionPhase !== "arrival") ||
    state.isViewingScene;
  if (layer.hidden) return;
  const objects = pins(location, state.sceneMode),
    inside = state.sceneMode === "inner";
  const primary = inside
    ? stops[state.locationIndex][4]
    : Object.keys(objects)[0];
  const w = layer.clientWidth,
    h = layer.clientHeight;
  const portrait = window.matchMedia("(max-aspect-ratio: 1/1)").matches;
  const occupied = [];
  const reading = elements.chapterPanel.getBoundingClientRect();
  const box = layer.getBoundingClientRect();
  for (const button of layer.querySelectorAll("[data-pilot-action]"))
    button.hidden = true;
  for (const action of [
    primary,
    ...Object.keys(objects).filter((key) => key !== primary),
  ]) {
    const button = pinFor(action),
      pin = objects[action],
      main = action === primary;
    if (!button || !pin) continue;
    const [x, y] = projectPilotPoint(pin.point);
    const sx = box.left + (x * box.width) / w,
      sy = box.top + (y * box.height) / h;
    // A cropped object retains a text control in the room. Never slide its pin onto unrelated artwork.
    if (
      !main &&
      (portrait ||
        sx < 55 ||
        sx > window.innerWidth - 55 ||
        sy < 145 ||
        sy > window.innerHeight - 135 ||
        occupied.some(
          ([ax, ay]) => Math.abs(ax - x) < 177 && Math.abs(ay - y) < 115,
        ) ||
        (sx < reading.right + 80 &&
          sx > reading.left - 80 &&
          sy > reading.top - 65 &&
          sy < reading.bottom + 55))
    )
      continue;
    occupied.push([x, y]);
    button.hidden = false;
    button.dataset.primary = String(main);
    const label = button.querySelector("[data-pilot-label]");
    if (pin.label) label.textContent = pin.label;
    button.style.setProperty("--pilot-x", `${x}px`);
    button.style.setProperty("--pilot-y", `${y}px`);
    const limit = label.offsetWidth / 2 + 18;
    // Leave the central mosaic open between the two labels, with both pins fixed.
    const spacing =
      !portrait &&
      location.id === "garden-origins" &&
      state.sceneMode === "inner"
        ? (main ? 1 : -1) * Math.min(label.offsetWidth * 0.28, 36)
        : 0;
    button.style.setProperty(
      "--label-shift",
      `${clamp(x + spacing, limit, w - limit) - x}px`,
    );
    button.dataset.pilotLabelSide =
      sy < qs("[data-world-header]").getBoundingClientRect().bottom + 84
        ? "below"
        : "above";
  }
}
function renderStop() {
  const [name, room, question, brief, action] = stops[state.locationIndex];
  const inside = state.sceneMode === "inner";
  const heading = inside ? room : name;
  const lastPart = heading.lastIndexOf(" ");
  elements.locationName.replaceChildren(heading.slice(0, lastPart) + " ");
  const accent = document.createElement("em");
  accent.textContent = heading.slice(lastPart + 1);
  elements.locationName.append(accent);
  elements.experience.dataset.readingSide =
    inside && state.locationIndex === 1 ? "right" : "left";
  elements.sceneBrief.textContent = inside ? brief : question;
  elements.scenePortal.hidden = !inside;
  elements.scenePortal.textContent = "← Outside";
  const trigger = qs("[data-inspect]");
  const objects = pins(getCurrentLocation(), state.sceneMode);
  trigger.textContent =
    (inside
      ? roomActions[state.locationIndex]
      : getCurrentLocation().portalAction) + "  →";
  trigger.dataset.inspect = inside ? action : Object.keys(objects)[0];
  const list = qs("[data-more-objects]");
  list.replaceChildren();
  if (inside) {
    for (const [id, pin] of Object.entries(objects)) {
      if (id === action) continue;
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.inspect = id;
      b.textContent = pin.label;
      b.setAttribute("aria-haspopup", "dialog");
      list.append(b);
    }
    if (!state.locationIndex) {
      const questions = document.createElement("button");
      questions.type = "button";
      questions.dataset.inspect = "threshold-field-notes";
      questions.setAttribute("aria-haspopup", "dialog");
      questions.setAttribute("aria-controls", "journey-checkpoint-dialog");
      questions.textContent = "Three questions to follow";
      list.append(questions);
    }
    const detail = document.createElement("button");
    detail.type = "button";
    detail.dataset.readRecord = "";
    detail.textContent = "Field notes";
    detail.setAttribute("aria-haspopup", "dialog");
    list.append(detail);
  }
  qs(".route-label").firstChild.textContent =
    getCurrentLocation().number + " / 08 ";
  qs(".route-label span").textContent = " · " + name;
  const guideNotes = fieldNotes[state.locationIndex];
  qs("[data-note-location]").textContent =
    getCurrentLocation().number + " / " + name;
  qs("#field-title").textContent = guideNotes[0];
  qs("[data-hint]").textContent = guideNotes[1];
  qs("[data-clue]").textContent = guideNotes[2];
  qs("[data-note-continue]").textContent = inside
    ? roomActions[state.locationIndex] + " →"
    : getCurrentLocation().portalAction + " →";
  if (state.hasBegun) document.title = heading + " · Anzania | Bongo Seakhoa";
}
function inspect(id, origin) {
  companion.reset();
  if (state.isTraversing) return;
  if (state.sceneMode === "outer") {
    void togglePortal();
    return;
  }
  if (id === "threshold-route-map") {
    openDialog(elements.mapDialog);
    return;
  }
  if (id === "threshold-field-notes" && origin) {
    void openSceneArtifact(id, origin, { immediate: true, origin });
    return;
  }
  const pin = pinFor(id);
  if (pin) void openSceneArtifact(id, pin, { immediate: pin.hidden, origin });
}
const fieldNotes = [
  [
    "Who gets to see the file?",
    "Think of the desk at a library. A catalogue can tell you a document exists. Whether you may open it depends on your own access.",
    "At Stone Pass, ask about the same release as two different people. Watch what reaches the assistant.",
    "Visit Stone Pass",
  ],
  [
    "Separate evidence from permission.",
    "A test report tells you whether a feature worked. A release approval tells you whether the team can announce it. One cannot replace the other.",
    "At the working table, open both source records. Then change the requester and see what disappears.",
    "Try the request",
  ],
  [
    "Teach the assumption.",
    "When someone is learning Python, a correct answer can hide a misunderstanding. Ask them to change one input and predict what will happen.",
    "Try this with Best Eleven. Remove a player and ask whether a complete team is still possible.",
    "Visit the team archive",
  ],
  [
    "Save the flexible player.",
    "Imagine two open places. One player can keep or bat. Another can only keep. Pick the flexible player as keeper first and you may waste your best batter.",
    "Best Eleven compares complete teams. Its tests use a second solver to check that the best legal total agrees.",
    "Read about selection",
  ],
  [
    "A shorter file can be worse.",
    "One early OmniMind review repeated interface code but left out the shader, the instructions that draw the image. A reviewer rejected that selection.",
    "The revised selection kept distinct sections. The next question was whether the image actually looked right in a browser.",
    "Inspect the evidence",
  ],
  [
    "Follow a single receipt.",
    "Imagine a customer buying two items and returning one. A sales total can look plausible even if the return never appears in the stock records.",
    "This is a fictional example. Compare what the customer paid with what disappeared from inventory. Different reports answer different questions.",
    "Look at the pipeline",
  ],
  [
    "Count the attempts.",
    "Five heads in a row sounds unusual. If fifty people each flip a fair coin five times, the chance that somebody gets five heads is about 80%.",
    "This is a coin analogy. It shows why the number of strategies tested matters when evaluating a historical winner.",
    "Inspect the research",
  ],
  [
    "Bring a question.",
    "What decision would you want someone to trust? Which records would they need, and what should stop them from acting?",
    "If you have a project in mind, describe the decision and what could go wrong. That gives Bongo a concrete starting point.",
    "Visit the pavilion",
  ],
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function announce(message) {
  if (!elements.announcer) return;
  elements.announcer.textContent = "";
  window.requestAnimationFrame(() => {
    elements.announcer.textContent = message;
  });
}

// A confirmation can arrive before the portrait crop or the guide settles.
// Fit it around the same landmarks people use to navigate.
function placeToast() {
  const toast = elements.toast;
  if (!toast?.classList.contains("is-visible")) return;
  const { width: w, height: h } = toast.getBoundingClientRect();
  const header = qs("[data-world-header]").getBoundingClientRect().bottom + 9;
  const footer = qs(".compass-footer").getBoundingClientRect().top - 9;
  const boxes = [
    elements.chapterPanel,
    elements.companion,
    ...elements.pilotWaypoints.querySelectorAll(
      "[data-pilot-action]:not([hidden]),[data-pilot-action]:not([hidden]) [data-pilot-label]",
    ),
  ]
    .map((node) => rectFromElement(node, 14))
    .filter(Boolean);
  const xRight = Math.max(10, window.innerWidth - w - 22);
  let best;
  for (const y of [header, ...boxes.map((b) => b.bottom + 2), footer - h]) {
    const top = clamp(y, header, Math.max(header, footer - h));
    for (const left of [
      xRight,
      Math.max(10, (window.innerWidth - w) / 2),
      14,
    ]) {
      const rect = { top, left, right: left + w, bottom: top + h };
      const collision = boxes.reduce(
        (sum, b) => sum + intersectionArea(b, rect),
        0,
      );
      const score =
        collision * 100 + top - header + Math.abs(xRight - left) * 0.09;
      if (!best || score < best.score) best = { score, top, left };
    }
  }
  toast.style.inset = best.top + "px auto auto " + best.left + "px";
}
function showToast(message, duration = 2_600) {
  if (!elements.toast) return;
  window.clearTimeout(state.toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  placeToast();
  window.requestAnimationFrame(() => recalculateFraming());
  state.toastTimer = window.setTimeout(() => {
    elements.toast.classList.remove("is-visible");
    window.requestAnimationFrame(() => recalculateFraming());
  }, duration);
}

const companion = makeCompanion({
  host: elements.companion,
  scenery: elements.sceneCurrent.closest(".scene"),
  load: (path) => loadImage(resolveAsset(path)),
  motion: () => state.motionEnabled,
  terrain: () => guideTerrain().surface,
  announce,
});
function setPresenting(
  active = true,
  duration = 900,
  { updateGuidePose = true, settlePose = "idle" } = {},
) {
  window.clearTimeout(state.presentTimer);
  elements.experience?.classList.toggle("is-presenting", active);
  if (active && updateGuidePose) void setGuidePose("present");
  if (active) {
    state.presentTimer = window.setTimeout(() => {
      elements.experience?.classList.remove("is-presenting");
      if (updateGuidePose && !state.isTraversing && !state.isLookingBack) {
        void setGuidePose(settlePose);
      }
    }, duration);
  } else if (updateGuidePose && !state.isTraversing && !state.isLookingBack) {
    void setGuidePose(settlePose);
  }
}

function setInteractionLock(locked) {
  if (locked) companion.reset();
  elements.companion.inert = locked;
  elements.pilotWaypoints.inert = locked;
  elements.chapterPanel.inert = locked || state.isViewingScene;
  qs(".compass-footer").inert = locked;
  qs("[data-world-header]").inert = locked;
  for (const control of [
    elements.previousLocation,
    elements.nextLocation,
    elements.scenePortal,
    elements.mapButton,
    elements.guideButton,
    elements.viewSceneButton,
    elements.optionsButton,
  ]) {
    control?.toggleAttribute("disabled", locked);
  }
  elements.abilityList
    ?.querySelectorAll("button")
    .forEach((control) => control.toggleAttribute("disabled", locked));
  renderPilotWaypoints();
}

function getCurrentLocation() {
  return state.manifest?.locations[state.locationIndex] ?? null;
}

function getSolarAnchor(location, sceneMode = state.sceneMode) {
  return solarAnchors[location?.id]?.[sceneMode] ?? [0.58, 0.3];
}

function getCurrentGuide() {
  return (
    state.manifest?.guides.find(
      (guide) => guide.id === state.selectedGuideId,
    ) ??
    state.manifest?.guides[0] ??
    null
  );
}

function normaliseGuidePose(pose) {
  return guidePoseNames.has(pose) ? pose : "idle";
}

function getGuidePoseCandidates(guide, pose) {
  if (!guide) return [];
  const requestedPose = normaliseGuidePose(pose);
  const candidates = [];
  const seen = new Set();
  const addCandidate = (source, sourcePose) => {
    if (typeof source !== "string" || !source.trim() || seen.has(source)) {
      return;
    }
    seen.add(source);
    candidates.push({ source, sourcePose });
  };

  if (requestedPose === "idle" && guide.ink?.sheet)
    addCandidate(guide.ink.sheet.replace(".webp", "-rest.webp"), "idle");
  addCandidate(guide.poses?.[requestedPose], requestedPose);
  if (requestedPose !== "idle") addCandidate(guide.poses?.idle, "idle");
  addCandidate(guide.image, "idle");
  // `src` is the pre-pose manifest contract and remains supported.
  addCandidate(guide.src, "idle");
  return candidates;
}

function getGuidePoseSource(guide, pose = "idle") {
  return getGuidePoseCandidates(guide, pose)[0]?.source ?? null;
}

function getGuidePreloadSources(guide) {
  if (!guide) return [];
  return ["idle", "present", "travel", "lookback"]
    .flatMap((pose) => getGuidePoseCandidates(guide, pose))
    .map(({ source }) => resolveAsset(source))
    .filter((source, index, sources) => sources.indexOf(source) === index);
}

function getGuidePoseAlt(guide, pose) {
  const requestedPose = normaliseGuidePose(pose);
  const authoredAlt = guide?.poseAlts?.[requestedPose];
  if (typeof authoredAlt === "string" && authoredAlt.trim()) {
    return authoredAlt;
  }

  const baseAlt =
    typeof guide?.alt === "string" && guide.alt.trim()
      ? guide.alt.trim()
      : `${guide?.name ?? "Anzania guide"}, full-body companion.`;
  const sentence = /[.!?]$/.test(baseAlt) ? baseAlt : `${baseAlt}.`;
  return `${sentence} ${guidePoseDescriptions[requestedPose]}`;
}

async function setGuidePose(pose, { guide = getCurrentGuide() } = {}) {
  const requestedPose = normaliseGuidePose(pose);
  state.guidePose = requestedPose;
  const requestId = ++state.guidePoseRequest;
  const guideId = guide?.id ?? null;
  const candidates = getGuidePoseCandidates(guide, requestedPose);

  if (!guide || !elements.companionImage || candidates.length === 0) {
    if (requestId === state.guidePoseRequest) {
      elements.companion?.removeAttribute("data-guide-pose-pending");
      elements.companion?.setAttribute("aria-busy", "false");
    }
    return false;
  }

  elements.companion?.setAttribute("aria-busy", "true");
  elements.companion?.setAttribute("data-guide-pose-pending", requestedPose);

  const commit = (source, sourcePose) => {
    if (
      requestId !== state.guidePoseRequest ||
      getCurrentGuide()?.id !== guideId
    ) {
      return false;
    }

    // A late arrival gesture must not cancel a power the visitor already started.
    if (
      requestedPose === "present" &&
      elements.companion.dataset.charge &&
      state.guidePoseGuideId === guideId
    )
      return setGuidePose("idle", { guide });

    elements.companionImage.src = source;
    const resting = source.endsWith("-rest.webp");
    companion.rest(
      resting ? guide.ink.sheet.split("/").pop().split(".")[0] : null,
      guide,
    );
    elements.companionImage.alt = resting
      ? guide.name + " faces you, relaxed and ready to continue."
      : getGuidePoseAlt(guide, requestedPose);
    elements.companionImage.style.setProperty(
      "--guide-foot-offset",
      resting ? "0%" : `${100 - (guide.footline?.[sourcePose] ?? 94)}%`,
    );
    elements.companionImage.dataset.guidePose = requestedPose;
    elements.companionImage.toggleAttribute(
      "data-guide-pose-fallback",
      sourcePose !== requestedPose,
    );
    if (elements.companion) {
      elements.companion.dataset.guidePose = requestedPose;
      elements.companion.removeAttribute("data-guide-pose-pending");
      elements.companion.setAttribute("aria-busy", "false");
    }
    if (elements.experience) {
      elements.experience.dataset.guidePose = requestedPose;
    }
    state.guidePoseGuideId = guideId;
    state.guidePoseSource = source;
    return true;
  };

  for (const candidate of candidates) {
    const source = resolveAsset(candidate.source);
    if (
      state.guidePoseGuideId === guideId &&
      state.guidePoseSource === source
    ) {
      return commit(source, candidate.sourcePose);
    }

    const result = await loadImage(source);
    if (
      requestId !== state.guidePoseRequest ||
      getCurrentGuide()?.id !== guideId
    ) {
      return false;
    }
    if (result.loaded) return commit(source, candidate.sourcePose);
  }

  if (requestId === state.guidePoseRequest) {
    elements.companion?.removeAttribute("data-guide-pose-pending");
    elements.companion?.setAttribute("aria-busy", "false");
  }
  return false;
}

function preloadGuidePoses(guide = getCurrentGuide()) {
  for (const source of getGuidePreloadSources(guide)) void loadImage(source);
}

function getSettledGuidePose() {
  if (state.isLookingBack) return "lookback";
  if (state.isTraversing) return "travel";
  if (elements.experience?.classList.contains("is-presenting")) {
    return "present";
  }
  return "idle";
}

function resetChapterScroll() {
  if (!elements.chapterBody) return;
  elements.chapterBody.scrollTop = 0;
  if (state.chapterScrollFrame) {
    window.cancelAnimationFrame(state.chapterScrollFrame);
  }
  state.chapterScrollFrame = window.requestAnimationFrame(() => {
    state.chapterScrollFrame = 0;
    elements.chapterBody.scrollTop = 0;
  });
}

function getCurrentPower() {
  return (
    state.manifest?.powers[state.selectedPowerId] ??
    state.manifest?.powers["reality-bending"] ??
    null
  );
}

function renderNavigation() {
  if (!state.manifest) return;

  if (elements.locationRailList) {
    elements.locationRailList.innerHTML = state.manifest.locations
      .map(
        (location, index) => `
          <li>
            <button
              type="button"
              data-location-index="${index}"
              aria-label="Travel to ${escapeHtml(location.formalName)}"
              ${index === state.locationIndex ? 'aria-current="step"' : ""}
            ><span>${escapeHtml(location.number)}</span></button>
          </li>`,
      )
      .join("");
  }
}

// The route chooses the default choreography. A chosen guide can perform any power.
const routePowers = [
  "dune-surfing",
  "sand-teleportation",
  "reality-bending",
  "reality-bending",
  "solar-propulsion",
  "dune-surfing",
  "reality-bending",
  "sand-teleportation",
];
function abilityIcon(id) {
  return `<img class="ability-icon" alt="" width="40" height="40" src="${escapeHtml(resolveAsset("./ink/" + id + "-icon.webp"))}" />`;
}
function renderAbilities({ preview = false } = {}) {
  if (!state.manifest || !elements.abilityList) return;
  const guide = getCurrentGuide();
  const automatic = !state.lockedPowerId;
  const power = getCurrentPower();
  const speaker = escapeHtml(guide.name);
  const intro = qs("[data-crossing-guide]");
  intro.textContent = guide.name;
  const auto = qs("[data-route-power]");
  auto.setAttribute("aria-pressed", String(automatic));
  qs("[data-route-description]").textContent =
    "The place sets the power. Here, " +
    guide.name +
    " uses " +
    state.manifest.powers[routePowers[state.locationIndex]].name +
    ".";
  qs("[data-power-lock]").textContent = automatic
    ? "Or choose one power for every crossing"
    : "Keep the same power for every crossing";
  elements.abilityList.innerHTML = Object.entries(state.manifest.powers)
    .map(([id, p]) => {
      const { move } = pilotPowers[id];

      const { frames, sheet } = guide.ink;
      const index =
        frames.length === 6
          ? [3, 4, 5, 1][pilotPowers[id].move]
          : [4, 6, 2, frames.length === 12 ? 10 : 8][pilotPowers[id].move];
      const thumb = preview
        ? `<span class="power-frame"><img alt="" src="${escapeHtml(resolveAsset(sheet))}" style="left:-${(index % 3) * 100}%;top:-${Math.floor(index / 3) * 100}%"></span>`
        : "";

      return `<button type="button" data-power-id="${id}" aria-pressed="${id === state.lockedPowerId}" aria-label="Use ${escapeHtml(p.name)} for travel">
   ${thumb}
   <span><strong>${abilityIcon(id)}${escapeHtml(p.name)}</strong><small>${speaker} ${escapeHtml(crossingNote(sheet.split("/").pop().split(".")[0], move, guideTerrain().surface))}</small></span></button>`;
    })
    .join("");
  elements.selectedAbilityName.textContent = power.name;
  qs("[data-crossing-mode]").textContent = automatic ? "By location" : "Locked";
  qs("[data-crossing-symbol]").innerHTML = abilityIcon(state.selectedPowerId);
  qs("[data-crossing]").setAttribute(
    "aria-label",
    "Choose a crossing. " +
      guide.name +
      " uses " +
      power.name +
      (automatic ? " here." : " on every route."),
  );
}
function updateRoutePower() {
  const next = state.lockedPowerId ?? routePowers[state.locationIndex];
  if (next !== state.selectedPowerId) {
    state.selectedPowerId = next;
    renderAbilities();
  }
}
function renderGuides() {
  if (!state.manifest || !elements.guideGrid) return;

  elements.guideGrid.innerHTML = state.manifest.guides
    .map((guide) => {
      const source = getGuidePoseSource(guide, "idle");
      if (!source) return "";
      return `
        <button
          class="guide-card"
          type="button"
          data-guide-id="${escapeHtml(guide.id)}"
          aria-pressed="${guide.id === state.selectedGuideId ? "true" : "false"}"
          aria-label="Choose ${escapeHtml(guide.name)}, ${escapeHtml(guide.specialty)}"
          style="--card-accent:${escapeHtml(guide.accent ?? "#d7a94c")}" 
        >
          <span class="guide-card__figure">
            <span class="guide-card__halo" aria-hidden="true"></span>
            <img src="${resolveAsset(source)}" alt="" width="640" height="960" loading="lazy" decoding="async" />
          </span>
          <strong>${escapeHtml(guide.name)}</strong>
          <small>${escapeHtml(guide.specialty)}</small>
          <span class="guide-card__origin">${escapeHtml(guide.presentation)} · ${escapeHtml(guide.inspiration)}</span>
        </button>`;
    })
    .join("");
}

function warmGuideCards() {
  const selectedImage = elements.guideGrid?.querySelector(
    `[data-guide-id="${state.selectedGuideId}"] img`,
  );
  if (!(selectedImage instanceof HTMLImageElement)) return;
  selectedImage.loading = "eager";
  selectedImage.fetchPriority = "low";
  if (!selectedImage.complete && typeof selectedImage.decode === "function") {
    selectedImage.decode().catch(() => undefined);
  }
}

function warmGuideSelection(guideId) {
  const guide = state.manifest?.guides.find(
    (candidate) => candidate.id === guideId,
  );
  if (guide) preloadGuidePoses(guide);
}

function renderGuide() {
  const guide = getCurrentGuide();
  const location = getCurrentLocation();
  if (!guide) return;

  void setGuidePose(state.guidePose, { guide });
  document.querySelectorAll("[data-portrait]").forEach((img) => {
    img.src = resolveAsset(guide.ink.sheet.replace(".webp", "-portrait.webp"));
  });
  document
    .querySelectorAll("[data-guide-label]")
    .forEach((span) => (span.textContent = guide.name));
  qs("[data-specialty]").textContent = guide.specialty;
  if (elements.companionName) elements.companionName.textContent = guide.name;
  if (elements.guideSpecialty) {
    elements.guideSpecialty.textContent = guide.specialty;
  }
  if (elements.guideTemperament) {
    elements.guideTemperament.textContent = guide.temperament;
  }
  if (elements.guideInsight) {
    elements.guideInsight.textContent = guide.quote ?? location?.guideInsight;
  }

  document.documentElement.style.setProperty(
    "--guide-accent",
    guide.accent ?? "#d7a94c",
  );
  elements.experience.dataset.guide = guide.id;

  elements.guideGrid?.querySelectorAll("[data-guide-id]").forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.guideId === guide.id),
    );
  });
}

function fieldNotesHeading(record) {
  const title = escapeHtml(record.title);
  return record.path
    ? `<a href="${escapeHtml(resolveSitePath(record.path))}">${title}</a>`
    : title;
}

function tabDefinitions(location) {
  return [
    {
      id: "now",
      label: "Evidence",
      eyebrow: "Records and examples",
      description: "The projects, roles and study behind this scene.",
      render: () => `
        <div class="inside-now-grid">
          ${location.deepDive.now
            .map(
              (item) => `
                <article class="inside-now-card">
                  <span>${escapeHtml(item.status)}</span>
                  <h4>${fieldNotesHeading(item)}</h4>
                  <p>${escapeHtml(item.detail)}</p>
                </article>`,
            )
            .join("")}
        </div>`,
    },
    {
      id: "logic",
      label: "Design logic",
      eyebrow: "How the work is shaped",
      description:
        "The principles used to move from ambiguity to something dependable.",
      render: () => `
        <div class="inside-pillar-grid">
          ${location.deepDive.pillars
            .map(
              (pillar, index) => `
                <article class="inside-pillar-card">
                  <span>${String(index + 1).padStart(2, "0")}</span>
                  <h4>${fieldNotesHeading(pillar)}</h4>
                  <p>${escapeHtml(pillar.body)}</p>
                </article>`,
            )
            .join("")}
        </div>`,
    },
    {
      id: "field-notes",
      label: "Questions",
      eyebrow: "Questions worth carrying",
      description:
        "Concise answers that reveal the operating judgement behind the record.",
      render: () => `
        <div class="inside-notes">
          ${location.deepDive.notes
            .map(
              (note) => `
                <details name="field-notes-questions">
                  <summary>${escapeHtml(note.question)}</summary>
                  <p>${escapeHtml(note.answer)}</p>
                </details>`,
            )
            .join("")}
        </div>`,
    },
  ];
}

function renderDeepDive() {
  const location = getCurrentLocation();
  if (!location?.deepDive) return;

  if (elements.chapterInsideKicker) {
    elements.chapterInsideKicker.textContent = location.deepDive.kicker;
  }
  if (elements.chapterInsideTitle) {
    elements.chapterInsideTitle.textContent = location.deepDive.heading;
  }
  if (elements.chapterInsideSummary) {
    elements.chapterInsideSummary.textContent = location.deepDive.summary;
  }

  const tabs = tabDefinitions(location);
  if (!tabs.some((tab) => tab.id === state.activeInsideTab)) {
    state.activeInsideTab = tabs[0].id;
  }
  const active =
    tabs.find((tab) => tab.id === state.activeInsideTab) ?? tabs[0];

  if (elements.chapterTabs) {
    elements.chapterTabs.innerHTML = tabs
      .map(
        (tab) => `
          <button
            id="inside-tab-${escapeHtml(tab.id)}"
            type="button"
            role="tab"
            data-inside-tab="${escapeHtml(tab.id)}"
            aria-selected="${tab.id === active.id ? "true" : "false"}"
            aria-controls="inside-panel"
            tabindex="${tab.id === active.id ? "0" : "-1"}"
          >${escapeHtml(tab.label)}</button>`,
      )
      .join("");
  }

  if (elements.chapterTabPanel) {
    elements.chapterTabPanel.setAttribute(
      "aria-labelledby",
      `inside-tab-${active.id}`,
    );
    elements.chapterTabPanel.innerHTML = `
      <header class="inside-panel__header">
        <p>${escapeHtml(active.eyebrow)}</p>
        <span>${escapeHtml(active.description)}</span>
      </header>
      ${active.render()}`;
  }

  if (elements.chapterArtifact) {
    const artifact = location.deepDive.artifact;
    elements.chapterArtifact.href = resolveSitePath(artifact.path);
    elements.chapterArtifact.innerHTML = `
      <span>${escapeHtml(artifact.label)}</span>
      <strong>${escapeHtml(artifact.title)}</strong>
      <small>${escapeHtml(artifact.detail)}</small>
      <b aria-hidden="true">↗</b>`;
  }
}

function canOpenFinalLocationEndState() {
  if (!state.manifest) return false;
  const location = getCurrentLocation();
  return Boolean(
    location &&
    state.locationIndex === state.manifest.locations.length - 1 &&
    state.sceneMode === "outer" &&
    location.deepDive,
  );
}

function renderForwardNavigation() {
  if (!state.manifest || !elements.nextLocation) return;
  const location = getCurrentLocation();
  const atFinalLocation =
    state.locationIndex === state.manifest.locations.length - 1;
  const opensEndState = canOpenFinalLocationEndState();
  elements.nextLocation.toggleAttribute("disabled", state.isTraversing);
  if (atFinalLocation && !opensEndState) {
    elements.nextLocation.setAttribute("aria-haspopup", "dialog");
  } else {
    elements.nextLocation.removeAttribute("aria-haspopup");
  }

  const label = elements.nextLocation.querySelector(
    ".traversal-controls__copy",
  );
  if (atFinalLocation) {
    const action = opensEndState ? location.portalAction : "Finish journey";
    if (label) label.textContent = opensEndState ? "Enter" : "Finish";
    elements.nextLocation.setAttribute("aria-label", action);
  } else {
    if (label) label.textContent = "Next stop";
    elements.nextLocation.setAttribute("aria-label", "Travel to next location");
  }
}

function renderTraversalNavigation() {
  elements.previousLocation?.toggleAttribute(
    "disabled",
    state.locationIndex === 0 || state.isTraversing,
  );
  renderForwardNavigation();
}

function advanceForward() {
  if (!state.manifest || state.isTraversing) return;
  if (state.locationIndex < state.manifest.locations.length - 1) {
    void travelTo(state.locationIndex + 1);
    return;
  }
  if (canOpenFinalLocationEndState()) void togglePortal();
  else openDialog(elements.journeyEnd);
}

function renderLocation({ announceChange = false, resetScroll = false } = {}) {
  const location = getCurrentLocation();
  if (!location || !state.manifest) return;

  state.visited.add(location.id);
  safeStorageSet(storageKeys.visited, JSON.stringify([...state.visited]));

  if (state.hasBegun && !state.isTraversing) {
    document.documentElement.dataset.experienceState = "exploring";
  }

  elements.experience.dataset.sceneMode = state.sceneMode;
  elements.experience.dataset.location = location.id;
  elements.chapterPanel.dataset.mode = state.sceneMode;

  if (elements.progressLabel) {
    elements.progressLabel.textContent = `${location.number} / ${String(
      state.manifest.locations.length,
    ).padStart(2, "0")}`;
  }
  if (elements.progressBar) {
    elements.progressBar.style.width = `${
      ((state.locationIndex + 1) / state.manifest.locations.length) * 100
    }%`;
  }
  if (elements.locationNumber)
    elements.locationNumber.textContent = location.number;
  if (elements.locationRegion)
    elements.locationRegion.textContent =
      getPilotSetting() === "chamber"
        ? "Stone Pass checkpoint"
        : location.region;
  if (!state.isTraversing) updateRoutePower();
  renderStop();
  const actions =
    location.id === "threshold-dunes" && state.sceneMode === "inner"
      ? location.deepDive.now
          .filter(({ path }) => path)
          .map(({ title, path }) => ({ label: title, path }))
      : location.actions;
  const [feature, ...secondaryActions] = actions;
  if (elements.sceneEvidence) {
    elements.sceneEvidence.hidden = !feature;
    if (feature) {
      elements.sceneEvidence.href = resolveSitePath(feature.path);
      elements.sceneEvidence.textContent = feature.label;
    }
  }
  const light = sceneGuide(location)?.light;
  elements.companion.toggleAttribute("data-scene-lit", Boolean(light));
  if (light) {
    const { brightness, contrast, saturation, hue, rim } = light;
    elements.companion.style.setProperty(
      "--guide-grade",
      `brightness(${brightness}) contrast(${contrast}) saturate(${saturation}) hue-rotate(${hue ?? 0}deg)`,
    );
    elements.companion.style.setProperty("--guide-scene-rim", rim);
  }
  if (elements.chapterActions) {
    elements.chapterActions.innerHTML = secondaryActions
      .map(
        (action) =>
          '<a href="' +
          escapeHtml(resolveSitePath(action.path)) +
          '">' +
          escapeHtml(action.label) +
          " ↗</a>",
      )
      .join("");
  }
  renderDeepDive();
  renderGuide();

  renderTraversalNavigation();

  elements.locationRailList
    ?.querySelectorAll("[data-location-index]")
    .forEach((button) => {
      if (Number(button.dataset.locationIndex) === state.locationIndex) {
        button.setAttribute("aria-current", "step");
      } else {
        button.removeAttribute("aria-current");
      }
    });

  elements.mapLocationList
    ?.querySelectorAll("[data-map-location-index]")
    .forEach((button) => {
      const locationIndex = Number(button.dataset.mapLocationIndex);
      const mapLocation = state.manifest?.locations[locationIndex];
      button.dataset.visited =
        mapLocation && state.visited.has(mapLocation.id) ? "true" : "false";
      if (locationIndex === state.locationIndex) {
        button.setAttribute("aria-current", "step");
      } else {
        button.removeAttribute("aria-current");
      }
    });

  const progress = qs("[data-atlas-progress]");
  if (progress)
    progress.textContent = state.hasBegun
      ? state.visited.size + " of 8 visited"
      : "Start anywhere";
  renderPilotWaypoints();
  if (resetScroll) resetChapterScroll();
  window.requestAnimationFrame(() => recalculateFraming());
  if (announceChange) announce(`${location.formalName}. ${location.title}`);
}

function transitionScene(nextSource, { immediate = false } = {}) {
  if (
    !elements.sceneCurrent ||
    !elements.scenePrevious ||
    !elements.sceneForegroundPrevious ||
    !elements.sceneForeground
  ) {
    return;
  }

  const currentBackground = elements.sceneCurrent.style.backgroundImage;
  if (immediate || !currentBackground) {
    const background = `url("${nextSource}")`;
    elements.sceneCurrent.style.backgroundImage = background;
    elements.sceneCurrent.dataset.source = nextSource;
    elements.sceneForeground.style.backgroundImage = background;
    elements.sceneForeground.dataset.source = nextSource;
    elements.sceneCurrent.style.opacity = "1";
    elements.scenePrevious.style.opacity = "0";
    elements.sceneForeground.style.opacity = "0.76";
    elements.sceneForegroundPrevious.style.opacity = "0";
    return;
  }

  elements.scenePrevious.style.backgroundImage = currentBackground;
  elements.scenePrevious.dataset.source =
    elements.sceneCurrent.dataset.source || nextSource;
  elements.sceneForegroundPrevious.style.backgroundImage =
    elements.sceneForeground.style.backgroundImage || currentBackground;
  elements.sceneForegroundPrevious.dataset.source =
    elements.sceneForeground.dataset.source ||
    elements.sceneCurrent.dataset.source ||
    nextSource;
  elements.scenePrevious.style.opacity = "1";
  elements.sceneForegroundPrevious.style.opacity = "0.76";
  elements.sceneCurrent.style.opacity = "0";
  elements.sceneForeground.style.opacity = "0";

  window.requestAnimationFrame(() => {
    const background = `url("${nextSource}")`;
    elements.sceneCurrent.style.backgroundImage = background;
    elements.sceneCurrent.dataset.source = nextSource;
    elements.sceneForeground.style.backgroundImage = background;
    elements.sceneForeground.dataset.source = nextSource;
    window.requestAnimationFrame(() => {
      elements.sceneCurrent.style.opacity = "1";
      elements.scenePrevious.style.opacity = "0";
      elements.sceneForeground.style.opacity = "0.76";
      elements.sceneForegroundPrevious.style.opacity = "0";
    });
  });
}

function stageSceneTransition(
  nextSource,
  setting,
  guideStage,
  destination,
  nextMode,
) {
  if (
    !elements.sceneCurrent ||
    !elements.scenePrevious ||
    !elements.sceneForegroundPrevious ||
    !elements.sceneForeground
  ) {
    return false;
  }

  const outgoingBackground = elements.sceneCurrent.style.backgroundImage;
  const outgoingSource = elements.sceneCurrent.dataset.source;
  const outgoingForeground =
    elements.sceneForeground.style.backgroundImage || outgoingBackground;
  const incomingBackground = `url("${nextSource}")`;
  elements.scenePrevious.style.backgroundPosition =
    elements.sceneCurrent.style.backgroundPosition;
  elements.sceneForegroundPrevious.style.backgroundPosition =
    elements.sceneForeground.style.backgroundPosition;
  setSceneFocus(setting, guideStage, destination, nextMode);

  elements.experience.classList.add("is-scene-staged");
  elements.scenePrevious.style.backgroundImage = outgoingBackground;
  if (outgoingSource) elements.scenePrevious.dataset.source = outgoingSource;
  elements.sceneForegroundPrevious.style.backgroundImage = outgoingForeground;
  if (outgoingSource) {
    elements.sceneForegroundPrevious.dataset.source = outgoingSource;
  }
  elements.scenePrevious.style.opacity = "1";
  elements.sceneForegroundPrevious.style.opacity = "0.76";

  elements.sceneCurrent.style.backgroundImage = incomingBackground;
  elements.sceneCurrent.dataset.source = nextSource;
  elements.sceneForeground.style.backgroundImage = incomingBackground;
  elements.sceneForeground.dataset.source = nextSource;
  elements.sceneCurrent.style.opacity = "0";
  elements.sceneForeground.style.opacity = "0";
  void elements.scenePrevious.offsetWidth;
  return true;
}

function revealStagedScene() {
  if (
    !elements.sceneCurrent ||
    !elements.scenePrevious ||
    !elements.sceneForegroundPrevious ||
    !elements.sceneForeground
  ) {
    return;
  }

  elements.sceneCurrent.style.opacity = "1";
  elements.sceneForeground.style.opacity = "0.76";
  elements.scenePrevious.style.opacity = "0";
  elements.sceneForegroundPrevious.style.opacity = "0";
}

function finishSceneTransition() {
  if (!elements.experience) return;
  revealStagedScene();
  elements.scenePrevious?.style.removeProperty("background-image");
  elements.sceneForegroundPrevious?.style.removeProperty("background-image");
  delete elements.scenePrevious?.dataset.source;
  delete elements.sceneForegroundPrevious?.dataset.source;
  elements.experience.classList.remove("is-scene-staged");
  delete elements.experience.dataset.transitionPhase;
  delete elements.experience.dataset.travelDirection;
}

function syncRelief() {
  const relief = sceneEffects?.relief;
  if (!relief) return;
  const location = getCurrentLocation();
  if (
    !location ||
    !state.hasBegun ||
    !state.motionEnabled ||
    state.isTraversing ||
    !state.lastFrame ||
    document.hidden ||
    state.inspection ||
    document.querySelector("dialog[open]") ||
    elements.experience.classList.contains("is-transition-preview")
  ) {
    relief.stop();
    return;
  }
  relief.sync(
    elements.sceneCurrent.dataset.source,
    sceneFocus(),
    state.lastFrame,
    Object.values(pins(location, state.sceneMode)).map((pin) => pin.point),
  );
}
function renderScene(options = {}) {
  const location = getCurrentLocation();
  if (!location) return;
  setSceneFocus(getPilotSetting(location), sceneGuide(location));
  transitionScene(chooseSceneSource(location[state.sceneMode]), options);
  syncRelief();
  renderPilotWaypoints();
}

function rectFromElement(element, expansion = 0) {
  if (!element || element.hidden) return null;
  const style = window.getComputedStyle(element);
  // Landing is calculated while destination labels are still visually hidden.
  // Their layout must reserve space now so the guide never jumps after touchdown.
  if (style.display === "none") return null;
  const rect = element.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  return {
    left: rect.left - expansion,
    top: rect.top - expansion,
    right: rect.right + expansion,
    bottom: rect.bottom + expansion,
    width: rect.width + expansion * 2,
    height: rect.height + expansion * 2,
  };
}

function intersectionArea(a, b) {
  const width = Math.max(
    0,
    Math.min(a.right, b.right) - Math.max(a.left, b.left),
  );
  const height = Math.max(
    0,
    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top),
  );
  return width * height;
}

function getCssPixelValue(propertyName, fallback) {
  const value = Number.parseFloat(
    window
      .getComputedStyle(document.documentElement)
      .getPropertyValue(propertyName),
  );
  return Number.isFinite(value) ? value : fallback;
}

// The art contains the walkable ground. The portrait layout has a separate
// reading area below it, so vertical coordinates use the painted scene.
// Feet in the uncropped painting. Narrow crops may move along a surface, never change it.
const guideFootings = {
  "threshold-dunes": {
    outer: { point: [0.67, 0.81], portrait: [0.7, 0.81] },
    inner: {
      point: [0.726, 0.824],
      portrait: [0.718, 0.824],
      // The near edge of the desk should meet the guide's belt.
      artHeight: 0.535,
      pinX: 0.75,
    },
  },
  "stone-pass": {
    outer: {
      point: [0.705, 0.759],
      portrait: [0.685, 0.762],
      height: 0.284,
      artHeight: 0.27,
      portraitArtHeight: 0.325,
      pinX: 0.77,
    },
    inner: {
      point: [0.449, 0.855],
      portrait: [0.479, 0.835],
      artHeight: 0.508,
      portraitArtHeight: 0.46,
      pinX: 0.26,
    },
  },
  "garden-origins": {
    outer: {
      point: [0.492, 0.722],
      portrait: [0.49, 0.733],
      pinX: 0.68,
      height: 0.145,
      support: "hover",
      surface: "water",
      sourceY: 0.842,
    },
    inner: {
      point: [0.735, 0.641],
      portrait: [0.731, 0.641],
      artHeight: 0.2445,
      portraitArtHeight: 0.328,
      pinX: 0.72,
    },
  },
  "archive-echoes": {
    outer: { point: [0.464, 0.869], portrait: [0.449, 0.845] },
    inner: { point: [0.475, 0.848], portrait: [0.482, 0.83] },
  },
  "forge-resolve": {
    outer: {
      point: [0.669, 0.89],
      portrait: [0.674, 0.878],
      height: 0.172,
    },
    inner: {
      point: [0.535, 0.725],
      portrait: [0.555, 0.735],
      surface: "heat",
      sourceY: 0.88,
      support: "hover",
    },
  },
  "bazaar-skill": {
    outer: {
      point: [0.69, 0.766],
      portrait: [0.615, 0.805],
      artHeight: 0.331,
      portraitArtHeight: 0.4,
      pinX: 0.31,
    },
    inner: {
      point: [0.543, 0.835],
      portrait: [0.59, 0.815],
      artHeight: 0.459,
      portraitArtHeight: 0.438,
      pinX: 0.71,
    },
  },
  "observatory-horizons": {
    outer: {
      point: [0.745, 0.625],
      portrait: [0.685, 0.645],
      support: "flight",
      surface: "cloud",
      sourceY: 0.82,
    },
    inner: {
      point: [0.542, 0.856],
      portrait: [0.711, 0.694],
      wide: [0.711, 0.694],
      artHeight: 0.248,
      portraitArtHeight: 0.343,
      pinX: 0.316,
    },
  },
  "oasis-audience": {
    outer: {
      point: [0.74, 0.565],
      portrait: [0.715, 0.565],
      support: "hover",
      surface: "water",
      sourceY: 0.636,
    },
    inner: {
      point: [0.521, 0.852],
      portrait: [0.56, 0.834],
      artHeight: 0.56,
      portraitArtHeight: 0.5,
      pinX: 0.776,
    },
  },
};

function guideTerrain(location = getCurrentLocation(), mode = state.sceneMode) {
  const footing = guideFootings[location?.id]?.[mode];
  const portrait = window.matchMedia(
    "(max-aspect-ratio: 1/1), (max-width:580px) and (min-height:550px)",
  ).matches;
  // Wide crops hide the blue floor below the armillary. Use its raised rim.
  const wide = window.innerWidth / window.innerHeight > 1.8;
  return {
    point: (portrait && footing?.portrait) ||
      (wide && footing?.wide) ||
      footing?.point || [0.65, 0.84],
    height: footing?.height,
    artHeight: (portrait && footing?.portraitArtHeight) || footing?.artHeight,
    support: footing?.support ?? "ground",
    surface: footing?.surface ?? "sand",
    sourceY: footing?.sourceY,
  };
}

// Size from the painted room, including the cover crop.
function paintedGuideHeight(artHeight, width, height) {
  return Math.min(
    artHeight * Math.max(height, (width * 9) / 16) * 1.045,
    height * 0.6,
    width * 0.75,
  );
}
function calculateFraming() {
  const {
    point,
    support,
    height: sceneHeight,
    artHeight,
    surface,
    sourceY,
  } = guideTerrain();
  const grounded = support === "ground";
  const viewport = { width: window.innerWidth, height: window.innerHeight };
  const width = viewport.width;
  const h = elements.sceneCurrent.clientHeight || viewport.height;
  const [u, v] = getCurrentLocation()
    ? projectPilotPoint(point)
    : [width * point[0], h * point[1]];
  const preferredX = width * 0.5 + (u - width * 0.5) * 1.045;
  const preferredY = h * 0.5 + (v - h * 0.5) * 1.045;
  const portrait = h < viewport.height * 0.9;
  const compact = portrait || width <= 820;
  const margin = Math.max(
    14,
    getCssPixelValue("--safe-left", 14),
    getCssPixelValue("--safe-right", 14),
  );
  const read = rectFromElement(elements.chapterPanel, 12);
  const bar = qs(".compass-footer").getBoundingClientRect();
  const floor = Math.min(
    h * 0.929,
    bar.top - Math.max(9, viewport.height * 0.017),
    portrait && read ? read.top - 4 : h,
  );
  const header = qs(".horizon-header").getBoundingClientRect().bottom + 7;
  // A measured landing can sit above the usual foreground, e.g. the court mosaic.
  const ceiling =
    sceneHeight || artHeight
      ? header
      : Math.max(header, h * (portrait ? 0.53 : 0.647));
  const desired = artHeight
    ? paintedGuideHeight(artHeight, width, h)
    : viewport.height *
      (sceneHeight ??
        (portrait ? 0.205 : width / viewport.height > 2 ? 0.175 : 0.19));
  const shelf = grounded ? Math.min(floor, preferredY) : floor;
  const motionMargin = grounded ? 0 : 0.1;
  const idealHeight = Math.min(
    desired,
    Math.max(h * 0.14, shelf - ceiling),
    Math.max(1, (floor - header) / (1 + 2 * motionMargin)),
    portrait && !artHeight ? width * (sceneHeight ? 0.47 : 0.39) : width,
  );
  const objects = [
    ...elements.pilotWaypoints.querySelectorAll(
      "[data-pilot-action]:not([hidden])",
    ),
  ];
  const mapBox = elements.pilotWaypoints.getBoundingClientRect();
  const landmarkRect = (node, gap) => {
    const box = rectFromElement(node, gap);
    if (!box) return null;
    // Pins and the guide share a parallax shift. Compare in the painting's
    // coordinates so moving the pointer cannot send the guide across the road.
    const dx = mapBox.left + (mapBox.width - width) / 2;
    const dy = mapBox.top + (mapBox.height - h) / 2;
    return {
      ...box,
      left: box.left - dx,
      right: box.right - dx,
      top: box.top - dy,
      bottom: box.bottom - dy,
    };
  };
  const obstacles = [
    read,
    ...objects.flatMap((b) => [
      landmarkRect(b, 10),
      landmarkRect(b.querySelector("[data-pilot-label]"), 9),
    ]),
  ].filter(Boolean);
  const inset = portrait ? 0.18 : 0.12;
  const home = clamp(preferredX, width * inset, width * (1 - inset));
  let best;
  for (const scale of [1, 0.93, 0.84, 0.74, 0.64]) {
    const height = idealHeight * scale,
      w = (height * 2) / 3;
    // Reserve room below airborne feet for their support and idle movement.
    const pad = height * motionMargin;
    const maxFoot = floor - pad;
    const minFoot = Math.min(
      maxFoot,
      (grounded ? ceiling : header + pad) + height,
    );
    const bottom = clamp(preferredY, minFoot, maxFoot);
    // Nearest free pockets abut the actual hit targets, including their captions.
    const candidates = [
      home,
      ...obstacles.flatMap((r) => [r.left - w / 2 - 1, r.right + w / 2 + 1]),
    ];
    for (const x of candidates) {
      const center = clamp(x, margin + w * 0.65, width - margin - w * 0.65);
      const frame = {
        left: center - w / 2,
        right: center + w / 2,
        top: bottom - height,
        bottom,
        width: w,
        height,
      };
      const bounds = { ...frame, top: frame.top - pad, bottom: bottom + pad };
      const overlap = obstacles.reduce(
        (n, r) => n + intersectionArea(bounds, r),
        0,
      );
      const score =
        overlap * 50 + Math.abs(center - home) + width * (1 - scale);
      if (!best || score < best.score)
        best = {
          ...frame,
          viewport,
          compact,
          water:
            surface === "water"
              ? Math.max(
                  12,
                  preferredY -
                    bottom +
                    (sourceY - point[1]) *
                      Math.max(h, (width * 9) / 16) *
                      1.045,
                )
              : 0,
          overlap,
          score,
          ratio: height / viewport.height,
          fullyVisible: frame.top >= 0 && bottom <= viewport.height,
          support,
          grounded,
        };
    }
    if (!best.overlap && best.score <= width * (1 - scale + 0.06)) break;
  }
  return best;
}
function recalculateFraming({ immediate = false } = {}) {
  if (!elements.companion || elements.explorer?.hidden) return null;
  if (state.isTraversing && state.lastFrame) return state.lastFrame;
  if (immediate) {
    window.clearTimeout(state.reframeTimer);
    elements.experience?.classList.add("is-reframing");
    void elements.companion.offsetHeight;
  }

  const frame = calculateFraming();
  state.lastFrame = frame;
  syncRelief();
  elements.companion.dataset.support = frame.support;
  if (elements.companion.toggleAttribute("data-water", !!frame.water))
    elements.companion.style.setProperty("--water-depth", frame.water + "px");
  const marker = elements.pilotWaypoints
    .querySelector('[data-primary="true"]:not([hidden]) [data-pilot-pin]')
    ?.getBoundingClientRect();
  const canReflect = !["Hana", "Mateo", "Sol"].includes(
    getCurrentGuide()?.name,
  );
  elements.companion.toggleAttribute(
    "data-face-left",
    Boolean(
      canReflect &&
      marker?.width &&
      marker.left + marker.width / 2 < frame.left + frame.width / 2,
    ),
  );
  elements.companion.toggleAttribute("data-grounded", Boolean(frame.grounded));

  document.documentElement.style.setProperty(
    "--avatar-height",
    `${frame.height.toFixed(2)}px`,
  );
  document.documentElement.style.setProperty(
    "--avatar-left",
    `${frame.left.toFixed(2)}px`,
  );
  document.documentElement.style.setProperty(
    "--avatar-top",
    `${frame.top.toFixed(2)}px`,
  );
  elements.companion.dataset.frameRatio = frame.ratio.toFixed(4);
  elements.companion.dataset.frameStatus =
    frame.fullyVisible && frame.overlap < 25 ? "safe" : "clamped";

  if (immediate) {
    state.reframeTimer = window.setTimeout(() => {
      elements.experience?.classList.remove("is-reframing");
    }, 80);
  }

  placeToast();
  return frame;
}

function activatePower(
  power,
  { duration = power?.durationMs ?? 2_200, handoffAt, direction = 1 } = {},
) {
  if (!power) return;
  const transitionHandoff = clamp(
    handoffAt ?? power.handoffAt ?? 0.52,
    0.4,
    0.62,
  );
  elements.experience.dataset.activePower = state.selectedPowerId;
  elements.experience.dataset.travelDirection =
    direction < 0 ? "backward" : "forward";
  document.documentElement.style.setProperty(
    "--ability-duration",
    `${Math.round(duration)}ms`,
  );
  document.documentElement.style.setProperty(
    "--ability-departure-duration",
    `${Math.round(duration * transitionHandoff)}ms`,
  );
  document.documentElement.style.setProperty(
    "--ability-arrival-duration",
    `${Math.round(duration * (1 - transitionHandoff))}ms`,
  );
  document.documentElement.style.setProperty(
    "--travel-direction",
    direction < 0 ? "-1" : "1",
  );
  document.documentElement.style.setProperty(
    "--travel-outgoing-x",
    direction < 0 ? "5.5vw" : "-5.5vw",
  );
  document.documentElement.style.setProperty(
    "--travel-incoming-x",
    direction < 0 ? "-5vw" : "5vw",
  );
}

async function startSceneTransitionEffect({
  fromSource,
  toSource,
  duration,
  direction,
  sunAnchor,
}) {
  if (
    !state.motionEnabled ||
    !sceneEffects?.available ||
    !fromSource ||
    !toSource
  ) {
    elements.experience?.classList.remove("has-scene-effects");
    if (elements.experience) {
      elements.experience.dataset.effectRenderer = "css-fallback";
    }
    return false;
  }

  try {
    await sceneEffects.start({
      fromSource,
      toSource,
      powerId: state.selectedPowerId,
      duration,
      direction,
      sunAnchor,
    });
    elements.experience?.classList.add("has-scene-effects");
    if (elements.experience) {
      elements.experience.dataset.effectRenderer = "webgl";
    }
    return true;
  } catch {
    sceneEffects.stop();
    elements.experience?.classList.remove("has-scene-effects");
    if (elements.experience) {
      elements.experience.dataset.effectRenderer = "css-fallback";
    }
    return false;
  }
}

function stopSceneTransitionEffect() {
  sceneEffects?.stop();
  elements.experience?.classList.remove("has-scene-effects");
  if (elements.experience) {
    delete elements.experience.dataset.effectRenderer;
  }
}

const pilotPowers = {
  "dune-surfing": { name: "dune", move: 1, duration: 3000 },
  "sand-teleportation": { name: "sand", move: 2, duration: 3200 },
  "solar-propulsion": { name: "solar", move: 0, duration: 3100 },
  "reality-bending": { name: "fold", move: 3, duration: 3850 },
};

async function prepareInk(powerId) {
  const actor = getCurrentGuide().ink;
  const spec = pilotPowers[powerId];
  const canvas = elements.inkStage;
  if (!spec || !actor || !canvas || !canvas.getContext("2d")) return null;
  const [sheet, outgoing] = await Promise.all([
    loadImage(resolveAsset(actor.sheet)),
    loadImage(elements.sceneCurrent.dataset.source),
  ]);
  if (!sheet.loaded || !outgoing.loaded) return null;
  return {
    ...spec,
    guide: actor.sheet.split("/").pop().split(".")[0],
    frames: actor.frames,
    sheet: sheet.image,
    outgoing: outgoing.image,
  };
}

// Project from exactly the crop used by the stage and the clickable doorway.
function painting(image, location, mode, frame) {
  const { clientWidth: w, clientHeight: h } = elements.sceneCurrent;
  const ratio = 900 / h,
    W = w * ratio,
    z = Math.max(W / 1600, 1) * 1.045;
  const [u, v] = sceneFocus(
    getPilotSetting(location, mode),
    sceneGuide(location, mode),
    location,
    mode,
  );
  const X = ((1600 * z - W * 1.045) * u) / 100 + W * 0.0225;
  const Y = ((900 * z - 900 * 1.045) * v) / 100 + 900 * 0.0225;
  const terrain = guideTerrain(location, mode);
  const landmarks = pins(location, mode);
  const main =
    mode === "outer"
      ? Object.values(landmarks)[0]
      : landmarks[stops[Number(location.number) - 1][4]];
  const [px, py] = main.point;
  return {
    image,
    z,
    X,
    Y,
    support: terrain.support,
    surface: terrain.surface,
    place: location.id,
    room: mode === "inner",
    sourceY:
      terrain.sourceY == null
        ? null
        : clamp(terrain.sourceY * 900 * z - Y, 0, 878),
    tx: px * 1600 * z - X,
    ty: py * 900 * z - Y,
    x: frame
      ? (frame.left + frame.width / 2) * ratio
      : clamp(terrain.point[0] * 1600 * z - X, W * 0.16, W * 0.84),
    y: frame
      ? frame.bottom * ratio
      : clamp(terrain.point[1] * 900 * z - Y, 410, 820),
    height:
      (frame?.height ??
        (terrain.artHeight
          ? paintedGuideHeight(terrain.artHeight, w, h)
          : state.lastFrame.height)) *
      ratio *
      0.9,
  };
}

function playInkCrossing({
  spec,
  direction,
  duration,
  handoffAt,
  handoff,
  nextLocation,
  nextMode,
  incoming,
}) {
  const { experience, sceneCurrent, inkStage: canvas, pilotSkip } = elements;
  const context = canvas.getContext("2d");
  const density = Math.min(
    window.devicePixelRatio || 1,
    2,
    1920 / sceneCurrent.clientWidth,
    1280 / sceneCurrent.clientHeight,
  );
  canvas.width = Math.round(sceneCurrent.clientWidth * density);
  canvas.height = Math.round(sceneCurrent.clientHeight * density);
  const scene = {
    direction,
    name: spec.guide,
    sheet: spec.sheet,
    frames: spec.frames,
    move: spec.move,
    from: painting(
      spec.outgoing,
      getCurrentLocation(),
      state.sceneMode,
      state.lastFrame,
    ),
    to: painting(incoming, nextLocation, nextMode, null),
  };
  const start = performance.now();
  let request,
    committed = false,
    finished = false;
  function commit() {
    if (committed) return;
    committed = true;
    revealStagedScene();
    handoff();
    // Only the destination knows the final sizes of the panel and pin labels.
    // New labels can nudge a landing mark. Preserve the chosen route across the cut.
    scene.to = {
      ...painting(incoming, nextLocation, nextMode, calculateFraming()),
      entryX: scene.to.x,
    };
  }
  experience.dataset.pilotCrossing = spec.name;
  experience.dataset.effectRenderer = "ink";
  canvas.dataset.guide = spec.guide;
  canvas.hidden = pilotSkip.hidden = false;
  return new Promise((resolve) => {
    function finish() {
      if (finished) return;
      finished = true;
      window.cancelAnimationFrame(request);
      commit();
      canvas.hidden = pilotSkip.hidden = true;
      delete experience.dataset.pilotCrossing;
      state.crossing = null;
      // Do not retain a screen-sized drawing buffer between crossings.
      canvas.width = canvas.height = 1;
      resolve();
    }
    function frame(now) {
      const t = clamp((now - start) / duration, 0, 1);
      if (t >= 1) {
        finish();
        return;
      }
      if (t >= handoffAt) commit();
      try {
        paintCrossing(context, scene, t);
      } catch (error) {
        console.error("Could not draw the crossing", error);
        finish();
        return;
      }
      request = window.requestAnimationFrame(frame);
    }
    state.crossing = { skip: finish };
    frame(start);
  });
}

async function moveToScene(
  nextIndex,
  nextMode,
  { focusChapter = false, announceChange = true } = {},
) {
  if (
    !state.manifest ||
    !state.hasBegun ||
    state.isTraversing ||
    (nextIndex === state.locationIndex && nextMode === state.sceneMode)
  )
    return;
  const nextLocation = state.manifest.locations[nextIndex];
  const power = getCurrentPower();
  if (!nextLocation || !power) return;
  const duration = state.motionEnabled ? power.durationMs : 40;
  const handoffAt = clamp(power.handoffAt ?? 0.52, 0.4, 0.62);
  const direction =
    nextIndex === state.locationIndex
      ? nextMode === "inner"
        ? 1
        : -1
      : Math.sign(nextIndex - state.locationIndex);
  const toSetting = getPilotSetting(nextLocation, nextMode);
  const nextGuideStage = sceneGuide(nextLocation, nextMode);
  clearTransitionPreview();
  state.inspection?.cancel();
  window.clearTimeout(state.toastTimer);
  elements.toast?.classList.remove("is-visible");
  setLookBack(false);
  setSceneView(false);
  setPresenting(false, 0, { updateGuidePose: false });
  state.isTraversing = true;
  sceneEffects?.relief?.stop();
  document.documentElement.dataset.experienceState =
    nextIndex === state.locationIndex ? "transitioning" : "traversing";
  setInteractionLock(true);
  recalculateFraming();

  const nextSource = chooseSceneSource(nextLocation[nextMode]);
  const shouldStage = Boolean(
    state.motionEnabled &&
    pilotPowers[state.selectedPowerId] &&
    elements.inkStage &&
    elements.pilotSkip,
  );
  const [loaded, authored] = await Promise.all([
    loadImage(nextSource),
    shouldStage ? prepareInk(state.selectedPowerId) : null,
  ]);
  const handoff = () => {
    state.locationIndex = nextIndex;
    state.sceneMode = nextMode;
    state.activeInsideTab = "now";
    elements.experience.dataset.transitionPhase = "arrival";
    if (!state.pendingHash) writeJourneyHash();
    renderLocation({ resetScroll: true });
  };

  if (!loaded.loaded) {
    state.isTraversing = false;
    setInteractionLock(false);
    renderLocation();
    setPresenting(true, 600);
    showToast("That crossing did not load. Try the route again.");
    if (state.pendingHash) {
      state.pendingHash = false;
      restoreJourneyHash();
    }
    return;
  }

  if (state.motionEnabled) {
    if (!authored) await setGuidePose("travel");
    announce(`${power.name}. Continuing to ${nextLocation.formalName}.`);
    const outgoingSource = elements.sceneCurrent.dataset.source;
    if (!authored) {
      await startSceneTransitionEffect({
        fromSource: outgoingSource,
        toSource: nextSource,
        duration,
        direction,
        sunAnchor: getSolarAnchor(nextLocation, nextMode),
      });
    }
    stageSceneTransition(
      nextSource,
      toSetting,
      nextGuideStage,
      nextLocation,
      nextMode,
    );
    activatePower(power, {
      duration: authored?.duration ?? duration,
      handoffAt,
      direction,
    });
    elements.experience.dataset.transitionPhase = "departure";
    qs("[data-cross-name]").textContent =
      getCurrentGuide().name + " · " + power.name;
    qs("[data-cross-destination]").textContent =
      stops[nextIndex][nextMode === "inner" ? 1 : 0];
    elements.experience.classList.add("is-traversing", power.className);
    if (authored) {
      await playInkCrossing({
        spec: authored,
        duration: authored.duration,
        direction,
        handoffAt,
        handoff,
        nextLocation,
        nextMode,
        incoming: loaded.image,
      });
    } else {
      await wait(duration * handoffAt);
      revealStagedScene();
      handoff();
      await wait(duration * (1 - handoffAt));
    }
    elements.experience.classList.remove("is-traversing", power.className);
    stopSceneTransitionEffect();
    finishSceneTransition();
  } else {
    setSceneFocus(toSetting, nextGuideStage, nextLocation, nextMode);
    transitionScene(nextSource, { immediate: true });
    handoff();
  }

  state.isTraversing = false;
  setInteractionLock(false);
  document.documentElement.dataset.experienceState = "exploring";
  if (state.pendingHash) {
    state.pendingHash = false;
    restoreJourneyHash();
  }
  renderLocation({ announceChange, resetScroll: true });
  setPresenting(true, state.sceneMode === "inner" ? 2400 : 1250);
  recalculateFraming({ immediate: true });
  if (focusChapter) elements.locationName?.focus({ preventScroll: true });
  preloadAdjacentScenes();
  warmSceneTransition();
}

function travelTo(nextIndex, options) {
  if (!state.manifest) return;
  const index = clamp(nextIndex, 0, state.manifest.locations.length - 1);
  if (index === state.locationIndex) return;
  return moveToScene(index, "outer", options);
}

async function togglePortal() {
  if (!state.hasBegun || state.isTraversing) return;
  const opening = state.sceneMode === "outer";
  await moveToScene(state.locationIndex, opening ? "inner" : "outer", {
    focusChapter: true,
  });
}

function selectGuide(guideId) {
  companion.reset();
  if (!state.manifest) return;
  const guide = state.manifest.guides.find(
    (candidate) => candidate.id === guideId,
  );
  if (!guide) return;
  setLookBack(false);
  state.selectedGuideId = guide.id;
  state.guidePose = "idle";
  safeStorageSet(storageKeys.guide, guide.id);
  renderGuide();
  renderAbilities();
  preloadGuidePoses(guide);
  closeDialog(elements.guideDialog);
  setPresenting(true, 900, { updateGuidePose: false });
  recalculateFraming();
  showToast(`${guide.name}, ${guide.specialty}, is your guide.`);
  announce(`${guide.name} selected as your Anzania guide.`);
}

function selectPower(powerId, { announceSelection = true } = {}) {
  if (
    (powerId !== null && !state.manifest?.powers[powerId]) ||
    state.isTraversing
  )
    return;
  state.lockedPowerId = powerId;
  state.selectedPowerId = powerId ?? routePowers[state.locationIndex];
  safeStorageSet(storageKeys.power, powerId ?? "auto");
  renderAbilities();
  const power = getCurrentPower();
  activatePower(power);
  if (announceSelection) {
    const copy = powerId
      ? power.name +
        " selected. " +
        getCurrentGuide().name +
        " will use it on every crossing."
      : getCurrentGuide().name + " will choose a power for each location.";
    showToast(copy);
    announce(copy);
  }
  warmSceneTransition();
}
function selectInsideTab(tabId, { focus = false } = {}) {
  const location = getCurrentLocation();
  if (!location) return;
  const available = tabDefinitions(location).map((tab) => tab.id);
  if (!available.includes(tabId)) return;
  state.activeInsideTab = tabId;
  renderDeepDive();
  if (focus) {
    const { chapterTabs, chapterBody, chapterTabPanel } = elements;
    chapterTabs
      ?.querySelector(`[data-inside-tab="${CSS.escape(tabId)}"]`)
      ?.focus({ preventScroll: true });
    if (chapterBody && chapterTabs && chapterTabPanel) {
      const bodyBounds = chapterBody.getBoundingClientRect();
      const sectionTop = chapterTabs.getBoundingClientRect().top;
      if (chapterTabPanel.getBoundingClientRect().bottom > bodyBounds.bottom) {
        chapterBody.scrollTop += Math.max(0, sectionTop - bodyBounds.top - 8);
      }
    }
  }
  window.requestAnimationFrame(() => recalculateFraming());
}

function openDialog(dialog) {
  companion.reset();
  if (!dialog) return;
  setSceneView(false);
  resetIdleTimer();
  sceneEffects?.relief?.stop();
  if (typeof dialog.showModal === "function") {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

function closeDialog(dialog) {
  if (!dialog) return;
  if (typeof dialog.close === "function" && dialog.open) {
    dialog.close();
  } else {
    dialog.removeAttribute("open");
  }
  resetIdleTimer();
  window.requestAnimationFrame(() => recalculateFraming());
}

function closeOpenDialog() {
  const openDialogElement =
    qs("[data-exit-dialog][open]") ||
    Array.from(document.querySelectorAll("dialog[open]")).at(-1);
  if (!openDialogElement) return false;
  closeDialog(openDialogElement);
  return true;
}

async function previewTransition({
  powerId = state.selectedPowerId,
  fromIndex = 0,
  toIndex = 1,
  progress = 0.5,
  sceneMode = "outer",
} = {}) {
  const fromLocation = state.manifest?.locations[fromIndex];
  const toLocation = state.manifest?.locations[toIndex];
  const power = state.manifest?.powers[powerId];
  if (!sceneEffects?.available || !fromLocation || !toLocation || !power) {
    return { available: false };
  }

  const fromSource = chooseSceneSource(fromLocation[sceneMode]);
  const toSource = chooseSceneSource(toLocation[sceneMode]);
  await Promise.all([loadImage(fromSource), loadImage(toSource)]);
  const frame = await sceneEffects.preview({
    fromSource,
    toSource,
    powerId,
    duration: power.durationMs,
    direction: toIndex < fromIndex ? -1 : 1,
    progress,
    sunAnchor: getSolarAnchor(toLocation, sceneMode),
  });
  elements.experience?.classList.add(
    "has-scene-effects",
    "is-transition-preview",
  );
  if (elements.experience) {
    elements.experience.dataset.effectRenderer = "webgl-preview";
    elements.experience.dataset.previewPower = powerId;
  }
  return {
    available: true,
    powerId,
    fromId: fromLocation.id,
    toId: toLocation.id,
    progress,
    sceneMode,
    ...frame,
  };
}

function clearTransitionPreview() {
  sceneEffects?.stop();
  elements.experience?.classList.remove(
    "has-scene-effects",
    "is-transition-preview",
  );
  if (elements.experience) {
    delete elements.experience.dataset.effectRenderer;
    delete elements.experience.dataset.previewPower;
  }
  syncRelief();
}

function setLookBack(active) {
  if (!state.hasBegun || state.isTraversing) return;
  const nextState = Boolean(active);
  if (state.isLookingBack === nextState) return;
  if (nextState) companion.reset();
  state.isLookingBack = nextState;
  elements.experience.classList.toggle("is-looking-back", nextState);
  elements.lookBackButton?.setAttribute("aria-pressed", String(nextState));
  if (nextState) {
    void setGuidePose("lookback");
    resetIdleTimer();
    announce("Looking back across the current approach.");
  } else {
    void setGuidePose(getSettledGuidePose());
  }
}

function setSceneView(active) {
  const nextState = Boolean(active);
  if (
    nextState &&
    (!state.hasBegun ||
      state.isTraversing ||
      document.querySelector("dialog[open]"))
  ) {
    return;
  }
  if (state.isViewingScene === nextState) return;

  if (nextState) companion.reset();
  state.isViewingScene = nextState;
  elements.experience?.classList.toggle("is-viewing-scene", nextState);
  elements.chapterPanel.inert = nextState;
  elements.viewSceneButton?.setAttribute("aria-pressed", String(nextState));
  elements.viewSceneButton?.setAttribute(
    "aria-label",
    nextState
      ? "Release to return to the portfolio story"
      : "Press and hold to view the current scene",
  );
  if (elements.viewSceneLabel) {
    elements.viewSceneLabel.textContent = nextState ? "Release" : "View scene";
  }
  elements.viewSceneStatus?.setAttribute("aria-hidden", String(!nextState));
  renderPilotWaypoints();

  if (nextState) {
    setLookBack(false);
    resetIdleTimer();
    announce("Viewing the current scene. Release to return to the story.");
  }
}

function applyMotionPreference(enabled, { persist = true } = {}) {
  companion.reset();
  state.motionEnabled = Boolean(enabled);
  if (!state.motionEnabled) state.crossing?.skip();
  elements.experience.dataset.motion = state.motionEnabled ? "on" : "off";
  if (elements.motionToggle)
    elements.motionToggle.checked = state.motionEnabled;
  if (!state.motionEnabled) resetParallax();
  syncRelief();
  if (persist) {
    safeStorageSet(storageKeys.motion, state.motionEnabled ? "on" : "off");
  }
}

function handlePointer(event) {
  if (!state.motionEnabled || !state.hasBegun || state.isTraversing) return;
  if (state.parallaxFrame) return;
  const pointerX = event.clientX;
  const pointerY = event.clientY;
  state.parallaxFrame = window.requestAnimationFrame(() => {
    state.parallaxFrame = 0;
    const x = (pointerX / window.innerWidth - 0.5) * 2;
    const y = (pointerY / window.innerHeight - 0.5) * 2;
    sceneEffects?.relief?.pan(x, y);
    document.documentElement.style.setProperty(
      "--pointer-x",
      `${((x + 1) * 50).toFixed(2)}%`,
    );
    document.documentElement.style.setProperty(
      "--pointer-y",
      `${((y + 1) * 50).toFixed(2)}%`,
    );
    document.documentElement.style.setProperty("--pointer-nx", x.toFixed(3));
    document.documentElement.style.setProperty("--pointer-ny", y.toFixed(3));
    document.documentElement.style.setProperty(
      "--parallax-x",
      `${(-x * 10).toFixed(2)}px`,
    );
    document.documentElement.style.setProperty(
      "--parallax-y",
      `${(-y * 6).toFixed(2)}px`,
    );
    document.documentElement.style.setProperty(
      "--foreground-x",
      `${(-x * 18).toFixed(2)}px`,
    );
    document.documentElement.style.setProperty(
      "--foreground-y",
      `${(-y * 11).toFixed(2)}px`,
    );
  });
}

function resetParallax() {
  sceneEffects?.relief?.pan();
  document.documentElement.style.setProperty("--pointer-x", "50%");
  document.documentElement.style.setProperty("--pointer-y", "50%");
  document.documentElement.style.setProperty("--pointer-nx", "0");
  document.documentElement.style.setProperty("--pointer-ny", "0");
  document.documentElement.style.setProperty("--parallax-x", "0px");
  document.documentElement.style.setProperty("--parallax-y", "0px");
  document.documentElement.style.setProperty("--foreground-x", "0px");
  document.documentElement.style.setProperty("--foreground-y", "0px");
}

function activateIdleLean() {
  if (
    !state.hasBegun ||
    state.isTraversing ||
    document.querySelector("dialog[open]")
  ) {
    return;
  }
  const frame = state.lastFrame ?? recalculateFraming();
  if (!frame) return;
  const leanLeft = frame.left + frame.width / 2 < window.innerWidth / 2;
  document.documentElement.style.setProperty(
    "--idle-lean-angle",
    leanLeft ? "-2.6deg" : "2.6deg",
  );
  document.documentElement.style.setProperty(
    "--idle-lean-shift",
    leanLeft ? "-2%" : "2%",
  );
  elements.experience.classList.add("is-idle-leaning");
  if (
    state.motionEnabled &&
    !state.isViewingScene &&
    !state.isLookingBack &&
    elements.companion.dataset.atEase &&
    !elements.companion.dataset.charge &&
    !elements.companion.contains(document.activeElement)
  )
    setPresenting(true, 1850);
  if (state.motionEnabled)
    state.idleTimer = window.setTimeout(activateIdleLean, 20_000);
}

function resetIdleTimer() {
  window.clearTimeout(state.idleTimer);
  elements.experience?.classList.remove("is-idle-leaning");
  if (state.hasBegun) {
    state.idleTimer = window.setTimeout(activateIdleLean, 20_000);
  }
}

function preloadAdjacentScenes() {
  if (!state.manifest) return;
  const candidates = [
    state.locationIndex,
    state.locationIndex + 1,
    state.locationIndex - 1,
  ]
    .filter((index) => index >= 0 && index < state.manifest.locations.length)
    .flatMap((index) => {
      const location = state.manifest.locations[index];
      return [
        chooseSceneSource(location.outer),
        chooseSceneSource(location.inner),
      ];
    });
  for (const src of [...new Set(candidates)]) void loadImage(src);
}

function warmSceneTransition() {
  if (!state.motionEnabled || !state.manifest || !sceneEffects?.available) {
    return;
  }
  const currentLocation = getCurrentLocation();
  if (!currentLocation) return;
  const finalIndex = state.manifest.locations.length - 1;
  const nextLocation =
    state.locationIndex < finalIndex
      ? state.manifest.locations[state.locationIndex + 1]
      : currentLocation;
  const nextMode =
    state.locationIndex < finalIndex
      ? "outer"
      : state.sceneMode === "outer"
        ? "inner"
        : "outer";
  void sceneEffects
    .preloadTransition({
      fromSource: chooseSceneSource(currentLocation[state.sceneMode]),
      toSource: chooseSceneSource(nextLocation[nextMode]),
      powerId: state.selectedPowerId,
    })
    .catch(() => undefined);
}

function beginJourney() {
  state.hasBegun = true;
  qs("[data-world-header]").hidden = false;
  elements.arrivalGate.hidden = true;
  elements.explorer.hidden = false;
  document.documentElement.dataset.experienceState = "exploring";
  renderLocation({ announceChange: true, resetScroll: true });
  const directDemo = window.location.hash === "#request-demo";
  if (!directDemo) writeJourneyHash({ replace: true });
  renderGuide();
  renderAbilities();
  setPresenting(true, 1_100);
  // Place the guide before the gate gives way, including on a direct link into a room.
  recalculateFraming({ immediate: true });
  window.requestAnimationFrame(() => {
    recalculateFraming({ immediate: true });
    const first =
      getPilotSetting() === "chamber"
        ? elements.pilotWaypoints?.querySelector(
            '[data-pilot-action="workbench"]',
          )
        : elements.locationName;
    if (directDemo) {
      void openSceneArtifact("workbench", first, { immediate: true });
    } else {
      first?.focus({ preventScroll: true });
    }
  });
  resetIdleTimer();
}

function parseInitialLocation() {
  const hash = window.location.hash.replace(/^#/, "");
  const [id, view] =
    hash === "context-chamber" || hash === "request-demo"
      ? ["stone-pass", "inside"]
      : hash.split("/");
  const index =
    state.manifest?.locations.findIndex((location) => location.id === id) ?? -1;
  return {
    index: Math.max(0, index),
    mode: index >= 0 && view === "inside" ? "inner" : "outer",
  };
}

function writeJourneyHash({ replace = false } = {}) {
  const id = getCurrentLocation()?.id;
  if (!id) return;
  const locationHash =
    state.sceneMode === "outer"
      ? id
      : id === "stone-pass"
        ? "context-chamber"
        : `${id}/inside`;
  if (window.location.hash === `#${locationHash}`) return;
  const method = replace ? "replaceState" : "pushState";
  window.history[method](null, "", `#${locationHash}`);
}

function restoreJourneyHash() {
  companion.reset();
  if (!state.manifest) return;
  if (state.isTraversing) {
    state.pendingHash = true;
    state.crossing?.skip();
    return;
  }
  const { index, mode } = parseInitialLocation();
  const directDemo = window.location.hash === "#request-demo";
  if (index === state.locationIndex && mode === state.sceneMode) {
    if (!directDemo || elements.chamberDialog.open) return;
  }
  closeOpenDialog();
  setLookBack(false);
  setSceneView(false);
  state.locationIndex = index;
  state.sceneMode = mode;
  state.activeInsideTab = "now";
  renderScene({ immediate: true });
  if (directDemo) {
    beginJourney();
    return;
  }
  renderLocation({ announceChange: state.hasBegun, resetScroll: true });
  recalculateFraming({ immediate: true });
  preloadAdjacentScenes();
  warmSceneTransition();
}

const chamberRequests = {
  contributor: {
    access: "granted",
    status: "Project access granted",
    outcome: "Scoped answer",
    answer:
      "Wait for approval. Desktop testing is complete, but only the release lead can approve the announcement.",
  },
  outside: {
    access: "limited",
    status: "Outside the access scope",
    outcome: "No project context",
    answer:
      "No project records are available to this role. Ask the project owner for access.",
  },
};

function renderChamberRequest(input) {
  const result = chamberRequests[input?.value];
  if (!result || !input.checked) return;
  const dialog = elements.chamberDialog;
  dialog.querySelector("[data-chamber-result]").dataset.access = result.access;
  dialog.querySelector("[data-chamber-status]").textContent = result.status;
  dialog.querySelector("[data-chamber-answer]").textContent = result.answer;
  const outcome = dialog.querySelector("[data-chamber-outcome]");
  if (outcome) outcome.textContent = result.outcome;
  const limited = result.access === "limited";
  dialog.querySelector("[data-chamber-sources]").hidden = limited;
  dialog.querySelector("[data-books-summary]").hidden = limited;
  dialog.querySelector("[data-books-records]").hidden = limited;
  dialog.querySelector("[data-books-limited]").hidden = !limited;
  for (const route of dialog.querySelectorAll("[data-chamber-route]")) {
    route.hidden = route.dataset.chamberRoute !== result.access;
    if (route.dataset.chamberRoute === result.access)
      route.setAttribute("aria-current", "true");
    else route.removeAttribute("aria-current");
  }
}

async function openSceneArtifact(
  action,
  button,
  { immediate = false, origin } = {},
) {
  const dialog = document.getElementById(button.getAttribute("aria-controls"));
  if (!dialog || dialog.open || state.inspection) return;
  if (action === "archive-astrolabe") {
    qs("[data-review-result]").textContent =
      "Choose an action to check your reasoning.";
    for (const option of document.querySelectorAll("[data-review-choice]"))
      option.setAttribute("aria-pressed", "false");
  }
  const panels = [
    ...dialog.querySelectorAll(
      "[data-archive-panel], [data-chamber-panel], [data-journey-panel]",
    ),
  ];
  const selected = panels.find(
    ({ dataset }) =>
      (dataset.archivePanel ?? dataset.chamberPanel ?? dataset.journeyPanel) ===
      action,
  );
  if (!selected) return;
  for (const panel of panels) panel.hidden = panel !== selected;
  if (dialog === elements.chamberDialog) {
    showChamberPage(action);
    renderChamberRequest(
      dialog.querySelector("input[name='request-role']:checked"),
    );
  }
  dialog.setAttribute("aria-labelledby", selected.querySelector("h2").id);
  if (
    !immediate &&
    state.motionEnabled &&
    typeof elements.sceneCurrent.animate === "function"
  ) {
    const pin = button
      .querySelector("[data-pilot-pin]")
      .getBoundingClientRect();
    const origin = `${pin.left + pin.width / 2}px ${pin.top + pin.height / 2}px`;
    const view = window.getComputedStyle(elements.sceneCurrent).transform;
    const push = elements.sceneCurrent.animate(
      [
        { transformOrigin: origin, transform: view },
        { transformOrigin: origin, transform: `${view} scale(1.11)` },
      ],
      { duration: 320, easing: "cubic-bezier(.2,.72,.24,1)", fill: "forwards" },
    );
    sceneEffects?.relief?.stop();
    state.inspection = push;
    try {
      await push.finished;
    } catch {
      return;
    } finally {
      state.inspection = null;
    }
    dialog.addEventListener("close", () => push.cancel(), { once: true });
  }
  dialog.addEventListener(
    "close",
    () =>
      (origin?.isConnected
        ? origin
        : button.hidden
          ? qs("[data-inspect]")
          : button
      ).focus({ preventScroll: true }),
    { once: true },
  );
  openDialog(dialog);
  dialog.querySelector(".context-chamber__frame")?.scrollTo(0, 0);
}

function activatePilotWaypoint(event) {
  const button = event.target.closest("[data-pilot-action]");
  if (!button || state.isTraversing) return;
  switch (button.dataset.pilotAction) {
    case "threshold-route-map":
      openDialog(elements.mapDialog);
      break;
    case "journey-next":
      void travelTo(state.locationIndex + 1, { focusChapter: true });
      break;
    case "journey-back":
      void travelTo(state.locationIndex - 1, { focusChapter: true });
      break;
    case "checkpoint-enter":
    case "chamber-enter":
    case "chamber-exit":
    case "archive-exit":
      void togglePortal();
      break;
    default:
      openSceneArtifact(button.dataset.pilotAction, button);
  }
}

function restorePreferences() {
  const storedGuide = safeStorageGet(storageKeys.guide);
  if (
    storedGuide &&
    state.manifest?.guides.some((guide) => guide.id === storedGuide)
  ) {
    state.selectedGuideId = storedGuide;
  }

  const storedPower = safeStorageGet(storageKeys.power);
  if (storedPower && state.manifest?.powers[storedPower]) {
    state.lockedPowerId = storedPower;
  }

  state.selectedPowerId =
    state.lockedPowerId ?? routePowers[state.locationIndex];
  const visited = safeStorageGet(storageKeys.visited);
  if (visited) {
    try {
      const parsed = JSON.parse(visited);
      if (Array.isArray(parsed)) {
        state.visited = new Set(
          parsed.filter((value) => typeof value === "string"),
        );
      }
    } catch {
      state.visited = new Set();
    }
  }

  const reducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const storedMotion = safeStorageGet(storageKeys.motion);
  applyMotionPreference(storedMotion ? storedMotion === "on" : !reducedMotion, {
    persist: false,
  });
}

function bindSceneTools() {
  const confirm = qs("[data-exit-dialog]"),
    destination = qs("[data-confirm-exit]");
  const note = qs("[data-note-dialog]"),
    power = qs("[data-power-dialog]");
  document.querySelectorAll("[data-review-choice]").forEach((b) =>
    b.addEventListener("click", () => {
      const held = b.dataset.reviewChoice === "hold";
      for (const option of document.querySelectorAll("[data-review-choice]"))
        option.setAttribute("aria-pressed", String(option === b));
      qs("[data-review-result]").textContent = held
        ? "Hold the announcement. The test verifies a screen. The release lead still needs to approve the announcement."
        : "This would announce an unapproved release. The test report answers a different question. Check the release review before publishing.";
    }),
  );
  document.querySelectorAll("[data-visit-stop]").forEach((b) =>
    b.addEventListener("click", () => {
      closeDialog(b.closest("dialog"));
      void travelTo(Number(b.dataset.visitStop), { focusChapter: true });
    }),
  );
  qs("[data-home]").addEventListener("click", () => {
    if (state.isTraversing || !state.hasBegun) return;
    state.hasBegun = false;
    elements.explorer.hidden = true;
    elements.arrivalGate.hidden = false;
    document.documentElement.dataset.experienceState = "arrival";
    window.history.pushState(null, "", window.location.pathname);
    state.locationIndex = 0;
    state.sceneMode = "outer";
    renderScene({ immediate: true });
    renderLocation();
    document.title = "Explore Anzania | Bongo Seakhoa";
    elements.beginJourney.focus({ preventScroll: true });
  });
  qs("[data-crossing]").addEventListener("click", () => {
    renderAbilities({ preview: true });
    openDialog(power);
  });
  qs("[data-route-power]").addEventListener("click", () => {
    selectPower(null);
    closeDialog(power);
  });
  qs("[data-ask-guide]").addEventListener("click", () => openDialog(note));
  qs("[data-note-continue]").addEventListener("click", () => {
    closeDialog(note);
    inspect(qs("[data-inspect]").dataset.inspect);
  });
  qs("[data-open-atlas]").addEventListener("click", () =>
    openDialog(elements.mapDialog),
  );
  document.querySelectorAll("[data-change-guide]").forEach((b) =>
    b.addEventListener("click", () => {
      const dialog = b.closest("dialog");
      if (dialog) closeDialog(dialog);
      warmGuideCards();
      openDialog(elements.guideDialog);
    }),
  );
  elements.chapterPanel.addEventListener("click", (event) => {
    const button = event.target.closest("[data-inspect]");
    if (button) inspect(button.dataset.inspect, button);
    if (event.target.closest("[data-read-record]")) {
      openDialog(qs("[data-record-dialog]"));
      resetChapterScroll();
    }
  });
  elements.chamberDialog.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-inspection]");
    if (tab) showChamberPage(tab.dataset.inspection);
  });
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (
      !link ||
      link === destination ||
      link === elements.skipLink ||
      link.getAttribute("href").startsWith("#")
    )
      return;
    event.preventDefault();
    const mail = link.protocol === "mailto:",
      external = link.origin !== window.location.origin;
    const name = mail
      ? "your email app"
      : external
        ? "an external site"
        : link.pathname.endsWith(".pdf")
          ? "a professional document"
          : "Bongo’s professional portfolio";
    qs("[data-exit-explanation]").textContent =
      "You’re opening " +
      name +
      (mail ? "." : " in a new tab.") +
      " Your place in Anzania will stay open here.";
    destination.href = link.href;
    destination.textContent = mail
      ? "Open email ↗"
      : external
        ? "Continue ↗"
        : link.pathname.endsWith(".pdf")
          ? "Open document ↗"
          : "Open portfolio ↗";
    openDialog(confirm);
  });
  destination.addEventListener("click", () => closeDialog(confirm));
}
function showChamberPage(action) {
  const dialog = elements.chamberDialog;
  for (const panel of dialog.querySelectorAll("[data-chamber-panel]")) {
    const selected = panel.dataset.chamberPanel === action;
    panel.hidden = !selected;
    if (selected)
      dialog.setAttribute("aria-labelledby", panel.querySelector("h2").id);
  }
  for (const button of dialog.querySelectorAll("[data-inspection]")) {
    button.setAttribute(
      "aria-pressed",
      String(action === button.dataset.inspection),
    );
  }
  dialog.querySelector(".context-chamber__frame").scrollTop = 0;
}
function bindEvents() {
  bindSceneTools();
  elements.skipLink?.addEventListener("click", (event) => {
    event.preventDefault();
    const target = !state.hasBegun
      ? elements.beginJourney
      : elements.locationName;
    target?.focus({ preventScroll: true });
  });
  elements.beginJourney?.addEventListener("click", beginJourney);
  elements.previousLocation?.addEventListener("click", () =>
    travelTo(state.locationIndex - 1),
  );
  elements.nextLocation?.addEventListener("click", advanceForward);
  elements.scenePortal?.addEventListener("click", togglePortal);
  elements.pilotWaypoints?.addEventListener("click", activatePilotWaypoint);
  elements.pilotSkip?.addEventListener("click", () => state.crossing?.skip());
  elements.chamberDialog?.addEventListener("close", () => {
    if (window.location.hash === "#request-demo")
      writeJourneyHash({ replace: true });
  });
  elements.chamberDialog?.addEventListener("change", (event) => {
    if (event.target.matches("input[name='request-role']"))
      renderChamberRequest(event.target);
  });

  elements.locationRailList?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-location-index]");
    if (!button) return;
    travelTo(Number(button.dataset.locationIndex));
  });

  elements.mapLocationList?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-map-location-index]");
    if (!button) return;
    closeDialog(elements.mapDialog);
    const destination = Number(button.dataset.mapLocationIndex);
    if (!state.hasBegun) {
      state.locationIndex = destination;
      state.sceneMode = "outer";
      renderScene({ immediate: true });
      beginJourney();
    } else if (
      destination === state.locationIndex &&
      state.sceneMode === "inner"
    )
      void togglePortal();
    else travelTo(destination, { focusChapter: true });
  });

  elements.guideGrid?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-guide-id]");
    if (!button) return;
    selectGuide(button.dataset.guideId);
  });
  for (const eventName of ["pointerover", "focusin"]) {
    elements.guideGrid?.addEventListener(eventName, (event) => {
      const button = event.target.closest("[data-guide-id]");
      if (button) warmGuideSelection(button.dataset.guideId);
    });
  }

  elements.abilityList?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-power-id]");
    if (!button) return;
    selectPower(button.dataset.powerId);
    closeDialog(qs("[data-power-dialog]"));
  });

  elements.chapterTabs?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-inside-tab]");
    if (!button) return;
    selectInsideTab(button.dataset.insideTab, { focus: true });
  });

  elements.chapterTabs?.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const location = getCurrentLocation();
    if (!location) return;
    const ids = tabDefinitions(location).map((tab) => tab.id);
    const current = ids.indexOf(state.activeInsideTab);
    let next = current;
    if (event.key === "ArrowLeft")
      next = (current - 1 + ids.length) % ids.length;
    if (event.key === "ArrowRight") next = (current + 1) % ids.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = ids.length - 1;
    event.preventDefault();
    selectInsideTab(ids[next], { focus: true });
  });

  elements.mapButton?.addEventListener("click", () =>
    openDialog(elements.mapDialog),
  );
  elements.guideButton?.addEventListener("click", () => {
    closeDialog(qs("[data-note-dialog]"));
    warmGuideCards();
    openDialog(elements.guideDialog);
  });
  elements.optionsButton?.addEventListener("click", () =>
    openDialog(elements.optionsDialog),
  );

  document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () =>
      closeDialog(button.closest("dialog")),
    );
  });
  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog(dialog);
    });
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeDialog(dialog);
    });
  });

  window
    .matchMedia("(prefers-reduced-motion: reduce)")
    .addEventListener("change", (event) => {
      if (event.matches || !safeStorageGet(storageKeys.motion))
        applyMotionPreference(!event.matches, { persist: false });
    });
  elements.motionToggle?.addEventListener("change", () => {
    applyMotionPreference(elements.motionToggle.checked);
    showToast(
      state.motionEnabled
        ? "Atmospheric motion enabled."
        : "Atmospheric motion reduced.",
    );
  });

  const startLookBack = (event) => {
    event.preventDefault();
    if (event.pointerId != null) {
      elements.lookBackButton?.setPointerCapture?.(event.pointerId);
    }
    setLookBack(true);
  };
  const endLookBack = (event) => {
    if (
      event?.pointerId != null &&
      elements.lookBackButton?.hasPointerCapture?.(event.pointerId)
    ) {
      elements.lookBackButton.releasePointerCapture(event.pointerId);
    }
    setLookBack(false);
  };
  elements.lookBackButton?.addEventListener("pointerdown", startLookBack);
  elements.lookBackButton?.addEventListener("pointerup", endLookBack);
  elements.lookBackButton?.addEventListener("pointercancel", endLookBack);
  elements.lookBackButton?.addEventListener("lostpointercapture", () =>
    setLookBack(false),
  );
  elements.lookBackButton?.addEventListener("contextmenu", (event) =>
    event.preventDefault(),
  );

  const startSceneView = (event) => {
    if (event.button != null && event.button !== 0) return;
    event.preventDefault();
    if (event.pointerId != null) {
      elements.viewSceneButton?.setPointerCapture?.(event.pointerId);
    }
    setSceneView(true);
  };
  const endSceneView = (event) => {
    if (
      event?.pointerId != null &&
      elements.viewSceneButton?.hasPointerCapture?.(event.pointerId)
    ) {
      elements.viewSceneButton.releasePointerCapture(event.pointerId);
    }
    setSceneView(false);
  };
  elements.viewSceneButton?.addEventListener("pointerdown", startSceneView);
  elements.viewSceneButton?.addEventListener("pointerup", endSceneView);
  elements.viewSceneButton?.addEventListener("pointercancel", endSceneView);
  elements.viewSceneButton?.addEventListener("lostpointercapture", () =>
    setSceneView(false),
  );
  elements.viewSceneButton?.addEventListener("contextmenu", (event) =>
    event.preventDefault(),
  );
  elements.viewSceneButton?.addEventListener("click", (event) =>
    event.preventDefault(),
  );
  elements.viewSceneButton?.addEventListener("keydown", (event) => {
    if (![" ", "Enter"].includes(event.key) || event.repeat) return;
    event.preventDefault();
    setSceneView(true);
  });
  elements.viewSceneButton?.addEventListener("keyup", (event) => {
    if (![" ", "Enter"].includes(event.key)) return;
    event.preventDefault();
    setSceneView(false);
  });
  elements.viewSceneButton?.addEventListener("blur", () => setSceneView(false));

  window.addEventListener("keydown", (event) => {
    if (event.defaultPrevented) return;
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      event.target instanceof HTMLSelectElement
    ) {
      return;
    }
    resetIdleTimer();

    if (
      event.key === "Escape" &&
      elements.companion.hasAttribute("data-charge")
    ) {
      companion.reset();
      event.preventDefault();
      return;
    }
    if (event.key === "Escape" && closeOpenDialog()) {
      event.preventDefault();
      return;
    }
    if (event.key === "Escape" && state.inspection) {
      event.preventDefault();
      state.inspection.cancel();
      return;
    }
    if (
      event.key === "Enter" &&
      event.target?.closest?.("button, a[href], summary")
    ) {
      return;
    }
    if (document.querySelector("dialog[open]")) return;
    if (!state.hasBegun) {
      if (event.key === "Enter") {
        event.preventDefault();
        beginJourney();
      }
      return;
    }
    if (state.isTraversing) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      travelTo(state.locationIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      advanceForward();
    } else if (event.key === "Enter") {
      event.preventDefault();
      inspect(qs("[data-inspect]").dataset.inspect);
    } else if (event.key.toLowerCase() === "m") {
      event.preventDefault();
      openDialog(elements.mapDialog);
    } else if (event.key.toLowerCase() === "g") {
      event.preventDefault();
      warmGuideCards();
      openDialog(elements.guideDialog);
    } else if (event.key.toLowerCase() === "v" && !event.repeat) {
      event.preventDefault();
      setSceneView(true);
    } else if (event.key.toLowerCase() === "l" && !event.repeat) {
      event.preventDefault();
      setLookBack(true);
    }
  });

  window.addEventListener("keyup", (event) => {
    if (event.key.toLowerCase() === "l") setLookBack(false);
    if (event.key.toLowerCase() === "v") setSceneView(false);
  });

  window.addEventListener("blur", () => {
    companion.reset();
    setLookBack(false);
    setSceneView(false);
  });
  document.addEventListener("close", syncRelief, true);
  document.addEventListener("visibilitychange", () => {
    syncRelief();
    if (document.hidden) {
      companion.reset();
      setLookBack(false);
      setSceneView(false);
    }
  });

  window.addEventListener(
    "pointermove",
    (event) => {
      handlePointer(event);
      resetIdleTimer();
    },
    { passive: true },
  );
  window.addEventListener("pointerleave", resetParallax);
  window.addEventListener("pointerdown", resetIdleTimer, { passive: true });
  window.addEventListener("touchstart", resetIdleTimer, { passive: true });
  window.addEventListener("resize", () => {
    if (!state.isTraversing) {
      // Reframe immediately, but retain the current painting until any larger replacement has decoded.
      setSceneFocus();
      renderPilotWaypoints();
      const next = chooseSceneSource(getCurrentLocation()[state.sceneMode]);
      if (next !== elements.sceneCurrent.dataset.source) {
        void loadImage(next).then(({ loaded }) => {
          if (
            loaded &&
            !state.isTraversing &&
            next === chooseSceneSource(getCurrentLocation()[state.sceneMode])
          )
            renderScene({ immediate: true });
        });
      }
    }
    recalculateFraming({ immediate: true });
  });
  window.addEventListener("orientationchange", () => {
    window.setTimeout(() => recalculateFraming({ immediate: true }), 180);
  });
  window.addEventListener("hashchange", restoreJourneyHash);
  window.addEventListener("popstate", restoreJourneyHash);

  if ("ResizeObserver" in window && elements.chapterPanel) {
    const observer = new ResizeObserver(() => recalculateFraming());
    observer.observe(elements.chapterPanel);
    new ResizeObserver(() => {
      if (!state.isTraversing) {
        setSceneFocus();
        renderPilotWaypoints();
        // On phones the painted area shrinks independently of the reading panel when the gate closes.
        recalculateFraming({ immediate: true });
      }
    }).observe(elements.sceneCurrent);
  }
}

async function initialise() {
  try {
    setLoadingProgress(12, "Reading the atlas…");
    const response = await fetch(manifestUrl, { credentials: "same-origin" });
    if (!response.ok) {
      throw new Error(`Manifest request failed with ${response.status}`);
    }
    state.manifest = await response.json();

    setLoadingProgress(32, "Opening the western reach…");
    const initial = parseInitialLocation();
    state.locationIndex = initial.index;
    state.sceneMode = initial.mode;
    restorePreferences();
    renderNavigation();
    renderAbilities();
    renderGuides();
    renderGuide();
    renderScene({ immediate: true });
    renderLocation();

    if (window.location.hash === "#request-demo") {
      bindEvents();
      elements.loadingGate.hidden = true;
      beginJourney();
      return;
    }

    const firstLocation = getCurrentLocation();
    const firstGuide = getCurrentGuide();
    // The arrival screen only needs one painting. Prefetch the room and alternate guide poses off the critical path.
    setLoadingProgress(58, "Gathering the first horizon…");
    await loadImage(chooseSceneSource(firstLocation[state.sceneMode]));
    setLoadingProgress(82, "Calling your guide…");
    preloadGuidePoses(firstGuide);
    bindEvents();
    preloadAdjacentScenes();
    warmSceneTransition();
    setLoadingProgress(100, "The crossing is ready.");

    elements.loadingGate?.classList.add("is-leaving");
    await wait(state.motionEnabled ? 150 : 0);
    elements.loadingGate.hidden = true;
    elements.arrivalGate.hidden = false;
    qs("[data-world-header]").hidden = false;
    document.documentElement.dataset.experienceState = "arrival";
    announce("Explore Anzania is ready.");
  } catch (error) {
    console.error("Explore Anzania could not initialise", error);
    setLoadingProgress(100, "The immersive atlas could not be opened.");
    if (elements.loadingGate) {
      elements.loadingGate.innerHTML = `
        <div class="arrival-gate__frame">
          <p class="arrival-gate__kicker">The crossing is temporarily closed</p>
          <p class="loading-gate__title" style="font-size:clamp(2.8rem,8vw,6rem)">ANZANIA</p>
          <p class="arrival-gate__definition">The complete portfolio remains available in Static View.</p>
          <div class="arrival-gate__actions">
            <a class="explore-button explore-button--primary" href="${resolveSitePath("")}">Open Static View <span aria-hidden="true">→</span></a>
          </div>
        </div>`;
    }
    document.documentElement.dataset.experienceState = "fallback";
  }
}

window.__ANZANIA_DEBUG__ = {
  getState: () => ({
    locationIndex: state.locationIndex,
    locationId: getCurrentLocation()?.id ?? null,
    sceneMode: state.sceneMode,
    guideId: state.selectedGuideId,
    guidePose: state.guidePose,
    powerId: state.selectedPowerId,
    activeInsideTab: state.activeInsideTab,
    isTraversing: state.isTraversing,
    isLookingBack: state.isLookingBack,
    isViewingScene: state.isViewingScene,
    hasBegun: state.hasBegun,
    frame: state.lastFrame,
  }),
  recalculateFraming,
  travelTo,
  togglePortal,
  setGuidePose,
  setSceneView,
  selectPower,
  previewTransition,
  clearTransitionPreview,
};

void initialise();
