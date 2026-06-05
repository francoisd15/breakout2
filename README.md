# Breakout 2: The Return of the Brick-Killer

A visually striking 3D take on the classic Breakout arcade game, built with [Three.js](https://threejs.org/). Vibrant neon colors drift against deep space, bricks shatter into particle bursts, and the UI is wrapped in frosted glass.

![screenshot](docs/screenshot.png)
> _Screenshot coming soon — run the game locally and drop one in `docs/`._

---

## Features

- **3D rendering** with Three.js — angled camera, glowing paddle, particle trail
- **6 rows × 10 columns** brick grid, color-coded by row (magenta → orange)
- **3 lives**, 5 levels, ball speed scales up by 15% per level
- **Power-ups** (15% drop chance on brick break):
  - 🟣 **Multi-Ball** — splits into 3 balls
  - 🟢 **Expand Paddle** — 1.5× width for 10s
  - 🟠 **Slow Ball** — 30% slower for 8s
- **Frosted-glass UI** with `backdrop-filter` blur, deep-space palette
- **Mouse + keyboard** controls, pause with `Esc`
- **Game states**: Start → Playing → Paused / Life Lost → Game Over or Victory

---

## Controls

| Input | Action |
|---|---|
| Mouse move | Move paddle |
| `←` / `→` (or `A` / `D`) | Move paddle |
| Click | Start / launch ball / restart |
| `Esc` | Pause / resume |

---

## Run Locally

It's a static site — no build step. You just need to serve the folder so the browser doesn't block `file://` script loads.

**Python:**
```bash
python -m http.server 8000
```

**Node:**
```bash
npx serve .
```

**VS Code:** the "Live Server" extension works great.

Then open <http://localhost:8000>.

> ⚠️ The game loads Three.js from a CDN. An internet connection is required on first load.

---

## Project Structure

```
breakout2/
├── SPEC.md          # Full design spec (concept, palette, mechanics)
├── README.md        # You are here
├── LICENSE          # MIT
├── index.html       # Canvas + UI overlay
├── css/
│   └── styles.css   # Frosted-glass UI, palette tokens
└── js/
    ├── constants.js # Palette, game state enum
    ├── entities.js  # Paddle, ball, bricks, particles, power-ups
    ├── physics.js   # Collision detection (ball/wall/paddle/brick)
    ├── ui.js        # HUD updates, overlays, modals
    └── game.js      # Game class + main loop
```

---

## Tech Stack

- [Three.js r128](https://cdnjs.com/libraries/three.js) — 3D rendering
- Vanilla JavaScript (ES6+ classes, no build step)
- HTML5 / CSS3 — frosted glass via `backdrop-filter`

No bundler, no framework, no dependencies to install.

---

## Customizing the Palette

All colors live in [`js/constants.js`](js/constants.js). Change the hex values to retheme the entire game:

```js
const COLORS = {
  background: 0x0a0a1a,  // deep space
  primary:    0x0066ff,  // electric blue (paddle)
  secondary:  0xff00aa,  // magenta
  cyan:       0x00ffff,
  orange:     0xff6600,
  green:      0x00ff66,
  purple:     0x9933ff,
};
```

Tuning knobs in the same file:

```js
const FIELD_WIDTH     = 16;   // play-field width
const FIELD_HEIGHT    = 20;   // play-field height
const PADDLE_SPEED    = 0.4;
const BALL_BASE_SPEED = 0.18;
const MAX_LEVEL       = 5;
```

---

## License

[MIT](LICENSE) — do whatever you want, just keep the copyright notice.
