import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
const $=s=>document.querySelector(s),hero=$('.hero'),stage=$('#studio'),canvas=stage.querySelector('canvas')
function setup(){
 const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-6,6,5,-5,.1,100)
 r.setPixelRatio(Math.min(1.65,devicePixelRatio))
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 const gen=new T.PMREMGenerator(r),room=new RoomEnvironment()
 scene.environment=gen.fromScene(room,.04).texture;scene.environmentIntensity=.8;gen.dispose();room.dispose()
 const sun=new T.DirectionalLight(0xfff9ee,2)
 sun.position.set(-4,10,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.1,far:36})
 sun.shadow.normalBias=.021;sun.shadow.bias=-.00025
 scene.add(sun,new T.HemisphereLight(0xfafcff,0x95bdff,.75))
 const mat=(color,metalness=.18,roughness=.28)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const light=color=>new T.MeshBasicMaterial({color})
 const ivory=mat(0xeef6ff),silver=mat(0xb7cbe5,.83,.24),steel=mat(0x4c7ca4,.68),ink=mat(0x173554,.4),blue=mat(0x1369eb,.35),orange=mat(0xe0925a,.25),hot=light(0xff9343),ice=light(0xa6ebff),white=light(0xffffff)
 const group=(parent=scene)=>{const g=new T.Group();parent.add(g);return g}
 const shapes=new Map()
 function box(p,m,x,y,z,w,h,d,b=.06){
  const k=[w,h,d,b].join()
  if(!shapes.has(k))shapes.set(k,b?new RoundedBoxGeometry(w,h,d,3,b):new T.BoxGeometry(w,h,d))
  const o=new T.Mesh(shapes.get(k),m);p.add(o);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=!m.isMeshBasicMaterial;return o
 }
 function panel(p,x,y,z,w,h,flat=false){
  const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*h/w)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  p.add(mesh);mesh.position.set(x,y,z);if(flat)mesh.rotation.x=-Math.PI/2
  return fn=>{let ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.save();ctx.scale(768/100,768/100);fn(ctx,100*h/w);ctx.restore();map.needsUpdate=true}
 }
 // Platform and inset build surface
 const base=group();base.position.x=-2
 box(base,ink,0,-.95,0,5.3,.59,5.25,.27)
 box(base,blue,0,-.67,0,5.52,.63,5.45,.31)
 for(let i=0;i<3;i++)box(base,i===1?white:ice,0,-.45+i*.065,0,5.55,.039,5.47,.018)
 box(base,ivory,0,-.185,0,5.65,.37,5.57,.18)
 box(base,silver,0,0,0,5.29,.065,5.23,.03)
 box(base,ivory,0,.043,0,5.16,.07,5.1,.035)
 panel(base,0,.081,0,4.94,4.88,true)((c,h)=>{c.fillStyle='#7796b8';for(let y=2;y<h;y+=2)for(let x=2;x<99;x+=2)c.fillRect(x,y,.26,.26)})
 box(base,steel,0,.115,0,2.24,.11,4.19,.055)
 box(base,ink,0,.17,0,2.16,.09,4.12,.043)
 for(let i=0;i<3;i++)box(base,i===0?hot:ice,-1.95+i*.26,-.71,2.734,.16,.061,.02,.01)
 panel(base,1.15,-.7,2.735,2.15,.33)((c,h)=>{c.font='bold 10px sans-serif';c.fillStyle='white';c.fillText('A D I T Y A   /   A I',4,12)})
 // Backlit studio display
 const display=group(base);display.position.set(-.12,1.95,-2.51)
 for(let x of [-1.69,1.69])box(display,silver,x,-1.16,0,.16,1.55,.17)
 box(display,silver,0,0,0,5.1,1.83,.24,.12)
 box(display,ink,0,0,.10,5,1.72,.13,.065)
 const screen=panel(display,0,0,.17,4.65,1.46)
 let state=-1
 function message(n){
  if(n===state)return;state=n
  screen((c,h)=>{
   c.fillStyle='#97cfff';c.font='bold 4px sans-serif';c.fillText('S T U D E N T   S T U D I O',4,7.5)
   c.fillStyle='#fff';c.font='bold 10px sans-serif';c.fillText(['Idea + AI','Building…','Project ready'][n],4,21)
   for(let i=0;i<3;i++){c.fillStyle=i<=n?'#ff9e59':'#446482';c.fillRect(4+i*31,26,29,1.3)}
   c.fillStyle='#ffa758';c.font='bold 10px sans-serif';c.fillText(['✦','•••','✓'][n],82,20)
  })
 }
 // Moving slats, rails and scanner
 box(scene,ink,3.44,-.14,0,5.31,.42,2.5,.12)
 const slats=Array.from({length:19},()=>box(scene,steel,0,.121,0,.265,.15,2.19,.032))
 for(const z of [-1.18,1.18]){
  box(scene,silver,3.43,.092,z,5.52,.38,.17)
  box(scene,hot,3.45,.152,z*1.08,5.21,.045,.022,.01)
 }
 const gate=group();gate.position.x=3.6
 for(const z of [-1.39,1.39]){
  box(gate,blue,0,.17,z,1.62,2.73,.44,.2)
  box(gate,silver,0,.18,z,1.68,2.3,.45,.11)
  box(gate,ink,0,.18,z,1.71,2.15,.46,.1)
  box(gate,hot,0,.29,z*.823,1.44,2.16,.044,.02)
 }
 box(gate,ivory,0,1.52,0,1.9,.55,3.4,.23)
 box(gate,blue,0,1.8,0,1.47,.08,2.87,.04)
 panel(gate,0,1.846,0,1.22,1.22,true)((c)=>{c.fillStyle='white';c.font='bold 46px monospace';c.textAlign='center';c.fillText('</>',50,65)})
 for(let j=0;j<5;j++)box(gate,j===0?hot:ice,-.48+.24*j,1.52,1.7,.14,.06,.02,.01)
 const scan=new T.PointLight(0xff8839,0,3);scan.position.set(3.3,1,.4);scene.add(scan)
 const shade=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.17}));shade.receiveShadow=true;shade.rotation.x=-Math.PI/2;shade.position.y=-1.3;scene.add(shade)
 function tile(color,glow,paint){
  const p=group()
  box(p,ink,0,.172,0,1.73,.33,1.73,.16)
  box(p,glow,0,.295,0,1.72,.057,1.72,.028)
  box(p,color,0,.358,0,1.75,.14,1.75,.069)
  for(let i=-1;i<=1;i++)box(p,white,i*.17,.161,.868,.076,.07,.033,.015)
  const face=panel(p,0,.431,0,1.44,1.44,true);face(paint);return p
 }
 const idea=tile(orange,hot,c=>{
  c.strokeStyle='white';c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(50,41,22,2.25,7.17);c.lineTo(60,69);c.lineTo(40,69);c.closePath();c.stroke()
  c.beginPath();c.moveTo(44,79);c.lineTo(56,79);c.stroke()
  for(let a=0;a<=Math.PI;a+=Math.PI/4){c.beginPath();for(const l of [30,36])c.lineTo(50+l*Math.cos(a),41-l*Math.sin(a));c.stroke()}
 })
 const ai=tile(blue,ice,c=>{c.fillStyle='white';c.font='bold 50px sans-serif';c.textAlign='center';c.fillText('AI',50,68)})
 const result=tile(ivory,ice,c=>{c.fillStyle='#1369eb';c.font='bold 43px monospace';c.textAlign='center';c.fillText('</>',50,63)})
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const smooth=x=>x*x*(3-2*x),step=(t,a,b)=>smooth(Math.max(0,Math.min(1,(t-a)/(b-a))))
 let elapsed=0,last=0,visible=false,frame=0,paused=reduced.matches,aspect=1
 function pose(t){
  const s=(a,b)=>step(t,a,b),arrive=s(.2,1.55),lift=s(2.2,3.1),stack=s(2.75,4),drop=s(3.85,4.6)
  const run=s(5,10.2),x=-2+7.12*run,reset=s(11.7,13.5),out=s(11,12)
  idea.position.set(x,.216+1.15*(1-arrive),.99*(1-stack))
  ai.position.set(x,.216+1.85*(1-s(.52,1.93))+1.43*lift-1.002*drop,-.99*(1-stack))
  ai.rotation.y=Math.PI*2*stack;idea.rotation.y=-.47*(1-arrive)
  idea.scale.setScalar((1-out)*(.001+.999*s(0,.8))+reset*.001)
  ai.scale.setScalar(.001+.999*s(.28,1))
  result.position.copy(ai.position);result.scale.setScalar(1-out)
  ai.visible=x<3.65;result.visible=!ai.visible
  if(t>11.7)idea.visible=false;else idea.visible=true
  message(t>=11.95?0:x>3.65?2:t>2.15?1:0)
  scan.intensity=6*Math.exp(-Math.pow((x-3.4)/1.24,2))
  slats.forEach((m,i)=>m.position.x=.85+((i*.28+run*7.12)%5.32))
  const follow=s(4.85,10.22)-reset,focus=-1.62+5.65*follow
  const yaw=.73-.23*s(0,4.4)+.28*follow+.23*reset
  const aim=1.02-.67*follow
  cam.position.set(focus+16*Math.sin(yaw),aim+10.7+1.8*stack-1.8*reset,16*Math.cos(yaw));cam.lookAt(focus,aim,0)
  const f=Math.max(4.14,4.95/aspect)+.58*(s(4,6.6)-s(7.1,9.9))-.46*follow
  Object.assign(cam,{left:-f*aspect,right:f*aspect,top:f,bottom:-f});cam.updateProjectionMatrix()
  r.render(scene,cam)
 }
 function schedule(){if(!frame&&visible&&!stage.inert&&!document.hidden)frame=requestAnimationFrame(tick)}
 function tick(now){
  frame=0;if(!visible||stage.inert||document.hidden)return
  if(last&&!paused)elapsed+=Math.min(.25,(now-last)/1000)
  last=now;pose(elapsed%13.5);if(!paused)schedule()
 }
 function resize(){r.setSize(canvas.clientWidth,canvas.clientHeight,false);aspect=canvas.clientWidth/canvas.clientHeight;schedule()}
 const play=$('#studioPlay')
 function update(){play.textContent=paused?'▷  Play':'Ⅱ  Pause';last=0;schedule()}
 play.onclick=()=>{paused=!paused;update()}
 reduced.onchange=()=>{paused=reduced.matches;update()}
 $('#replay').onclick=()=>{elapsed=0;paused=false;update()}
 function sync(){stage.inert=!hero.classList.contains('at-campus');last=0;schedule()}
 new MutationObserver(sync).observe(hero,{attributes:true,attributeFilter:['class']})
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;schedule()}).observe(stage)
 document.addEventListener('visibilitychange',sync)
 new ResizeObserver(resize).observe(canvas)
 if(paused)elapsed=2
 resize();sync();update();hero.classList.add('has-studio')
 canvas.addEventListener('webglcontextlost',()=>{visible=false;videoFallback()},{once:true})
}
try{setup()}catch(e){videoFallback()}

function videoFallback(){
 const video=document.createElement('video'),media=matchMedia('(prefers-reduced-motion: reduce)')
 const play=$('#studioPlay')
 let paused=media.matches,onscreen=false
 video.muted=true;video.loop=true;video.playsInline=true;video.preload='metadata'
 video.setAttribute('aria-label',canvas.getAttribute('aria-label'))
 video.src='studio.mp4'
 canvas.replaceWith(video)
 function sync(){
  stage.inert=!hero.classList.contains('at-campus')
  play.textContent=paused?'▷ Play':'Ⅱ Pause'
  if(stage.inert||paused||!onscreen||document.hidden)video.pause()
  else video.play().catch(e=>{if(e.name==='NotAllowedError'){paused=true;sync()}})
 }
 video.onloadedmetadata=()=>{if(paused)video.currentTime=2}
 video.onerror=()=>hero.classList.remove('has-studio')
 play.onclick=()=>{paused=!paused;sync()}
 $('#replay').onclick=()=>{video.currentTime=0;paused=false;sync()}
 media.onchange=()=>{paused=media.matches;sync()}
 new IntersectionObserver(([e])=>{onscreen=e.isIntersecting;sync()}).observe(video)
 new MutationObserver(sync).observe(hero,{attributes:true,attributeFilter:['class']})
 document.addEventListener('visibilitychange',sync)
 hero.classList.add('has-studio');sync()
}
