import * as THREE from "three";

export function createThreeScene(host, onTreeClick) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x08182c, 0.035);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 2.8, 11.8);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  host.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xa8d5ff, 0x17210f, 2.0));
  const key = new THREE.DirectionalLight(0xffe0a3, 3.4);
  key.position.set(-4, 8, 5); scene.add(key);
  const rim = new THREE.PointLight(0x4d9dff, 32, 18);
  rim.position.set(3, 3, -3); scene.add(rim);
  const warm = new THREE.PointLight(0xffa83d, 18, 9);
  warm.position.set(0, 1.2, 2); scene.add(warm);

  const tree = new THREE.Group(); scene.add(tree);
  const green = [0x0c563d,0x126747,0x0b4937,0x1b7650];
  for (let tier=0;tier<5;tier++) {
    const h=1.5, radius=1.25-tier*.12;
    const geo=new THREE.ConeGeometry(radius,h,8,1);
    const mat=new THREE.MeshStandardMaterial({color:green[tier%green.length],roughness:.86,metalness:.04,flatShading:true});
    const layer=new THREE.Mesh(geo,mat); layer.position.y=.25+tier*.82; tree.add(layer);
  }
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.19,.25,.9,7),new THREE.MeshStandardMaterial({color:0x80502f,roughness:1}));
  trunk.position.y=-.25; tree.add(trunk);
  const starShape=new THREE.Shape(); const spikes=5;
  for(let i=0;i<spikes*2;i++){const a=Math.PI/2+i*Math.PI/spikes,r=i%2===0?.42:.19;const x=Math.cos(a)*r,y=Math.sin(a)*r;i===0?starShape.moveTo(x,y):starShape.lineTo(x,y)}
  starShape.closePath();
  const star=new THREE.Mesh(new THREE.ExtrudeGeometry(starShape,{depth:.09,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.035,bevelThickness:.035}),new THREE.MeshStandardMaterial({color:0xffd36b,emissive:0xffa91b,emissiveIntensity:1.8,metalness:.55,roughness:.25}));
  star.position.set(0,4.55,0); tree.add(star);

  const ornaments=new THREE.Group(); tree.add(ornaments);
  const colors=[0xff526a,0xffd166,0x68d7ff,0xe8a5ff,0xfff0c2];
  for(let i=0;i<54;i++){
    const y=.2+Math.random()*3.85, maxR=1.2*(1-y/5.1), a=Math.random()*Math.PI*2;
    const r=maxR*(.72+Math.random()*.25);
    const ball=new THREE.Mesh(new THREE.SphereGeometry(.055+Math.random()*.035,8,8),new THREE.MeshStandardMaterial({color:colors[i%colors.length],emissive:colors[i%colors.length],emissiveIntensity:1.3,roughness:.25,metalness:.2}));
    ball.position.set(Math.cos(a)*r,y,Math.sin(a)*r); ornaments.add(ball);
  }
  const garlands=new THREE.Group(); tree.add(garlands);
  for(let t=0;t<4;t++){
    const pts=[];for(let i=0;i<=100;i++){const u=i/100,a=u*Math.PI*2*1.35+t*.8,y=.45+t*.86+u*.42,r=1.22*(1-y/5.1)+.03;pts.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r))}
    const curve=new THREE.CatmullRomCurve3(pts);
    garlands.add(new THREE.Mesh(new THREE.TubeGeometry(curve,100,.018,5,false),new THREE.MeshStandardMaterial({color:0xd9a84e,metalness:.7,roughness:.3,emissive:0x7b3d12,emissiveIntensity:.25})));
  }

  const gifts=new THREE.Group();scene.add(gifts);
  const giftColors=[0x9d2338,0xd1a64f,0x1b6952];
  for(let i=0;i<5;i++){
    const w=.65+Math.random()*.3,h=.48+Math.random()*.24,d=.55+Math.random()*.25;
    const box=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:giftColors[i%3],roughness:.5,metalness:.12}));
    const x=(i-2)*.8;box.position.set(x,-.95+(h/2),.35);gifts.add(box);
    const ribbon=new THREE.Mesh(new THREE.BoxGeometry(.09,h+.02,d+.02),new THREE.MeshStandardMaterial({color:0xf5d27c,metalness:.45,roughness:.3}));
    ribbon.position.copy(box.position);gifts.add(ribbon);
  }

  const ground=new THREE.Mesh(new THREE.CircleGeometry(4.8,64),new THREE.MeshStandardMaterial({color:0xe6f2fa,roughness:1}));
  ground.rotation.x=-Math.PI/2;ground.position.y=-1.22;scene.add(ground);
  const snow=new THREE.Mesh(new THREE.SphereGeometry(5,48,32,0,Math.PI*2,0,Math.PI/2),new THREE.MeshPhysicalMaterial({color:0xa9cce0,transparent:true,opacity:.055,roughness:.12,metalness:.1,side:THREE.DoubleSide}));
  snow.position.y=-1.2;scene.add(snow);

  const clickable=new THREE.Mesh(new THREE.SphereGeometry(2.25,16,16),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
  clickable.position.y=1.6;tree.add(clickable);
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  renderer.domElement.addEventListener("pointerdown",e=>{const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);raycaster.setFromCamera(pointer,camera);if(raycaster.intersectObject(clickable).length)onTreeClick?.()});
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};new ResizeObserver(resize).observe(host);resize();
  return {scene,camera,renderer,tree,star,ornaments,gifts,render(t){tree.rotation.y=Math.sin(t*.16)*.08;star.rotation.y=Math.sin(t*1.2)*.18;star.scale.setScalar(1+Math.sin(t*2.3)*.035);gifts.position.y=Math.sin(t*1.7)*.035;renderer.render(scene,camera)}};
}