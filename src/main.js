import { createThreeScene } from "./scene3d.js";
import { createPixelLayer } from "./pixel-layer.js";

const threeHost=document.querySelector("#three-root");
const pixelHost=document.querySelector("#pixi-root");
const pixel=await createPixelLayer(pixelHost);
const scene=createThreeScene(threeHost,()=>pixel.burst(innerWidth*.68,innerHeight*.48));
const clock=new (await import("three")).Clock();
function animate(){requestAnimationFrame(animate);scene.render(clock.getElapsedTime())}animate();

const snowBtn=document.querySelector("#snow-btn"),lightsBtn=document.querySelector("#lights-btn");
snowBtn.addEventListener("click",()=>{const on=pixel.toggleSnow();snowBtn.setAttribute("aria-pressed",String(on));snowBtn.querySelector("b").textContent=on?"ON":"OFF"});
lightsBtn.addEventListener("click",()=>{const on=pixel.toggleLights();lightsBtn.setAttribute("aria-pressed",String(on));lightsBtn.querySelector("b").textContent=on?"ON":"OFF"});
document.querySelector("#magic-btn").addEventListener("click",()=>pixel.burst(innerWidth*.68,innerHeight*.48));
const panel=document.querySelector("#ascii-panel"),ascii=document.querySelector("#ascii-art");
const drawAscii=()=>{const rows=22,cols=34;let out="";for(let y=0;y<rows;y++){let line="";for(let x=0;x<cols;x++){const dx=Math.abs(x-(cols-1)/2),top=2,bottom=17;let c=" ";if(y===1&&dx<1)c="*";else if(y>=top&&y<=bottom&&dx<=(y-top)*.83)c=(Math.random()>.94?"o":(y%4===0?"/":"#"));if(y>bottom&&y<20&&dx<1)c="|";line+=c}out+=line+"\n"}return out};
document.querySelector("#ascii-btn").addEventListener("click",()=>{ascii.textContent=drawAscii();panel.hidden=false});
document.querySelector("#close-ascii").addEventListener("click",()=>panel.hidden=true);
document.querySelector("#sound-btn").addEventListener("click",e=>{const b=e.currentTarget;b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")==="false"?"true":"false");b.querySelector("b").textContent=b.getAttribute("aria-pressed")==="true"?"ON":"OFF"});
window.addEventListener("keydown",e=>{if(e.code==="Space"){e.preventDefault();snowBtn.click()}if(e.key.toLowerCase()==="l")lightsBtn.click();if(e.key.toLowerCase()==="r"){pixel.burst(innerWidth*.68,innerHeight*.48)}if(e.key==="Escape")panel.hidden=true});
