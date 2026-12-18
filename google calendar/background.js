/*
 * Petal — pink Google Calendar theme
 * Refreshes open Calendar tabs when the extension is installed, updated, or
 * reloaded, so the new content script and styles are used right away.
 */
(() => {
  "use strict";

  const CALENDAR_PATTERN = "https://calendar.google.com/*";

  chrome.runtime.onInstalled.addListener(() => {
    chrome.tabs.query({ url: CALENDAR_PATTERN }, (tabs) => {
      if (chrome.runtime.lastError || !tabs) return;

      for (const tab of tabs) {
        if (typeof tab.id === "number") {
          chrome.tabs.reload(tab.id);
        }
      }
    });
  });
})();
