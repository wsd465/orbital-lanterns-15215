import * as T from '../vendor/three.module.mjs';
const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl2',{antialias:true,alpha:false});
if(!gl)throw Error('WebGL 2 required');
const ren=new T.WebGLRenderer({canvas,context:gl,antialias:true});
ren.setPixelRatio(Math.min(devicePixelRatio,2));
ren.debug.onShaderError=()=>{throw Error('shader compile failed')};
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1056/388,.1,3000),ray=new T.Raycaster();
scene.background=new T.Color(0x15243b);
scene.add(new T.HemisphereLight(0xfff3d9,0x7699d9,2.1));
const sun=new T.DirectionalLight(0xffeed7,2.6);sun.position.set(300,500,300);scene.add(sun);
function mesh(geo,col,x,y,z,parent=scene){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,flatShading:true,roughness:.86}));
 m.position.set(x,y,z);parent.add(m);return m
}
const box=(x,y,z,w,h,d,c,g)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,g);
const cone=(x,y,z,r,h,c,g)=>mesh(new T.ConeGeometry(r,h,7),c,x,y,z,g);
const orb=(x,y,z,r,c,g)=>mesh(new T.IcosahedronGeometry(r,0),c,x,y,z,g);
function resize(){const b=canvas.getBoundingClientRect();ren.setSize(b.width,b.height,false);cam.aspect=b.width/b.height;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
function cast(u,v){
 ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),cam);
 return ray
}
function begin(draw){
 ren.compile(scene,cam);
 window.inspect3D=()=>({revision:T.REVISION,webgl:gl.getParameter(gl.VERSION),camera:cam.position.toArray(),quaternion:cam.quaternion.toArray(),objects:scene.children.map(o=>[o.type,...o.position.toArray()]),programs:ren.info.programs.length});
 install(s=>{draw(s);ren.render(scene,cam)});
 let last=performance.now();function animate(t){frame(Math.min(.1,(t-last)/1000));last=t;requestAnimationFrame(animate)}requestAnimationFrame(animate);
}


cam.position.set(0,660,154);cam.lookAt(0,0,0);
scene.background=new T.Color(0x0d192b);
const height=z=>z?70:20;
for(let j=0;j<80;j++)orb(j*53%1100-550,-45,j*137%420-210,1+j%3,0xa7c0ea);
for(let i=-5;i<5;i++)for(let j=-2;j<2;j++)box(i*102+51,-14,j*95+47,99,19,92,(i+j)%2?0x233955:0x2a4464);
for(const k of [-1,1])for(let x=-480;x<500;x+=55)box(x,0,k*180,38,9,5,0xd79555);
box(302,38,-98,340,16,96,0x483f7f);
for(let i=0;i<5;i++)box(170+i*65,49,-54,41,6,5,0xc396f5);
for(let i=0;i<3;i++)mesh(new T.CylinderGeometry(62-i*11,65-i*11,7,24),[0x406788,0x93dadc,0x28425a][i],-28,1+i*7,0);
const ship=new T.Group();scene.add(ship);box(0,0,0,50,17,25,0x69dfce,ship);
for(const z of [-16,16])box(-10,0,z,40,11,12,0xf5f0c1,ship);
orb(7,8,0,13,0x27567a,ship);
const gun=box(0,0,0,48,6,6,0xfce99c);
const targets=initial('lesson').targets.map((t,i)=>{
 const g=new T.Group();scene.add(g);const col=[0xffbd3f,0xffbd3f,0x4eb1ff,0xc68bff,0xc68bff][i];
 mesh(new T.CylinderGeometry(26,24,9,14),0x132336,0,-9,0,g);
 mesh(new T.TorusGeometry(24,3,7,26),col,0,0,0,g).rotation.x=Math.PI/2;
 orb(0,4,0,16,col,g);return g
});
const beam=box(0,0,0,1,4,3,0xffde68);
pointer(canvas,(u,v)=>{
 const r=cast(u,v),s=game.view(),hit=r.intersectObjects(targets.filter((g,i)=>g.visible&&s.targets[i].z===s.z),true)[0];
 if(hit){const obj=hit.object.parent;return [obj.position.x+528,obj.position.z+194]}
 const p=r.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-height(s.z)),new T.Vector3());
 return p?[p.x+528,p.z+194]:null
});
begin(s=>{
 ship.position.set(s.x-528,height(s.z),s.y-194);ship.rotation.y=-s.heading;
 const angle=Math.atan2(s.aim[1]-s.y,s.aim[0]-s.x);
 gun.position.copy(ship.position);gun.position.y+=10;gun.rotation.y=-angle;gun.translateX(23);
 targets.forEach((g,i)=>{const t=s.targets[i];g.visible=!!t.hp;g.position.set(t.x-528,height(t.z),t.y-194);g.rotation.y=s.frame*.035});
 beam.visible=!!s.beam;
 if(s.beam){
  const dx=s.last[0]-s.x,dz=s.last[1]-s.y;
  beam.position.copy(ship.position);beam.position.x+=dx/2;beam.position.z+=dz/2;
  beam.scale.x=Math.hypot(dx,dz);beam.rotation.y=-Math.atan2(dz,dx)
 }
});
