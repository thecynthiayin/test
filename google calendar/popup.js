/* Petal popup: saves the theme settings and keeps the preview in sync. */
(() => {
  "use strict";

  const STORAGE_KEY = "petalCalendarTheme";
  const CALENDAR_URL = "https://calendar.google.com/";
  const DEFAULTS = Object.freeze({ enabled: true, mode: "light", accent: "blush" });
  const VALID_MODES = new Set(["light", "dark", "auto"]);
  const VALID_ACCENTS = new Set(["blush", "rose", "mauve"]);

  const MODE_HINTS = {
    light: "Always light pink",
    dark: "Midnight rose",
    auto: "Follows your device"
  };
  const ACCENT_HINTS = {
    blush: "Soft & sweet",
    rose: "Classic romance",
    mauve: "Dreamy & bold"
  };
  const ACCENT_LABELS = {
    blush: "Petal",
    rose: "Rose",
    mauve: "Mauve"
  };

  const root = document.documentElement;
  const enabledToggle = document.getElementById("enabledToggle");
  const modeInputs = Array.from(document.querySelectorAll('input[name="mode"]'));
  const accentInputs = Array.from(document.querySelectorAll('input[name="accent"]'));
  const modeHint = document.getElementById("modeHint");
  const accentHint = document.getElementById("accentHint");
  const openCalendarButton = document.getElementById("openCalendar");
  const previewLabel = document.getElementById("previewLabel");
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  let settings = { ...DEFAULTS };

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

  function render() {
    const mode = resolvedMode();

    root.dataset.mode = mode;
    root.dataset.accent = settings.accent;
    root.dataset.enabled = settings.enabled ? "on" : "off";

    enabledToggle.checked = settings.enabled;

    modeInputs.forEach((input) => {
      input.checked = input.value === settings.mode;
    });
    accentInputs.forEach((input) => {
      input.checked = input.value === settings.accent;
    });

    modeHint.textContent = MODE_HINTS[settings.mode];
    accentHint.textContent = ACCENT_HINTS[settings.accent];
    previewLabel.textContent = settings.enabled
      ? `${ACCENT_LABELS[settings.accent]} · ${mode === "dark" ? "Night" : "Day"}`
      : "Theme paused";
  }

  function persist() {
    chrome.storage.sync.set({ [STORAGE_KEY]: settings });
  }

  function update(patch) {
    settings = normalizeSettings({ ...settings, ...patch });
    render();
    persist();
  }

  enabledToggle.addEventListener("change", () => {
    update({ enabled: enabledToggle.checked });
  });

  modeInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) update({ mode: input.value });
    });
  });

  accentInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) update({ accent: input.value });
    });
  });

  darkQuery.addEventListener("change", () => {
    if (settings.mode === "auto") render();
  });

  openCalendarButton.addEventListener("click", () => {
    chrome.tabs.query({ url: "https://calendar.google.com/*" }, (tabs) => {
      const existingTab = tabs && tabs.find((tab) => typeof tab.id === "number");

      if (existingTab) {
        chrome.tabs.update(existingTab.id, { active: true }, () => {
          if (typeof existingTab.windowId === "number") {
            chrome.windows.update(existingTab.windowId, { focused: true }, () => window.close());
          } else {
            window.close();
          }
        });
        return;
      }

      chrome.tabs.create({ url: CALENDAR_URL }, () => window.close());
    });
  });

  chrome.storage.sync.get({ [STORAGE_KEY]: DEFAULTS }, (data) => {
    settings = normalizeSettings(data && data[STORAGE_KEY]);
    render();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync" || !changes[STORAGE_KEY]) return;
    settings = normalizeSettings(changes[STORAGE_KEY].newValue);
    render();
  });
})();
