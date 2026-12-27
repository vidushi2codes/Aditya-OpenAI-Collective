import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const q=s=>document.querySelector(s),hero=q('.hero'),host=q('#model'),canvas=host.querySelector('canvas')
function init(){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-7,7,6,-6,.1,100)
 const root=new T.Group();scene.add(root)
 const sky=new T.HemisphereLight(0xfffaff,0xc2dcff,1.85)
 const sun=new T.DirectionalLight(0xffefd9,2.25)
 sun.position.set(-6,12,7);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.5,far:35})
 sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.018;sun.shadow.bias=-.0002
 scene.add(sky,sun)
 const white=0xfff9ef, blue=0x1369eb,glass=0x36628b,dark=0x264365,orange=0xeb853d
 const parts=new Map()
 function mesh(g,c,x,y,z,group=root){
  if(!parts.has(c))parts.set(c,[])
  const m=new T.Mesh(g);m.position.set(x,y,z)
  group.add(m);parts.get(c).push(m);return m
 }
 function box(x,y,z,w,h,d,c,r=0,group=root){
  return mesh(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z,group)
 }
 function ball(x,y,z,w,h,d,c,group){
  const m=mesh(new T.SphereGeometry(1,16,12),c,x,y,z,group);m.scale.set(w,h,d);return m
 }
 function beam(a,b,r,c){
  const axis=new T.Vector3(...b).sub(new T.Vector3(...a))
  const m=mesh(new T.CylinderGeometry(r,r,axis.length(),10),c,...a)
  m.position.addScaledVector(axis,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
 }
 // Layered display base, street and paths
 box(0,-.4,0,10.4,.75,7.7,0x468bd6,.33)
 box(0,-.12,0,10.44,.32,7.74,white,.15)
 box(0,.045,0,10.35,.17,7.65,0x8cc7a2,.08)
 box(0,.14,2.84,10.34,.05,1.43,0x526884)
 for(let x=-4.9;x<5;x+=.78)box(x,.17,2.84,.4,.01,.045,white)
 box(0,.18,1.94,10.34,.11,.39,0xefe6d5)
 box(.6,.17,1.1,2.1,.1,1.8,0xefe6d5)
 for(let i=0;i<6;i++)box(1.15+i*.145,.173,2.84,.074,.01,1.25,white)
 // Window bands and angular structural fins
 box(-.1,2.09,-1.22,6.65,3.84,3.48,glass)
 for(let i=0;i<=5;i++){
  const y=.24+i*.76
  box(-.1,y,-1.22,6.95,.18,3.77,white,.025)
  if(i===5)break
  for(let j=0;j<12;j++){
   const x=-3.12+j*.55
   box(x,y+.38,-1.22,.065,.65,3.54,white)
   box(x+.24,y+.37,.534,.4,.51,.035,[0x5996c5,0x426e99,0x82b5db,glass][(i+j*3)%4])
  }
  for(let j=0;j<6;j++)box(-.1,y+.38,-2.85+j*.58,6.72,.65,.065,white)
 }
 for(const z of [.73,-3.15])for(let j=0;j<5;j++){
  const x=-3.4+j*1.65
  box(x,2.17,z,.26,4.03,.28,white)
  if(j<4)box(x+.82,2.17,z,.29,4.15,.31,white).rotation.z=(j%2?-1:1)*.347
 }
 for(const x of [-3.55,3.34])for(let i=0;i<2;i++){
  box(x,2.17,-2.19+i*1.94,.25,4.22,.32,white).rotation.x=(i?1:-1)*.395
 }
 box(-.1,4.12,-1.2,7.12,.23,4,white,.05)
 box(-.1,4.24,-1.2,6.73,.04,3.64,0xabc7d8)
 box(-1,4.43,-1.7,1.6,.4,1.15,white,.045)
 for(let i=0;i<5;i++)box(.45+i*.47,4.37,-1.48,.413,.05,1.31,0x4579a4).rotation.x=.18
 box(.6,.86,.76,1.45,1.38,.3,dark)
 box(.6,1.56,1.02,2.17,.16,.97,blue,.04)
 for(const x of [-.22,1.42])box(x,.9,1.36,.1,1.37,.1,white)
 // Palm fronds follow a curved rib
 function palm(x,z,h){
  beam([x,.1,z],[x,h,z],.075,0x946247)
  for(let i=0;i<9;i++){
   const a=i*2.4+h,up=i%2===0,L=up?.76:1
   const v=[]
   for(let k=0;k<=8;k++){
    const t=k/8,w=.16*Math.sin(t*Math.PI)
    for(let s of [-1,1])v.push(x+L*t*Math.cos(a)+s*w*Math.sin(a),h+Math.sin(t*Math.PI)*.32+(up?.23:-.26)*t,z+L*t*Math.sin(a)-s*w*Math.cos(a))
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3))
   const idx=[];for(let k=0;k<16;k+=2)idx.push(k,k+1,k+2,k+1,k+3,k+2)
   g.setIndex(idx);g.computeVertexNormals();mesh(g,up?0x3c9876:0x197564,0,0,0)
  }
 }
 for(let x of [-4.36,4.31])for(let i=0;i<3;i++)palm(x,1.1-i*1.93,2.25+i*.31)
 palm(2.93,1.23,2.05)
 for(let i=0;i<30;i++){
  const x=-4.85+i*.335
  if(x<-3.8||x>1.75)ball(x,.31,1.56,.31,.22+.09*Math.cos(i),.24,[0x358561,0x66ad72,0x267f69][i%3])
 }
 box(-2.15,.77,1.55,3.13,1.24,.38,0x906855,.075)
 box(-2.15,1.4,1.55,3.21,.09,.45,white,.025)
 const sign=document.createElement('canvas');sign.width=768;sign.height=256
 const ctx=sign.getContext('2d');ctx.fillStyle='#fffaf0';ctx.textAlign='center'
 ctx.font='bold 130px sans-serif';ctx.fillText('A D I T Y A',384,132)
 ctx.font='bold 58px sans-serif';ctx.fillText('U N I V E R S I T Y',384,217)
 const tex=new T.CanvasTexture(sign);tex.colorSpace=T.SRGBColorSpace
 const label=new T.Mesh(new T.PlaneGeometry(2.92,.98),new T.MeshBasicMaterial({map:tex,transparent:true}))
 label.position.set(-2.15,.76,1.75);root.add(label)
 for(let x of [-4.68,1.91,4.71]){
  beam([x,.23,1.97],[x,1.61,1.97],.036,dark);ball(x,1.67,1.97,.13,.13,.13,white)
 }
 // Miniature car
 box(3.48,.42,3.17,1.19,.34,.56,orange,.1)
 box(3.54,.64,3.17,.77,.29,.5,dark,.1)
 box(3.54,.786,3.17,.66,.065,.5,orange,.03)
 box(3.58,.64,3.17,.05,.28,.52,orange)
 for(const x of [3.1,3.86])for(const z of [2.9,3.44]){
  ball(x,.32,z,.15,.15,.07,dark);ball(x,.32,z,.066,.066,.079,white)
 }
 // Batch static surfaces by paint colour.
 for(const [c,objects] of parts){
  const geometries=objects.map(o=>{
   o.updateMatrix();root.remove(o)
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
   g.deleteAttribute('uv');return g.applyMatrix4(o.matrix)
  })
  const m=new T.Mesh(mergeGeometries(geometries),new T.MeshStandardMaterial({color:c,side:T.DoubleSide}))
  m.castShadow=m.receiveShadow=true;root.add(m)
 }
 const pin=new T.Group();scene.add(pin)
 const paint=new T.MeshStandardMaterial({color:0xff782d,roughness:.4})
 const ring=new T.Mesh(new T.TorusGeometry(.42,.16,14,48),paint);pin.add(ring)
 const tip=new T.Mesh(new T.ConeGeometry(.46,.72,32),paint);tip.rotation.z=Math.PI;tip.position.y=-.68;pin.add(tip)
 const center=new T.Mesh(new T.CircleGeometry(.29,36),new T.MeshBasicMaterial({color:0xfffaf2}));center.position.z=.08;pin.add(center)
 const media=matchMedia('(prefers-reduced-motion:reduce)')
 let target=.53,angle=target,drag,seen=false,frame,dirty=true
 function size(){
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return
  const a=w/h,f=Math.max(6.32,7.43/a)
  Object.assign(camera,{left:-a*f,right:a*f,top:f,bottom:-f})
  camera.updateProjectionMatrix();renderer.setSize(w,h,false);dirty=true;start()
 }
 function start(){if(!frame&&seen&&hero.classList.contains('at-campus'))frame=requestAnimationFrame(draw)}
 function draw(t){
  frame=0
  if(!seen||!hero.classList.contains('at-campus'))return
  angle+=(target-angle)*(media.matches?1:.17)
  const theta=angle+(media.matches||drag?0:.045*Math.sin(t*.00052))
  camera.position.set(18*Math.sin(theta),10.9,18*Math.cos(theta));camera.lookAt(0,1.89,0)
  pin.quaternion.copy(camera.quaternion);pin.position.set(0,5.92+(media.matches?0:.095*Math.sin(t*.002)),-1)
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=dirty;dirty=false
  renderer.render(scene,camera)
  if(!media.matches||Math.abs(target-angle)>.001)start()
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,a:angle}}
 canvas.onpointermove=e=>{if(drag){target=drag.a-(e.clientX-drag.x)*5/host.clientWidth;start()}}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){e.preventDefault();target=e.key==='Home'?.53:target+(e.key==='ArrowLeft'?-.25:.25);start()}}
 q('#homeView').onclick=()=>{target=.53;start()}
 const sync=()=>{host.inert=!hero.classList.contains('at-campus');start()}
 new MutationObserver(sync).observe(hero,{attributes:true,attributeFilter:['class']})
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;start()}).observe(host)
 new ResizeObserver(size).observe(host);media.onchange=start
 canvas.addEventListener('webglcontextlost',()=>hero.classList.remove('webgl'))
 size();sync();hero.classList.add('webgl')
}
try{init()}catch(error){console.warn('Using campus illustration',error)}
