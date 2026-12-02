import { Application, Container, Graphics, ParticleContainer } from "pixi.js";

export async function createPixelLayer(host) {
  const app=new Application();
  await app.init({resizeTo:host,backgroundAlpha:0,antialias:false,resolution:Math.min(devicePixelRatio,2),autoDensity:true});
  host.appendChild(app.canvas);
  const root=new Container();app.stage.addChild(root);
  const snow=new ParticleContainer({dynamicProperties:{position:true,rotation:false,color:false,vertex:false}});
  root.addChild(snow);
  const flakes=[];
  const sparkleLayer=new Container();root.addChild(sparkleLayer);
  let snowOn=true,lightsOn=true;
  const makeFlake=()=>{const g=new Graphics().rect(0,0,Math.random()<.2?3:2,Math.random()<.2?3:2).fill({color:0xd9efff,alpha:.45+Math.random()*.5});g.x=Math.random()*app.screen.width;g.y=-10-Math.random()*app.screen.height;g.vy=.35+Math.random()*1.35;g.vx=(Math.random()-.5)*.45;g.phase=Math.random()*6.28;snow.addChild(g);flakes.push(g)};
  for(let i=0;i<150;i++)makeFlake();
  const burst=(x,y)=>{for(let i=0;i<42;i++){const g=new Graphics().rect(0,0,3,3).fill({color:[0xffd16d,0xfff3ce,0xff6b79,0x8ee8d0][i%4]});g.x=x;g.y=y;g.vx=(Math.random()-.5)*7;g.vy=(Math.random()-.5)*7;g.life=1;sparkleLayer.addChild(g)}};
  app.ticker.add(tick=>{const t=app.ticker.lastTime/1000;for(const f of flakes){f.y+=f.vy*tick.deltaTime*(snowOn?1:0);f.x+=Math.sin(t+f.phase)*.35+f.vx*tick.deltaTime;if(f.y>app.screen.height+10){f.y=-8;f.x=Math.random()*app.screen.width}}for(const g of [...sparkleLayer.children]){if(g.life!==undefined){g.x+=g.vx*tick.deltaTime;g.y+=g.vy*tick.deltaTime;g.vy+=.08*tick.deltaTime;g.alpha-=.018*tick.deltaTime;g.life-=.018*tick.deltaTime;if(g.life<=0)g.destroy()}}});
  const click=e=>{const r=host.getBoundingClientRect();burst(e.clientX-r.left,e.clientY-r.top)};host.addEventListener("pointerdown",click);
  return {app,burst,toggleSnow(){snowOn=!snowOn;return snowOn},toggleLights(){lightsOn=!lightsOn;root.alpha=lightsOn?1:.72;return lightsOn},destroy(){host.removeEventListener("pointerdown",click);app.destroy(true,{children:true})}};
}