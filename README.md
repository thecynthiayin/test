# One heart · 200 tongues

A small web page that says **I love you** in 200 languages.

Each language blooms into a flower on a canvas. The phrase is written along every petal in its own script. When the bloom ends, the flower flies to its place in a heart-shaped garden. After the last flower, the page shows a finale card.

The page has no build step and no framework. It is plain HTML, CSS and JavaScript.

## Features

- Canvas flower engine. Each flower has its own colours, petal count and shape.
- Phrases in native scripts, including right-to-left scripts and complex scripts.
- 200 flowers settle into one heart shape.
- Play, pause, restart, speed (1×, 2×, 4×) and prev/next controls.
- Keyboard shortcuts: `Space` (pause), `R` (restart), `←` and `→` (jump).
- A gallery to search all 200 languages. Click a card to start from that language.
- Responsive layout for desktop and phone screens.
- Loading animation while the flower images are drawn.

## Run it

Open `index.html` in a modern browser. You can also use a local server:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

### GitHub Pages

The site files are in the repo root. In the repo settings, set Pages source to the `main` branch and `/ (root)`. The site then opens at `https://<user>.github.io/<repo>/`.

You need an internet connection for the web fonts. Without it, the page uses system fonts.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure: header, phrase card, dock, finale, gallery. |
| `styles.css` | All visual styles, animation keyframes and responsive rules. |
| `script.js` | Flower drawing, garden layout, timeline, particles and gallery logic. |
| `data.js` | The 200 languages and their phrases (`LANGUAGES` array). |
| `fonts.css` | Font faces for the display and script fonts. |
| `freelang.html`, `freelang.tsv` | Source page and parsed list from Freelang. |
| `omniglot.html`, `omniglot.tsv` | Source page and parsed list from Omniglot. |

`freelang.*` and `omniglot.*` are kept for reference. The page does not load them.

## Add or change a phrase

Edit the `LANGUAGES` array in `data.js`:

```js
{ name: "English", phrase: "I love you" },
```

`script.js` finds the script from the text. It sets the direction (`ltr` or `rtl`) and the text style itself. The page reads the array length, so the page works with any number of entries. The gallery title and copy say "200", so change those strings in `index.html` if you change the count.

## How it works

- **Flowers:** `drawFlower()` draws three petal layers and the phrase on each outer petal. One live flower is drawn on every frame. Each finished flower is drawn once to a small off-screen canvas (a sprite) and then drawn again many times, which keeps the animation smooth.
- **Garden:** a golden-angle spiral is sampled and filtered to points inside a heart shape. Each flower gets one point.
- **Timeline:** a cycle has three parts: bloom, hold and flight to the garden. The cycle lasts 2.4 s at 1× speed.
- **Gallery:** built from the same data at load time.

## Credits

The translations are adapted from [Freelang](https://www.freelang.com/) ("I love you in all languages") and [Omniglot](https://www.omniglot.com/) ("I love you in many languages"). Where a source gave more than one form, one common form is used.

Fonts: Cormorant Garamond, Outfit and Noto fonts, served by Google Fonts under the SIL Open Font License.

## License

This README does not set a license. Add a `LICENSE` file (for example MIT) before you share the code, and keep the credits above.
