# Pixel Christmas

An interactive Christmas-night experience rendered with **PixiJS 8**. The scene is drawn procedurally in the browser: layered evergreen tree, frosted branches, glowing ornaments, moonlit mountains, snowfall, presents and magical click particles.

## Run locally

No build step is required. Open `index.html` through a local static server (recommended):

```bash
python -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

PixiJS 8.6.6 is loaded as an ES module from jsDelivr. An internet connection is needed when loading the page.

## Interaction

- Click the tree or scene to create a burst of magic.
- **Make a wish** creates a golden burst.
- **Snow** toggles snowfall.
- **Lights** toggles the tree lights.
- Keyboard shortcuts: **SPACE** snow, **L** lights, **R** magic burst.

## Python edition

A separate Pygame version is available in [`python/`](python/).
