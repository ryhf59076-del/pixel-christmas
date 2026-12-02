import { Clock } from "three";
import { createThreeScene } from "./scene3d.js";
import { createPixelLayer } from "./pixel-layer.js";

const threeHost = document.querySelector("#three-root");
const pixelHost = document.querySelector("#pixi-root");
const pixel = await createPixelLayer(pixelHost);
const scene = createThreeScene(threeHost, () => {
  pixel.burst(innerWidth * 0.68, innerHeight * 0.48);
});
const clock = new Clock();

function animate() {
  requestAnimationFrame(animate);
  scene.render(clock.getElapsedTime());
}
animate();

const snowButton = document.querySelector("#snow-btn");
const lightsButton = document.querySelector("#lights-btn");

snowButton.addEventListener("click", () => {
  const on = pixel.toggleSnow();
  snowButton.setAttribute("aria-pressed", String(on));
  snowButton.querySelector("b").textContent = on ? "ON" : "OFF";
});

lightsButton.addEventListener("click", () => {
  const on = pixel.toggleLights();
  lightsButton.setAttribute("aria-pressed", String(on));
  lightsButton.querySelector("b").textContent = on ? "ON" : "OFF";
});

document.querySelector("#magic-btn").addEventListener("click", () => {
  pixel.burst(innerWidth * 0.68, innerHeight * 0.48);
});

const panel = document.querySelector("#ascii-panel");
const ascii = document.querySelector("#ascii-art");

function makeAsciiTree() {
  const width = 35;
  const height = 23;
  const center = Math.floor(width / 2);
  const rows = [];
  for (let y = 0; y < height; y++) {
    let line = "";
    for (let x = 0; x < width; x++) {
      const distance = Math.abs(x - center);
      let char = " ";
      if (y === 1 && distance <= 1) char = "*";
      else if (y >= 3 && y <= 17 && distance <= (y - 2) * 0.72) {
        char = Math.random() > 0.93 ? "o" : (y % 3 === 0 ? "+" : "#");
      } else if (y >= 18 && y <= 20 && distance <= 1) char = "|";
      line += char;
    }
    rows.push(line);
  }
  rows.push("       [___] [___] [___]");
  return rows.join("\n");
}

document.querySelector("#ascii-btn").addEventListener("click", () => {
  ascii.textContent = makeAsciiTree();
  panel.hidden = false;
});
document.querySelector("#close-ascii").addEventListener("click", () => {
  panel.hidden = true;
});

document.querySelector("#sound-btn").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const on = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", String(on));
  button.querySelector("b").textContent = on ? "ON" : "OFF";
});

window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    snowButton.click();
  }
  if (event.key.toLowerCase() === "l") lightsButton.click();
  if (event.key.toLowerCase() === "r") {
    pixel.burst(innerWidth * 0.68, innerHeight * 0.48);
  }
  if (event.key === "Escape") panel.hidden = true;
});
