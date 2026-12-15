/* global document, window, HTMLElement, HTMLDialogElement */
const root = document.documentElement;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
function updateMotion() {
  root.dataset.motion = reducedMotion.matches ? "reduced" : "full";
}
updateMotion();
reducedMotion.addEventListener("change", updateMotion);

const dialog = document.querySelector("[data-command-dialog]");
const trigger = document.querySelector("[data-command-trigger]");
const search = document.querySelector("[data-command-search]");
const commandItems = Array.from(
  document.querySelectorAll("[data-command-item]"),
);
const emptyState = document.querySelector("[data-command-empty]");
const commandGrid = document.querySelector(".static-command-navigation ul");
let returnFocus = null;

function isEditableTarget(target) {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest(
      "input, textarea, select, [contenteditable='true'], [role='textbox']",
    ),
  );
}

const normalise = (value) =>
  value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
function filterCommands() {
  const query = normalise(search?.value.trim() || "");
  let visibleCount = 0;
  commandItems.forEach((item) => {
    const label = normalise(item.textContent || "");
    const matches = !query || label.includes(query);
    item.hidden = !matches;
    if (matches) visibleCount += 1;
  });
  if (emptyState) emptyState.hidden = visibleCount > 0;
  if (commandGrid instanceof HTMLElement) {
    commandGrid.dataset.filtered = query ? "true" : "false";
    commandGrid.dataset.visibleCount = String(visibleCount);
  }
}

function isDialogElement(value) {
  return (
    typeof HTMLDialogElement !== "undefined" &&
    typeof value?.showModal === "function" &&
    value instanceof HTMLDialogElement
  );
}

function openDialog() {
  if (!isDialogElement(dialog) || dialog.open) return;
  const activeElement = document.activeElement;
  returnFocus =
    activeElement instanceof HTMLElement && activeElement !== document.body
      ? activeElement
      : trigger;
  dialog.showModal();
  root.dataset.commandOpen = "true";
  window.requestAnimationFrame(() => search?.focus());
}

function closeDialog() {
  if (!isDialogElement(dialog)) return;
  dialog.close();
}

if (isDialogElement(dialog)) {
  trigger?.addEventListener("click", openDialog);
  root.classList.add("static-enhanced");
}
dialog?.addEventListener("close", () => {
  root.dataset.commandOpen = "false";
  if (search) search.value = "";
  filterCommands();
  if (returnFocus instanceof HTMLElement) returnFocus.focus();
});
dialog?.addEventListener("click", (event) => {
  if (event.target === dialog) closeDialog();
});
// The filter field is type="search", and Chromium consumes the first Escape to
// clear it instead of dismissing the dialog. Capture the key before the input
// sees it so one Escape always closes the navigator, in every browser.
dialog?.addEventListener(
  "keydown",
  (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    closeDialog();
  },
  true,
);
search?.addEventListener("input", filterCommands);
commandItems.forEach((item) => {
  item.querySelector("a")?.addEventListener("click", () => closeDialog());
});

search?.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.isComposing) return;
  event.preventDefault();
  commandItems
    .find((item) => !item.hidden)
    ?.querySelector("a")
    ?.click();
});

document.addEventListener("keydown", (event) => {
  const commandShortcut =
    (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
  const slashShortcut =
    event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey;
  if ((commandShortcut || slashShortcut) && !isEditableTarget(event.target)) {
    event.preventDefault();
    openDialog();
  }
});

// Each example starts as a readable set of alternatives. Enhance just its own controls.
for (const group of document.querySelectorAll("[data-work-group]")) {
  const own = (selector) =>
    Array.from(group.querySelectorAll(selector)).filter(
      (item) => item.parentElement?.closest("[data-work-group]") === group,
    );
  const buttons = own("[data-work-select]");
  const panels = own("[data-work-show]");
  const steps = own("[data-work-next]");
  const links = own("[data-work-link]");
  const select = (value) => {
    group.dataset.workValue = value;
    for (const panel of panels) {
      panel.hidden = !panel.dataset.workShow.split(" ").includes(value);
    }
    for (const button of buttons) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.workSelect === value),
      );
    }
    for (const link of links) {
      if (link.hash === "#" + value)
        link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  };
  for (const button of buttons) {
    button.addEventListener("click", () => {
      select(button.dataset.workSelect);
      if (window.matchMedia("(max-width: 52rem)").matches) {
        const target = panels.find(
          (item) => !item.hidden && item.hasAttribute("data-work-reveal"),
        );
        if (
          target &&
          target.getBoundingClientRect().top > window.innerHeight * 0.67
        ) {
          target.scrollIntoView({ block: "start" });
        }
      }
    });
  }
  for (const button of steps) {
    button.addEventListener("click", () => {
      select(button.dataset.workNext);
      const current = buttons.find(
        (item) => item.getAttribute("aria-pressed") === "true",
      );
      const result = panels.find(
        (item) => !item.hidden && item.hasAttribute("data-work-result"),
      );
      (current ?? result)?.focus();
    });
  }
  if (links.length) {
    const showSection = (scroll) => {
      const link = links.find((item) => item.hash === window.location.hash);
      if (!link && window.location.hash) return;
      select((link ?? links[0]).hash.slice(1));
      if (link && scroll) group.scrollIntoView({ block: "start" });
    };
    select(links[0].hash.slice(1));
    showSection(false);
    window.addEventListener("hashchange", () => showSection(true));
  } else {
    select(group.dataset.workGroup || buttons[0]?.dataset.workSelect);
  }
  group.setAttribute("data-work-ready", "");
}
