# Petal — Pink Google Calendar

A Microsoft Edge extension that gives Google Calendar a soft, girly pink theme.

It has light and dark modes, plus an Auto mode that follows your device. You can pick one of three pink shades: Petal, Rose, or Mauve.

Small cherry 🍒, bow 🎀, and rabbit 🐰 charms appear beside the popup title and in a tiny pill at the bottom-left of the Calendar page.

## Install

1. Keep this `google calendar` folder in a safe place. Edge loads the extension from this folder, so do not move or delete it after you install.
2. Open Microsoft Edge and go to `edge://extensions`.
3. Turn on **Developer mode**.
4. Click **Load unpacked**.
5. Select this `google calendar` folder.
6. Refresh any open Google Calendar tab.
7. Pin **Petal** from the extensions menu so its popup is easy to open.

If you update the files later, click **Reload** on the extension card in `edge://extensions`, then refresh Google Calendar.

## Use

Click the Petal icon in Edge to open the popup.

- **Theme toggle:** Turn the pink theme on or off. When it is off, Google Calendar goes back to its normal look.
- **Appearance:** Pick **Light**, **Dark**, or **Auto**. Auto follows your device's light or dark setting and changes when the device setting changes.
- **Shade:** Pick **Petal** (soft blush), **Rose** (classic pink), or **Mauve** (dreamy purple-pink).
- **Open Google Calendar:** Opens a Calendar tab, or switches to one that is already open.

Your settings are saved in Edge. They apply to every Google Calendar tab.

## What it themes

- The Calendar page background, panels, buttons, and menus.
- Text, input fields, and dialog boxes.
- Event chips, using one of eight pastel colors per calendar. Events from the same calendar share one color.
- Light and dark styles for each pink shade.
- Three tiny emoji charms: a cherry pair, a bow, and a rabbit. The Calendar pill hides on windows narrower than 900 px and in print.

The sidebar calendar list keeps Google's own color dots. Only event chips get the new pastel colors.

## Permissions

| Permission | Why it is needed |
| --- | --- |
| `storage` | Saves your mode, shade, and on/off choice in Edge sync storage. |
| `https://calendar.google.com/*` | Lets the themed styles and script run on Google Calendar. It also lets the popup find an open Calendar tab. |

The extension uses no other sites, no analytics, and no background service.

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | Extension details, permissions, icons, popup, and content script. |
| `content.js` | Reads your settings, applies the theme, colors event chips, and adds the charm pill. |
| `calendar.css` | All light and dark theme styles and the three pink shades. |
| `popup.html` | Popup layout. |
| `popup.css` | Popup styles for each mode and shade. |
| `popup.js` | Saves settings and updates the popup preview. |
| `icons/` | Toolbar and extension icons (16, 32, 48, and 128 px). |
| `fonts/` | Bundled Nunito and Playfair Display fonts, with their license files. |

There is no build step. The folder runs as an unpacked extension as it is.

## Notes and limits

- The theme applies only to `https://calendar.google.com/*`.
- For the cleanest result, set Google Calendar's own **Settings → Appearance** to match Petal's Light or Dark mode.
- Two calendars can get the same chip color if their names pick the same palette slot.
- The popup and event script were checked in headless Edge and on a local test page. The theme has not yet been checked on a signed-in Google Calendar page.
- This project is not connected to Google or Microsoft.
