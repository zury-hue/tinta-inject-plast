/* Escena 6 · Del residuo al producto (transformación controlada por el scroll)
   ASSET SLOT: si ASSETS.residuoVideo existe (video Higgsfield residuo → producto), index.html lo usa en lugar de esta escena 3D. */
import * as THREE from 'three';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,seg=(p,a,b)=>clamp((p-a)/(b-a),0,1);

const section=document.getElementById('residuo');
const stage=document.getElementById('reStage');
const canvas=document.getElementById('gl2');
if(window.ASSETS&&window.ASSETS.residuoVideo){/* lo maneja index.html */}
else{
const mobile=innerWidth<=820;
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:!mobile});}catch(e){throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.NeutralToneMapping;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x0d0c0b);
const camera=new THREE.PerspectiveCamera(30,1,.1,100);
const keyL=new THREE.SpotLight(0xfff0dd,4.2,0,28*Math.PI/180,.8,0);keyL.position.set(-5,11,8);scene.add(keyL);
const rim=new THREE.DirectionalLight(0xbcd2ff,1.3);rim.position.set(6,5,-8);scene.add(rim);
scene.add(new THREE.HemisphereLight(0x8a8178,0x0d0c0b,.7));
/* halo en el piso */
(function(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(60,54,48,1)');g.addColorStop(1,'rgba(13,12,11,1)');x.fillStyle=g;x.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.CircleGeometry(9,48),new THREE.MeshBasicMaterial({map:t}));m.rotation.x=-Math.PI/2;scene.add(m)})();

const N=mobile?260:620;
const geo=new THREE.CylinderGeometry(.16,.16,.09,10);
const mat=new THREE.MeshStandardMaterial({roughness:.55,metalness:0,emissive:0xff5a1f,emissiveIntensity:0});
const inst=new THREE.InstancedMesh(geo,mat,N);scene.add(inst);
const pal=['#ece9e2','#d9d7cf','#b9bcb4','#8f9a90','#4f86b8','#c94a43','#e2b53a','#3a9470','#f1f1ee','#7b8fa6'];
const recycled=['#8b948a','#7d8a7e','#9aa197','#6f7a71','#a7aca2'];
const A=[],B=[],C=[],cA=[],cC=[],rot=[],nrm=[],scl=[];
const cTmp=new THREE.Color();
/* perfil del balde: radio inferior → superior */
const r0=1.05,r1=1.45,h=2.4;
for(let i=0;i<N;i++){
  /* montón */
  const u=Math.random(),ang=Math.random()*Math.PI*2,hh=Math.pow(Math.random(),1.6)*1.9;
  const rr=(1-hh/2)*2.3*Math.sqrt(u);
  A.push(new THREE.Vector3(Math.cos(ang)*rr,hh+.05,Math.sin(ang)*rr));
  /* masa fundida (esfera) */
  const k=i+.5,phi=Math.acos(1-2*k/N),tht=Math.PI*(1+Math.sqrt(5))*k;
  B.push(new THREE.Vector3(Math.cos(tht)*Math.sin(phi)*1.15,1.3+Math.cos(phi)*1.15,Math.sin(tht)*Math.sin(phi)*1.15));
  /* superficie del balde */
  const t=i/N;let p,n;
  if(t<.16){const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*r0;p=new THREE.Vector3(Math.cos(a)*r,.03,Math.sin(a)*r);n=new THREE.Vector3(0,1,0)}
  else{const y=Math.random()*h,a=Math.random()*Math.PI*2,r=lerp(r0,r1,y/h);p=new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);n=new THREE.Vector3(Math.cos(a),-(r1-r0)/h,Math.sin(a)).normalize()}
  C.push(p);nrm.push(n);
  cA.push(new THREE.Color(pal[i%pal.length]));
  cC.push(new THREE.Color(recycled[(Math.random()*recycled.length)|0]));
  rot.push(new THREE.Euler(Math.random()*6,Math.random()*6,Math.random()*6));
  scl.push(.7+Math.random()*.7);
}
/* el balde terminado: torno con textura moteada de reciclado */
const speck=(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle='#808b80';x.fillRect(0,0,512,256);
  const cs=['#5f6a61','#9aa398','#b7bcb2','#4e7a96','#a85a50','#c9a94a','#6b7e70'];
  for(let i=0;i<2600;i++){x.fillStyle=cs[(Math.random()*cs.length)|0];x.globalAlpha=.35+Math.random()*.5;const s=Math.random()*2.6+.4;x.fillRect(Math.random()*512,Math.random()*256,s,s)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
const prof=[new THREE.Vector2(0,0),new THREE.Vector2(r0,0),new THREE.Vector2(r1,h),new THREE.Vector2(r1+.1,h),new THREE.Vector2(r1+.1,h+.12),new THREE.Vector2(r1-.04,h+.12),new THREE.Vector2(r0-.06,.08),new THREE.Vector2(0,.08)];
const bucketMat=new THREE.MeshStandardMaterial({map:speck,roughness:.6,transparent:true,opacity:0,side:THREE.DoubleSide});
const bucket=new THREE.Mesh(new THREE.LatheGeometry(prof,72),bucketMat);scene.add(bucket);
const handle=new THREE.Mesh(new THREE.TorusGeometry(1.5,.045,8,48,Math.PI),bucketMat);handle.position.y=h+.05;handle.rotation.z=0;scene.add(handle);

const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),pos=new THREE.Vector3(),s3=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),e=new THREE.Euler();
let W=0,Hp=0,tp=0,cp=-1,dirty=true;
function resize(){W=stage.clientWidth;Hp=stage.clientHeight;renderer.setSize(W,Hp,false);camera.aspect=W/Hp;
  if(!mobile)camera.setViewOffset(W,Hp,-Math.round(W*.16),0,W,Hp);else camera.setViewOffset(W,Hp,0,-Math.round(Hp*.12),W,Hp);
  camera.updateProjectionMatrix();dirty=true}
addEventListener('resize',resize);
function readScroll(){const r=section.getBoundingClientRect();tp=clamp(-r.top/(r.height-innerHeight),0,1)}
addEventListener('scroll',readScroll,{passive:true});readScroll();
function update(){
  const p=cp;
  const crush=ease(seg(p,.12,.36)),melt=ease(seg(p,.30,.50)),form=ease(seg(p,.55,.80)),solid=ease(seg(p,.80,.92));
  const heat=Math.sin(Math.PI*seg(p,.32,.66));
  mat.emissiveIntensity=heat*.55;
  for(let i=0;i<N;i++){
    pos.copy(A[i]);
    const j=crush*(1-melt)*.35;pos.x+=Math.sin(i*12.9+p*40)*j;pos.y+=Math.cos(i*7.1+p*35)*j;
    pos.lerp(B[i],melt);pos.lerp(C[i],form);
    const sc=scl[i]*lerp(1,.62,crush)*lerp(1,1.15,form)*(1-solid*.98);
    if(form>.01){q.setFromUnitVectors(up,nrm[i]);const qr=new THREE.Quaternion().setFromEuler(e.set(rot[i].x*(1-form)*(1+crush*3),rot[i].y*(1-form),rot[i].z*(1-form)));q.slerp(qr,1-form)}
    else q.setFromEuler(e.set(rot[i].x+crush*3,rot[i].y+p*4,rot[i].z));
    s3.set(sc*lerp(1,1.4,form),sc,sc*lerp(1,1.4,form));
    m4.compose(pos,q,s3);inst.setMatrixAt(i,m4);
    cTmp.copy(cA[i]).lerp(cC[i],seg(p,.36,.6));inst.setColorAt(i,cTmp);
  }
  inst.instanceMatrix.needsUpdate=true;inst.instanceColor.needsUpdate=true;
  bucketMat.opacity=solid;bucket.visible=handle.visible=solid>0;
  const ry=p*1.4;bucket.rotation.y=handle.rotation.y=ry;inst.rotation.y=ry*.6;
  const d=lerp(mobile?11.5:9.5,mobile?14.5:13,form);const el=lerp(.42,.3,form);
  camera.position.set(Math.sin(.4)*d*Math.cos(el),1.4+Math.sin(el)*d,Math.cos(.4)*d*Math.cos(el));
  camera.lookAt(0,1.25,0);
  stage.style.setProperty('--prog',p.toFixed(3));
  document.querySelectorAll('[data-re]').forEach(c=>{c.classList.toggle('on',p>=+c.dataset.a&&p<+c.dataset.b)});
}
function loop(){
  const ncp=cp<0?tp:cp+(tp-cp)*.12;const moving=Math.abs(ncp-cp)>1e-5;cp=ncp;
  const r=section.getBoundingClientRect();
  if(r.bottom>0&&r.top<innerHeight&&(moving||dirty)){update();renderer.render(scene,camera);dirty=false}
  requestAnimationFrame(loop);
}
resize();requestAnimationFrame(loop);
window.__re={setP:v=>{tp=v;cp=v;dirty=true}};
}
