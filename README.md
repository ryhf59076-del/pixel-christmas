# Pixel Christmas

A cozy, animated pixel-art Christmas snow globe made with vanilla JavaScript and the HTML Canvas API. No build tools, frameworks, image downloads, or installation required.

## Run it

Open the repository and publish it with GitHub Pages, or download the repository and open index.html in a browser. For local development, the VS Code Live Server extension is also convenient.

## Controls

- Move the pointer over the scene for tiny glints.
- Click anywhere in the scene for a golden wish-particle burst.
- Space: toggle snowfall.
- L: toggle the Christmas lights.
- R: restart the animation.

## Publish with GitHub Pages

1. Open the repository Settings.
2. Choose Pages in the left sidebar.
3. Under Build and deployment, choose Deploy from a branch.
4. Select main and the /(root) folder, then Save.
5. Wait for GitHub Pages to publish. Your site URL will appear on that page.

## Files

- index.html — page structure and controls
- style.css — responsive layout and winter-night presentation
- bouquet.js — procedural pixel-art scene, animation, and interactions

The scene is drawn in a low-resolution 480 × 360 canvas and scaled with pixelated rendering for a crisp retro look.

## Python version

The animated Pygame version is in [`python/`](python/). See [Python setup instructions](python/README.md).
