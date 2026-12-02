import { Application, Container, Graphics } from "pixi.js";

export async function createPixelLayer(host) {
  const app = new Application();
  await app.init({
    resizeTo: host,
    backgroundAlpha: 0,
    antialias: false,
    resolution: Math.min(devicePixelRatio, 2),
    autoDensity: true
  });
  host.appendChild(app.canvas);

  const snow = new Container();
  const sparkles = new Container();
  app.stage.addChild(snow, sparkles);
  const flakes = [];
  let snowOn = true;
  let lightsOn = true;

  const makeFlake = () => {
    const size = Math.random() < 0.18 ? 3 : 2;
    const flake = new Graphics()
      .rect(0, 0, size, size)
      .fill({ color: 0xd9efff, alpha: 0.45 + Math.random() * 0.5 });
    flake.x = Math.random() * app.screen.width;
    flake.y = -10 - Math.random() * app.screen.height;
    flake.vy = 0.45 + Math.random() * 1.4;
    flake.vx = (Math.random() - 0.5) * 0.45;
    flake.phase = Math.random() * Math.PI * 2;
    snow.addChild(flake);
    flakes.push(flake);
  };

  for (let i = 0; i < 170; i++) makeFlake();

  const burst = (x, y) => {
    for (let i = 0; i < 48; i++) {
      const colors = [0xffd16d, 0xfff3ce, 0xff6b79, 0x8ee8d0];
      const bit = new Graphics()
        .rect(0, 0, 3, 3)
        .fill({ color: colors[i % colors.length] });
      bit.x = x;
      bit.y = y;
      bit.vx = (Math.random() - 0.5) * 7;
      bit.vy = (Math.random() - 0.5) * 7;
      bit.life = 1;
      sparkles.addChild(bit);
    }
  };

  app.ticker.add((ticker) => {
    const dt = ticker.deltaTime;
    const time = ticker.lastTime / 1000;
    for (const flake of flakes) {
      if (snowOn) {
        flake.y += flake.vy * dt;
        flake.x += (Math.sin(time + flake.phase) * 0.35 + flake.vx) * dt;
      }
      if (flake.y > app.screen.height + 10) {
        flake.y = -8;
        flake.x = Math.random() * app.screen.width;
      }
    }
    for (const bit of [...sparkles.children]) {
      if (bit.life === undefined) continue;
      bit.x += bit.vx * dt;
      bit.y += bit.vy * dt;
      bit.vy += 0.08 * dt;
      bit.alpha -= 0.018 * dt;
      bit.life -= 0.018 * dt;
      if (bit.life <= 0) bit.destroy();
    }
  });

  const click = (event) => {
    const rect = host.getBoundingClientRect();
    burst(event.clientX - rect.left, event.clientY - rect.top);
  };
  host.addEventListener("pointerdown", click);

  return {
    app,
    burst,
    toggleSnow() {
      snowOn = !snowOn;
      return snowOn;
    },
    toggleLights() {
      lightsOn = !lightsOn;
      sparkles.alpha = lightsOn ? 1 : 0.45;
      return lightsOn;
    },
    destroy() {
      host.removeEventListener("pointerdown", click);
      app.destroy(true, { children: true });
    }
  };
}
