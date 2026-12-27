import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const hall=document.querySelector('#hall')
const titles=[3,2,1,0,4,5].map(i=>({...events[i],i}))
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
function openMuseum(){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'})
 const canvas=renderer.domElement
 canvas.setAttribute('aria-hidden','true')
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.05,55)
 const gallery=new T.Group();scene.add(gallery)
 const TAU=2*Math.PI,step=TAU/12,R=9.33
 const palette=['#155fca','#b45327','#214984','#984e2e','#214984','#984e2e']
 const basic=color=>new T.MeshBasicMaterial({color}),mats=new Map()
 const material=m=>{
  if(typeof m==='object')return m
  if(!mats.has(m))mats.set(m,new T.MeshStandardMaterial({color:m,roughness:.54,metalness:.18}))
  return mats.get(m)
 }
 function paint(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const ctx=c.getContext('2d');fn(ctx,w,h)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  return new T.MeshBasicMaterial({map})
 }
 function mesh(group,g,m,x,y,z){
  const part=new T.Mesh(g,material(m));group.add(part);part.position.set(x,y,z);return part
 }
 const box=(group,x,y,z,w,h,d,m)=>mesh(group,new T.BoxGeometry(w,h,d),m,x,y,z)
 const plane=(group,x,y,z,w,h,m)=>mesh(group,new T.PlaneGeometry(w,h),m,x,y,z)
 const cylinder=(g,x,y,z,r,h,m)=>mesh(g,new T.CylinderGeometry(r,r,h,24),m,x,y,z)
 function gradient(c,w,h,colors){
  const gr=c.createLinearGradient(0,0,0,h);colors.forEach(([t,col])=>gr.addColorStop(t,col));c.fillStyle=gr;c.fillRect(0,0,w,h)
 }
 function glow(c,x,y,r,col){
  const gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'transparent');c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function grain(c,w,h,n){
  let seed=43
  function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
  for(let i=0;i<n;i++){c.fillStyle=i%2?'#20160914':'#ffffff2a';c.fillRect(rand()*w,rand()*h,1+rand()*2,1)}
 }
 const plaster=paint(1024,1024,(c,w,h)=>{
  gradient(c,w,h,[[0,'#8c8179'],[.09,'#cabfb1'],[.35,'#eee7d9'],[.8,'#d9d2c6'],[1,'#9c8e7c']])
  glow(c,512,205,475,'#fff6dce8')
  for(let x of [36,988]){glow(c,x,520,175,'#54433741');glow(c,x,830,240,'#432a152f')}
  c.shadowColor='#342110ac';c.shadowBlur=28;c.shadowOffsetY=19;c.fillStyle='#624832';c.fillRect(271,245,482,601)
  grain(c,w,h,80000)
 })
 const floor=paint(2048,2048,(c,w,h)=>{
  c.fillStyle='#bdb5a9';c.fillRect(0,0,w,h)
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){c.fillStyle=['#d7cfc2','#d6cec0','#d4ccbf'][(i*5+j*7)%3];c.fillRect(i*128,j*128,127,127)}
  grain(c,w,h,240000)
  c.translate(1024,1024)
  for(let i=0;i<12;i++){c.rotate(step);glow(c,0,-808,184,'#fff6daa8');glow(c,212,-849,92,'#452e1c80')}
  for(const [r,width,col] of [[739,2,'#a8784f'],[729,3,'#f9f1e3'],[705,32,'#29508b'],[681,2,'#fdf2d4'],[660,2,'#8c633c']]){
    c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle=col;c.lineWidth=width;c.stroke()
  }
  for(let i=0;i<240;i++){c.rotate(TAU/240);c.fillStyle='#efdfbf';c.fillRect(0,-716,1,i%5?7:16)}
 })
 plane(gallery,0,0,0,21,21,floor).rotation.x=-Math.PI/2
 const ceiling=basic(0xebe4d9),gold=0xbc8554,nut=0x855339,navy=0x1a2e49,warm=basic(0xfff5cd),metal=0x334660
 box(gallery,0,5.18,0,22,.1,22,ceiling)
 for(let k=0;k<3;k++){
  const ring=mesh(gallery,new T.TorusGeometry(7.7+k*.17,k===1?.056:.036,8,160),k===1?warm:gold,0,4.6,0)
  ring.rotation.x=Math.PI/2
 }
 const lamps=paint(256,256,c=>glow(c,128,128,126,'#ffdfa587'));lamps.transparent=true;lamps.depthWrite=false;lamps.blending=T.AdditiveBlending
 const graphics=titles.map((e,j)=>paint(900,1120,(c,w,h)=>{
  c.fillStyle='#fffaf0';c.fillRect(0,0,w,h)
  c.fillStyle=palette[j];c.font='bold 25px sans-serif';c.fillText('A D I T Y A   /   S T U D E N T   C O L L E C T I V E',50,77)
  c.fillRect(50,113,800,3);c.font='bold 36px sans-serif';c.textAlign='right';c.fillText('0'+(j+1),846,79)
  c.textAlign='left';c.font='bold 28px sans-serif';c.fillText((e.label||e.type).toUpperCase()+'    /    '+e.date.toUpperCase(),50,915)
  c.font='bold 84px sans-serif';c.fillText(e.short||e.name,46,1034,807)
 }))
 const labels=titles.map((e,i)=>paint(420,255,c=>{
  c.fillStyle='#eee7d9';c.fillRect(0,0,420,255);c.fillStyle='#192e46'
  c.font='bold 76px sans-serif';c.fillText('0'+(i+1),32,94)
  c.font='bold 29px sans-serif';c.fillText((e.label||e.type).toUpperCase(),32,162);c.font='26px sans-serif';c.fillText(e.date,32,211)
 }))
 const wood=paint(256,512,(c,w,h)=>{c.fillStyle='#a46c43';c.fillRect(0,0,w,h);for(let i=0;i<256;i++){c.fillStyle='rgba(69,31,9,'+(.12+.08*Math.sin(i*37))+')';c.fillRect(i,0,1,h)}})
 const targets=[]
 for(let i=0;i<12;i++){
  const j=i%titles.length,arm=new T.Group(),g=new T.Group();gallery.add(arm);arm.rotation.y=-step*i;arm.add(g);g.position.z=-R
  plane(g,0,2.55,0,5.01,5.1,plaster)
  box(g,0,.1,.055,5,.2,.11,navy);box(g,0,.215,.06,5,.025,.12,gold)
  box(g,0,4.81,.1,5,.48,.28,navy);box(g,0,4.56,.13,5,.036,.27,warm)
  for(let k=-2;k<=2;k++)box(g,k*.935,5.04,1.95,.07,.17,4.4,nut)
  for(let k=-3;k<3;k++)box(g,2.49+k*.075,2.41,.111,.052,4.55,.2,wood)
  box(g,2.45,2.44,.223,.041,4.17,.057,warm)
  box(g,2.46,.27,.14,.61,.54,.45,navy)
  box(g,2.46,.53,.14,.63,.044,.46,gold)
  box(g,2.46,4.42,.14,.63,.26,.46,navy)
  box(g,0,2.34,.084,2.49,3.08,.16,nut)
  box(g,0,2.34,.169,2.43,3.02,.055,gold)
  box(g,0,2.34,.204,2.38,2.97,.03,navy)
  const frame=plane(g,0,2.34,.222,2.31,2.89,graphics[j]);frame.userData.exhibit=j;targets.push(frame)
  box(g,1.67,1.68,.03,.625,.385,.065,nut)
  plane(g,1.67,1.68,.067,.614,.372,labels[j])
  for(const x of [-.84,.84]){
   cylinder(g,x,4.89,1.04,.022,.48,gold)
   const spot=cylinder(g,x,4.55,1.04,.115,.31,metal);spot.rotation.x=.47
   cylinder(g,x,4.4,.96,.09,.03,warm).rotation.x=.47
   plane(g,x,4.37,.965,.6,.6,lamps)
  }
  for(const x of [-1.55,1.55]){
   cylinder(g,x,.046,1.12,.158,.09,navy);cylinder(g,x,.452,1.12,.028,.82,gold)
   mesh(g,new T.SphereGeometry(.058,12,8),gold,x,.882,1.12)
  }
  const rope=new T.CatmullRomCurve3([new T.Vector3(-1.55,.84,1.12),new T.Vector3(0,.51,1.12),new T.Vector3(1.55,.84,1.12)])
  mesh(g,new T.TubeGeometry(rope,24,.026,6,false),navy,0,0,0)
 }
 // Batch the permanent architecture while keeping the picture surfaces pickable.
 scene.updateMatrixWorld(true)
 const batches=new Map()
 gallery.traverse(o=>{if(o.isMesh&&!targets.includes(o)){if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(o)}})
 for(const [m,list] of batches){
  const geo=list.map(o=>{o.removeFromParent();return o.geometry.applyMatrix4(o.matrixWorld)})
  gallery.add(new T.Mesh(mergeGeometries(geo),m))
 }
 scene.add(new T.HemisphereLight(0xfff8f1,0xc6dbff,2.1))
 const sun=new T.DirectionalLight(0xffe1b8,2.1);sun.position.set(4,8,4);scene.add(sun)
 let pos=0,start=0,end=0,then=0,raf=0,tilt=0,desired=0,seen=false
 const ray=new T.Raycaster(),mouse=new T.Vector2()
 function request(){if(seen&&!raf)raf=requestAnimationFrame(draw)}
 function draw(t){
  raf=0;if(!seen)return
  const u=reduce.matches?1:Math.min(1,Math.max(0,(t-then)/940))
  pos=start+(end-start)*u*u*u*(10+u*(-15+6*u))
  tilt+=(desired-tilt)*.13
  gallery.rotation.y=step*pos
  const narrow=camera.aspect<1.14
  camera.position.set(tilt,2.28,(narrow?-2.5:-3.04)+Math.sin(u*Math.PI)*.56)
  camera.lookAt(0,2.29,-9.33)
  renderer.render(scene,camera)
  if(u<1||Math.abs(tilt-desired)>.001)request()
 }
 function resize(){
  const w=hall.clientWidth,h=hall.clientHeight
  if(!w||!h)return
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(w,h,false)
  camera.aspect=w/h;camera.fov=Math.max(44,Math.min(74,2*Math.atan(1.66/(6*camera.aspect))*180/Math.PI));camera.updateProjectionMatrix();request()
 }
 function pick(e){
  const b=canvas.getBoundingClientRect()
  mouse.set((e.clientX-b.left)/b.width*2-1,1-2*(e.clientY-b.top)/b.height)
  ray.setFromCamera(mouse,camera)
  return ray.intersectObjects(targets,false)[0]?.object.userData.exhibit
 }
 canvas.onpointermove=e=>{canvas.style.cursor=pick(e)!=null?'pointer':'grab';if(!reduce.matches&&e.pointerType==='mouse'){desired=mouse.x*.29;request()}}
 canvas.onpointerleave=()=>{desired=0;request()}
 canvas.onclick=e=>{const i=pick(e);if(i!=null)hall.dispatchEvent(new CustomEvent('chooseposter',{detail:i}))}
 const set=i=>{const d=((i-end)%titles.length+titles.length)%titles.length;if(!d)return;start=pos;end+=d>titles.length/2?d-titles.length:d;then=performance.now();request()}
 hall.addEventListener('movegallery',e=>set(e.detail))
 set(Number(hall.querySelector('#exhibits').style.getPropertyValue('--active'))||0)
 canvas.onwebglcontextlost=()=>hall.classList.remove('built')
 hall.prepend(canvas)
 new ResizeObserver(resize).observe(hall)
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;request()}).observe(hall)
 resize()
 Promise.all(titles.map(async(e,i)=>{
  const image=new Image();image.src='art'+e.i+'.webp';await image.decode()
  const c=graphics[i].map.image.getContext('2d'),s=Math.min(image.width/800,image.height/689)
  c.drawImage(image,(image.width-800*s)/2,(image.height-689*s)/2,800*s,689*s,50,150,800,689);graphics[i].map.needsUpdate=true
 })).then(()=>{hall.classList.add('built');resize();request()}).catch(()=>canvas.remove())
}
try{openMuseum()}catch(e){console.warn('Using the poster rail',e)}
