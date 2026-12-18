/*
 * Petal — pink Google Calendar theme
 * Applies the selected mode and pink shade to calendar.google.com and
 * recolors event chips into a matching pastel palette, per calendar.
 */
(() => {
  "use strict";

  const STORAGE_KEY = "petalCalendarTheme";
  const DEFAULTS = Object.freeze({ enabled: true, mode: "light", accent: "blush" });
  const VALID_MODES = new Set(["light", "dark", "auto"]);
  const VALID_ACCENTS = new Set(["blush", "rose", "mauve"]);

  // Google marks event chips with data-eventchip and/or role=button + data-eventid.
  const CHIP_SELECTOR = '[data-eventchip], [role="button"][data-eventid]';

  const DECOR_ID = "petal-decor";
  const DECOR_ITEMS = [
    { name: "cherries", emoji: "🍒" },
    { name: "bow", emoji: "🎀" },
    { name: "rabbit", emoji: "🐰" }
  ];

  // One color per calendar (the hash is taken from the calendar part of the event id),
  // so events from the same calendar share a color.
  const EVENT_PALETTES = {
    light: [
      { bg: "#f7a8c4", ink: "#52172c" },
      { bg: "#f3b6d2", ink: "#52192f" },
      { bg: "#eab8ee", ink: "#4b1a52" },
      { bg: "#ffc3b5", ink: "#5b2418" },
      { bg: "#ffd0dc", ink: "#5a1c32" },
      { bg: "#d8bdf5", ink: "#3e1c5c" },
      { bg: "#f6b3c0", ink: "#591a2a" },
      { bg: "#ffc9a8", ink: "#5a2a12" }
    ],
    dark: [
      { bg: "#74324f", ink: "#ffe1eb" },
      { bg: "#6a365d", ink: "#ffe3f4" },
      { bg: "#58376e", ink: "#f3e2ff" },
      { bg: "#7b3d45", ink: "#ffe6e1" },
      { bg: "#5f3048", ink: "#ffe0eb" },
      { bg: "#4d3a73", ink: "#e9e0ff" },
      { bg: "#7a364d", ink: "#ffe1e8" },
      { bg: "#6b4338", ink: "#ffeadf" }
    ]
  };

  const root = document.documentElement;
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  let settings = { ...DEFAULTS };
  let enabled = false;
  const pending = new Set();
  let flushScheduled = false;

  function normalizeSettings(raw) {
    const value = raw && typeof raw === "object" ? raw : {};
    return {
      enabled: typeof value.enabled === "boolean" ? value.enabled : DEFAULTS.enabled,
      mode: VALID_MODES.has(value.mode) ? value.mode : DEFAULTS.mode,
      accent: VALID_ACCENTS.has(value.accent) ? value.accent : DEFAULTS.accent
    };
  }

  function resolvedMode() {
    if (settings.mode === "auto") {
      return darkQuery.matches ? "dark" : "light";
    }
    return settings.mode;
  }

  function hashString(text) {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  // data-eventid is base64("<eventId> <shortCalendarId>"). Hashing only the
  // calendar part gives every calendar a stable color across all its events.
  function calendarKey(eventId) {
    if (!eventId) return "petal";
    try {
      let base64 = eventId.replace(/-/g, "+").replace(/_/g, "/");
      base64 += "=".repeat((4 - (base64.length % 4)) % 4);
      const decoded = atob(base64);
      const cut = decoded.lastIndexOf(" ");
      return cut >= 0 ? decoded.slice(cut + 1) : decoded;
    } catch (error) {
      return eventId;
    }
  }

  function colorFor(eventId) {
    const palette = EVENT_PALETTES[resolvedMode()];
    return palette[hashString(calendarKey(eventId)) % palette.length];
  }

  function styleChip(chip) {
    if (!enabled || !chip || chip.nodeType !== 1) return;

    const color = colorFor(chip.getAttribute("data-eventid") || "");
    const currentBg = chip.style.getPropertyValue("--p-event-bg").trim().toLowerCase();

    if (chip.getAttribute("data-petal-event") === "1" && currentBg === color.bg) {
      return;
    }

    chip.style.setProperty("--p-event-bg", color.bg);
    chip.style.setProperty("--p-event-ink", color.ink);
    chip.setAttribute("data-petal-event", "1");
  }

  function scan(node) {
    if (!enabled || !node) return;

    if (node.nodeType === 9) {
      node.querySelectorAll(CHIP_SELECTOR).forEach(styleChip);
      return;
    }

    if (node.nodeType !== 1) return;
    if (node.matches(CHIP_SELECTOR)) styleChip(node);
    node.querySelectorAll(CHIP_SELECTOR).forEach(styleChip);
  }

  function flushPending() {
    flushScheduled = false;
    const nodes = Array.from(pending);
    pending.clear();

    for (const node of nodes) {
      if (node.isConnected) scan(node);
    }
  }

  function queueNode(node) {
    if (!enabled || !node || node.nodeType !== 1) return;
    pending.add(node);

    if (!flushScheduled) {
      flushScheduled = true;
      requestAnimationFrame(flushPending);
    }
  }

  function clearChipMarkers() {
    document.querySelectorAll("[data-petal-event]").forEach((chip) => {
      chip.removeAttribute("data-petal-event");
      chip.style.removeProperty("--p-event-bg");
      chip.style.removeProperty("--p-event-ink");
    });
  }

  function removeDecor() {
    const decor = document.getElementById(DECOR_ID);
    if (decor) decor.remove();
  }

  function mountDecor() {
    if (!enabled || !document.body || document.getElementById(DECOR_ID)) return;

    const decor = document.createElement("div");
    decor.id = DECOR_ID;
    decor.setAttribute("aria-hidden", "true");
    decor.setAttribute("data-petal-decor", "1");

    for (const item of DECOR_ITEMS) {
      const charm = document.createElement("span");
      charm.className = `petal-decor-charm petal-decor-${item.name}`;
      charm.textContent = item.emoji;
      decor.appendChild(charm);
    }

    document.body.appendChild(decor);
  }

  function apply() {
    enabled = Boolean(settings.enabled);

    if (!enabled) {
      root.removeAttribute("data-petal");
      clearChipMarkers();
      removeDecor();
      return;
    }

    root.setAttribute("data-petal", "on");
    root.setAttribute("data-petal-mode", resolvedMode());
    root.setAttribute("data-petal-accent", settings.accent);

    scan(document.documentElement);
    mountDecor();
  }

  const observer = new MutationObserver((records) => {
    if (!enabled) return;

    for (const record of records) {
      if (record.type === "childList") {
        for (const node of record.addedNodes) {
          if (node.nodeType === 1) queueNode(node);
        }
      } else if (record.type === "attributes" && record.target.nodeType === 1) {
        queueNode(record.target);
      }
    }
  });

  observer.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["style", "role", "data-eventid", "data-eventchip"]
  });

  darkQuery.addEventListener("change", () => {
    if (settings.mode === "auto" && enabled) apply();
  });

  document.addEventListener("DOMContentLoaded", () => {
    if (enabled) mountDecor();
  }, { once: true });

  chrome.storage.sync.get({ [STORAGE_KEY]: DEFAULTS }, (data) => {
    settings = normalizeSettings(data && data[STORAGE_KEY]);
    apply();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync" || !changes[STORAGE_KEY]) return;
    settings = normalizeSettings(changes[STORAGE_KEY].newValue);
    apply();
  });
})();
