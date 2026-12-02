# PIXEL CHRISTMAS — A Living Pixel Snow Globe

A combined Christmas experience built with **Python + Three.js + PixiJS + ASCII art**.

## What each technology does

- **Python** runs the local web server. It uses only the Python standard library.
- **Three.js** renders the dimensional evergreen, ornaments, garlands, gifts, lighting and snowy ground.
- **PixiJS** adds crisp pixel-style snowfall and sparkling particle bursts on a transparent overlay.
- **ASCII mode** displays a terminal-inspired tree panel inside the experience. The original standalone Python terminal edition remains available in `pixel_christmas.py`.

## Run on Windows

1. Install Python 3.10 or newer.
2. Download the repository ZIP and extract it.
3. Open the extracted project folder.
4. Click the File Explorer address bar, type `cmd`, and press Enter.
5. Run:

```bash
py server.py
```

The browser opens at http://127.0.0.1:8000.

**Internet is required** for the browser to load Three.js and PixiJS from their CDN URLs.

## Controls

- **MAKE A WISH** — trigger a golden particle burst.
- **Click the tree** — trigger a sparkle burst.
- **SNOW** — toggle snowfall.
- **LIGHTS** — dim/restore the pixel overlay.
- **ASCII MODE** — open the character-art view.
- **SPACE** — toggle snowfall.
- **L** — toggle lights.
- **R** — trigger a new sparkle burst.
- **ESC** — close ASCII mode.

## Files

- `server.py` — Python local web server / launcher.
- `pixel_christmas.py` — standalone animated terminal ASCII tree.
- `index.html`, `style.css` — experience shell and styling.
- `src/scene3d.js` — Three.js 3D scene.
- `src/pixel-layer.js` — PixiJS pixel particles and snow.
- `src/main.js` — application setup and controls.
- `requirements.txt` — no third-party Python packages required.

The browser project uses CDN-hosted JavaScript libraries; Python itself needs no pip installs.
