import * as PIXI from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";

const DESIGN_W = 1440, DESIGN_H = 900;
const host = document.querySelector("#pixi-host");
const app = new PIXI.Application();

const rand = (a,b) => a + Math.random()*(b-a);
const pick = a => a[Math.floor(Math.random()*a.length)];
const hex = n => Number(n.replace("#","0x"));

function polygon(g, points, color, alpha=1) {
  g.poly(points.flatMap(p=>[p[0],p[1]])).fill({color,alpha});
}
function glow(parent,x,y,color,radius,alpha=.18) {
  const g=new PIXI.Graphics();
  for(let i=6;i>=1;i--) g.circle(0,0,radius*i/6).fill({color,alpha:alpha*(.12+i*.045)});
  g.position.set(x,y); parent.addChild(g); return g;
}
function line(g,points,color,width=1,alpha=1) {
  g.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++) g.lineTo(points[i][0],points[i][1]);
  g.stroke({color,width,alpha});
}
function starPoints(x,y,r1,r2,n=5) {
  const p=[];
  for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,r=i%2?r2:r1;p.push([x+Math.cos(a)*r,y+Math.sin(a)*r]);}
  return p;
}

await app.init({backgroundAlpha:0,antialias:true,autoDensity:true,resizeTo:window,resolution:Math.min(window.devicePixelRatio||1,2)});
host.appendChild(app.canvas);
app.canvas.setAttribute("aria-label","A glowing Christmas tree in a snowy winter night");

const world = new PIXI.Container();
app.stage.addChild(world);
const sky = new PIXI.Container(); world.addChild(sky);
const landscape = new PIXI.Container(); world.addChild(landscape);
const treeLayer = new PIXI.Container(); world.addChild(treeLayer);
const ornamentLayer = new PIXI.Container(); world.addChild(ornamentLayer);
const giftLayer = new PIXI.Container(); world.addChild(giftLayer);
const snowLayer = new PIXI.Container(); world.addChild(snowLayer);
const magicLayer = new PIXI.Container(); world.addChild(magicLayer);

function layout(){
  const w=app.screen.width,h=app.screen.height;
  const scale=Math.max(w/DESIGN_W,h/DESIGN_H);
  world.scale.set(scale);
  world.position.set((w-DESIGN_W*scale)/2,(h-DESIGN_H*scale)/2);
}
app.renderer.on("resize",layout); layout();

// Night sky: soft moonlight, distant stars and atmospheric halos.
const skyBase=new PIXI.Graphics().rect(0,0,DESIGN_W,DESIGN_H).fill({color:0x09162f});sky.addChild(skyBase);
glow(sky,1110,170,0x9bbcff,230,.16);
glow(sky,720,470,0x244b72,390,.055);
const moon=new PIXI.Graphics().circle(0,0,47).fill({color:0xe5edff});
moon.position.set(1110,170);sky.addChild(moon);
const moonShade=new PIXI.Graphics().circle(0,0,6).fill({color:0xc5d4f0,alpha:.65}).circle(22,18,4).fill({color:0xc5d4f0,alpha:.55}).circle(-18,24,3).fill({color:0xc5d4f0,alpha:.55});
moonShade.position.set(1110,170);sky.addChild(moonShade);
const stars=[];
for(let i=0;i<190;i++){
  const x=rand(20,DESIGN_W-20),y=rand(18,540),r=rand(.7,2.1);
  const g=new PIXI.Graphics().circle(0,0,r).fill({color:pick([0xb9d4ff,0xe7edff,0x9bbaff]),alpha:rand(.28,.85)});
  g.position.set(x,y);sky.addChild(g);stars.push({g,phase:rand(0,7),base:g.alpha});
}

// Mountain silhouettes and frosted peaks.
polygon(landscape,[[0,570],[130,425],[245,520],[390,350],[535,520],[700,390],[840,530],[1000,390],[1150,515],[1300,365],[1440,500],[1440,900],[0,900]],0x1a3153);
polygon(landscape,[[0,635],[170,500],[310,610],[470,460],[610,615],[790,470],[945,625],[1110,475],[1280,610],[1390,500],[1440,560],[1440,900],[0,900]],0x263f62);
for(const [x,y,s] of [[390,350,1],[700,390,.9],[1000,390,.9],[1300,365,1.05],[470,460,.7],[1110,475,.75]]){
  polygon(landscape,[[x-50*s,y+58*s],[x,y],[x+53*s,y+60*s],[x+18*s,y+42*s],[x,y+51*s],[x-18*s,y+40*s]],0xb7cce5,.82);
}
// distant pine forest
for(let x=-20;x<DESIGN_W+40;x+=42){
  const base=675+Math.sin(x*.018)*10,h=rand(60,115),c=x%3?0x0a2938:0x103545;
  for(let k=0;k<4;k++){const yy=base-h+k*24,half=(34-k*6);polygon(landscape,[[x,yy],[x-half,yy+48],[x+half,yy+48]],c);}
  const trunk=new PIXI.Graphics().rect(x-3,base-20,6,24).fill({color:0x1c303d});landscape.addChild(trunk);
}
// Snowy foreground slope
const ground=new PIXI.Graphics();
ground.moveTo(0,710);for(let x=0;x<=DESIGN_W;x+=18)ground.lineTo(x,710+Math.sin(x*.009)*13+Math.sin(x*.027)*5);
ground.lineTo(DESIGN_W,DESIGN_H);ground.lineTo(0,DESIGN_H);ground.closePath().fill({color:0xd4e2f2});
ground.moveTo(0,720);for(let x=0;x<=DESIGN_W;x+=24)ground.lineTo(x,720+Math.sin(x*.012)*8);
ground.stroke({color:0xf4f7ff,width:5,alpha:.9});landscape.addChild(ground);
glow(landscape,720,735,0xd7e8ff,280,.11);

// Tree pedestal and trunk
const treeShadow=new PIXI.Graphics().ellipse(0,0,260,28).fill({color:0x071426,alpha:.5});treeShadow.position.set(735,714);treeLayer.addChild(treeShadow);
const trunk=new PIXI.Graphics().roundRect(-27,-8,54,145,8).fill({color:0x69442f}).roundRect(-14,-5,13,132,4).fill({color:0x9a6844,alpha:.8}).roundRect(15,2,7,122,3).fill({color:0x422f2b,alpha:.6});
trunk.position.set(735,575);treeLayer.addChild(trunk);

// Build seven overlapping evergreen tiers with a soft inner highlight and snow frosting.
const tierData=[];
for(let i=0;i<7;i++){
  const top=105+i*78,half=66+i*35,bottom=top+165;
  const pts=[[735,top],[735+18,top+35],[735+half*.55,top+75],[735+half,bottom-22],[735+half*.78,bottom-5],[735+half*.43,bottom+4],[735,bottom+10],[735-half*.43,bottom+4],[735-half*.78,bottom-5],[735-half,bottom-22],[735-half*.55,top+75],[735-18,top+35]];
  const colors=[0x0d5947,0x0d624d,0x0c6b52,0x0b654e,0x0a5b48,0x0b654c,0x0a5745];
  polygon(treeLayer,pts,colors[i]);
  polygon(treeLayer,[[735,top+24],[735+half*.52,top+88],[735+half*.75,bottom-18],[735,bottom-7],[735-half*.75,bottom-18],[735-half*.52,top+88]],0x17785b,.55);
  // branch scallops and icy edges
  for(const side of [-1,1]){
    for(let j=0;j<5;j++){
      const xx=735+side*half*(.22+j*.15), yy=top+70+j*7;
      const snowcap=new PIXI.Graphics().roundRect(-13,-2,26,5,2).fill({color:j%2?0xc9dbee:0xe9f1fa,alpha:.78});
      snowcap.position.set(xx,yy);treeLayer.addChild(snowcap);
    }
  }
  tierData.push({top,bottom,half});
}
// Warm dimensional garland winds diagonally through the boughs.
const garland=[];
for(let y=190;y<650;y+=3){const width=48+(y-190)*.55;garland.push([735+Math.sin(y*.027)*width,y]);}
line(treeLayer,garland,0x4b2930,10,.9);line(treeLayer,garland,0xd34d58,4,.95);
const garlandHighlight=garland.filter((_,i)=>i%9===0);
for(const [x,y] of garlandHighlight){glow(ornamentLayer,x,y,0xffd28c,16,.14);}

// Ornaments and string lights: fixed, art-directed positions.
const baubles=[],lightDots=[];
const baubleColors=[0xf5bd65,0xe95762,0x79c8e8,0xd3a0ed,0xf6e7bd];
for(let row=0;row<6;row++){
  const y=255+row*67,spread=75+row*36,count=6+row;
  for(let j=0;j<count;j++){
    const x=735-spread+2*spread*j/(count-1)+rand(-10,10), yy=y+rand(-17,17),r=rand(7,10),color=pick(baubleColors);
    const halo=glow(ornamentLayer,x,yy,color,31,.2);
    const ball=new PIXI.Graphics().circle(0,0,r+2).fill({color:0x071b22,alpha:.8}).circle(0,0,r).fill({color});
    ball.circle(-r*.28,-r*.32,r*.25).fill({color:0xffffff,alpha:.72});
    ball.position.set(x,yy);ornamentLayer.addChild(ball);
    const cap=new PIXI.Graphics().roundRect(-2,-r-5,4,5,1).fill({color:0xe5d3a6});cap.position.set(x,yy);ornamentLayer.addChild(cap);
    baubles.push({ball,halo,phase:rand(0,7),color});
  }
}
for(let row=0;row<7;row++){
  const y=235+row*61,spread=50+row*31,count=9+row;
  for(let j=0;j<count;j++){
    const x=735-spread+2*spread*j/(count-1),yy=y+Math.abs(x-735)*.15+Math.sin(j+row)*4;
    const color=[0xffd37d,0xff7782,0x8edcff,0xffedc5][(j+row)%4];
    const halo=glow(ornamentLayer,x,yy,color,23,.23);
    const dot=new PIXI.Graphics().circle(0,0,3.2).fill({color});
    dot.position.set(x,yy);ornamentLayer.addChild(dot);lightDots.push({dot,halo,phase:rand(0,7)});
  }
}
// Star topper, with a subtle orbiting shimmer.
const starGlow=glow(ornamentLayer,735,86,0xffd47d,94,.32);
const star=new PIXI.Graphics();polygon(star,starPoints(0,0,34,14),0xffd27b);star.circle(-7,-8,5).fill({color:0xfff3cf,alpha:.9});star.position.set(735,88);ornamentLayer.addChild(star);
const starAura=new PIXI.Graphics().circle(0,0,49).stroke({color:0xffd88c,width:1,alpha:.22});starAura.position.set(735,88);ornamentLayer.addChild(starAura);

// Presents with clean ribbon, highlights and little bows.
function gift(x,y,w,h,body,ribbon){
  const g=new PIXI.Container();g.position.set(x,y);
  const shadow=new PIXI.Graphics().ellipse(w/2,h+5,w*.62,8).fill({color:0x081426,alpha:.42});g.addChild(shadow);
  const box=new PIXI.Graphics().roundRect(0,8,w,h,4).fill({color:body}).roundRect(0,8,w,5,2).fill({color:0xffffff,alpha:.13});
  box.rect(w*.43,8,w*.14,h).fill({color:ribbon}).rect(0,h*.46+8,w,7).fill({color:ribbon});g.addChild(box);
  const bow=new PIXI.Graphics().ellipse(w*.34,-1,15,9).fill({color:ribbon}).ellipse(w*.61,-1,15,9).fill({color:ribbon}).circle(w*.48,0,5).fill({color:0xffefcb});g.addChild(bow);
  giftLayer.addChild(g);return g;
}
const presents=[gift(505,690,105,70,0xa83c50,0xf2ce8c),gift(620,710,116,54,0x315f82,0xf0dfbb),gift(752,690,108,73,0xb47b39,0xffe0a0),gift(875,710,91,53,0x84384d,0xf2cb8a)];

// Snowfall and drifting, softly glowing fireflies.
const snowflakes=[];
for(let i=0;i<260;i++){
  const r=rand(1,3.3),g=new PIXI.Graphics().circle(0,0,r).fill({color:i%5===0?0xffffff:0xc9dcf5,alpha:rand(.3,.9)});
  g.position.set(rand(0,DESIGN_W),rand(0,DESIGN_H));snowLayer.addChild(g);
  snowflakes.push({g,x:g.x,y:g.y,r,speed:rand(25,105),drift:rand(8,28),phase:rand(0,8),depth:rand(.35,1)});
}
const motes=[];
for(let i=0;i<34;i++){
  const x=rand(400,1030),y=rand(230,700),r=rand(1.2,2.6),color=pick([0xffd58a,0xffefc5,0xa5d8ef]);
  const halo=glow(magicLayer,x,y,color,17,.16);
  const dot=new PIXI.Graphics().circle(0,0,r).fill({color,alpha:.85});dot.position.set(x,y);magicLayer.addChild(dot);
  motes.push({dot,halo,x,y,phase:rand(0,8),radius:rand(12,35)});
}
const bursts=[];
function burst(x=735,y=400){
  for(let i=0;i<95;i++){
    const a=rand(0,Math.PI*2),v=rand(45,260),life=rand(.65,1.65),color=pick([0xffd47d,0xfff1c9,0xf47b83,0x9bdcff]);
    const g=new PIXI.Graphics().circle(0,0,rand(1.5,3.2)).fill({color});
    g.position.set(x,y);magicLayer.addChild(g);
    bursts.push({g,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life,total:life});
  }
}
app.stage.eventMode="static";app.stage.hitArea=app.screen;
app.stage.on("pointerdown",e=>{
  const p=world.toLocal(e.global);
  if(p.x>350&&p.x<1120&&p.y>70&&p.y<780)burst(p.x,p.y);
});
let elapsed=0,snowOn=true,lightsOn=true;
app.ticker.add(ticker=>{
  const dt=Math.min(ticker.deltaMS/1000,.04);elapsed+=dt;
  for(const s of stars)s.g.alpha=.45+.5*(.5+.5*Math.sin(elapsed*1.5+s.phase));
  star.scale.set(1+.035*Math.sin(elapsed*2.6));starAura.rotation=elapsed*.12;starGlow.alpha=.75+.25*Math.sin(elapsed*2.3);
  for(const b of baubles){b.ball.alpha=lightsOn?1:.52;b.halo.alpha=lightsOn?(.55+.45*Math.sin(elapsed*2+b.phase))*.85:.08;}
  for(const l of lightDots){l.dot.alpha=lightsOn?.55+.45*(.5+.5*Math.sin(elapsed*3+l.phase)):.12;l.halo.alpha=lightsOn?.45+.55*(.5+.5*Math.sin(elapsed*2.7+l.phase)):.05;}
  for(let i=0;i<presents.length;i++)presents[i].y+=(Math.sin(elapsed*1.6+i*1.2)*.35-presents[i].yOffset||0)*0; // position remains art-directed
  for(const f of snowflakes){
    if(snowOn){f.y+=f.speed*dt;f.x+=Math.sin(elapsed*.65+f.phase)*f.drift*dt;if(f.y>DESIGN_H+8){f.y=-8;f.x=rand(0,DESIGN_W);}}
    f.g.position.set(f.x,f.y);f.g.alpha=snowOn?f.depth:0;
  }
  for(const m of motes){const dx=Math.sin(elapsed*.45+m.phase)*m.radius,dy=Math.cos(elapsed*.55+m.phase)*m.radius;m.dot.position.set(m.x+dx,m.y+dy);m.dot.alpha=.3+.7*(.5+.5*Math.sin(elapsed*2+m.phase));m.halo.position.set(m.x+dx,m.y+dy);}
  for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];b.life-=dt;b.g.x+=b.vx*dt;b.g.y+=b.vy*dt;b.vx*=.985;b.vy=b.vy*.985+38*dt;b.g.alpha=Math.max(0,b.life/b.total);if(b.life<=0){magicLayer.removeChild(b.g);b.g.destroy();bursts.splice(i,1);}}
});
function toggle(button,on){button.classList.toggle("is-on",on);button.setAttribute("aria-pressed",String(on));}
const snowButton=document.querySelector("#snow-toggle"),lightsButton=document.querySelector("#lights-toggle");
snowButton.addEventListener("click",()=>{snowOn=!snowOn;toggle(snowButton,snowOn);});
lightsButton.addEventListener("click",()=>{lightsOn=!lightsOn;toggle(lightsButton,lightsOn);});
const wishButton=document.querySelector("#wish-button"),wishMessage=document.querySelector("#wish-message");
wishButton.addEventListener("click",()=>{
  burst(735,390);
  wishMessage.classList.add("show");
  window.clearTimeout(wishButton._timer);
  wishButton._timer=window.setTimeout(()=>wishMessage.classList.remove("show"),2400);
});
window.addEventListener("keydown",e=>{
  if(e.code==="Space"){e.preventDefault();snowButton.click();}
  if(e.key.toLowerCase()==="l")lightsButton.click();
  if(e.key.toLowerCase()==="r"){bursts.splice(0).forEach(b=>{magicLayer.removeChild(b.g);b.g.destroy();});burst(735,390);}
});
