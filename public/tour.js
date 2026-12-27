;(()=>{
const q=s=>document.querySelector(s),room=q('#tourRoom'),hall=q('#hall'),wall=q('#exhibits'),panel=q('#tourInfo')
const items=[3,2,1,0,4,5].map(i=>({...events[i],art:'art'+i+'.webp'}))

let current=0,down,dragged=false
const art=(e,i)=>'<div class="print" style="--accent:'+(['#1369eb','#a14d20','#184b7b','#906855','#184b7b','#906855'][i])+'"><div class="imprint"><img src="logo.svg" alt=""> ADITYA UNIVERSITY <b>0'+(i+1)+'</b></div><img class="tourArt" src="'+e.art+'" alt=""><div class="printCaption"><span>'+(e.label||e.type)+' · '+e.date+'</span><strong>'+(e.short||e.name)+'</strong></div></div>'
// A continuous gallery rail with an extra bay on either end.
wall.innerHTML=[items.length-1,...items.keys(),0].map((i,j)=>'<div class="bay" style="--slot:'+(j-1)+'"><div class="lightCone"></div><div class="lamp"></div><button tabindex="-1" data-exhibit="'+i+'" aria-label="Explore '+items[i].name+'">'+art(items[i],i)+'</button><div class="cast"></div><div class="wallLabel"><b>0'+(i+1)+'</b> / 06</div></div>').join('')
const dots=q('#tourDots')
dots.innerHTML=items.map((e,i)=>'<button aria-label="Go to '+e.name+'" data-go="'+i+'">0'+(i+1)+'</button>').join('')
function paint(){
 const e=items[current]
 hall.dispatchEvent(new CustomEvent('movegallery',{detail:current}))
 wall.style.setProperty('--active',current)
 q('#tourTitle').textContent=e.short||e.name; q('#tourCount').textContent=(e.label||e.type)+' · '+e.date

 Array.from(dots.children).forEach((b,i)=>b.setAttribute('aria-current',i===current?'true':'false'))
 Array.from(wall.children).forEach((b,i)=>{b.classList.toggle('selected',i-1===current);b.querySelector('button').tabIndex=i-1===current?0:-1})
}
function go(index){current=(index+items.length)%items.length;paint()}

const expand=q('#exitTour')
let expanded=false
const fullscreen=document.createElement('dialog')
fullscreen.id='galleryFull'
fullscreen.setAttribute('aria-label','Expanded campus gallery')
document.body.append(fullscreen)
function toggle(){
 expanded=!expanded
 room.classList.toggle('expanded',expanded)
 if(expanded){fullscreen.append(room);fullscreen.showModal()}
 else{fullscreen.close();q('#tour').append(room)}
 expand.textContent=expanded?'↙  Collapse':'⛶  Expand'
 expand.setAttribute('aria-label',expanded?'Collapse gallery':'Expand gallery')
 expand.focus({preventScroll:true})
}
expand.onclick=toggle
fullscreen.oncancel=e=>{e.preventDefault();toggle()}
hall.addEventListener('chooseposter',e=>{if(!dragged){go(e.detail);inspect()}})
function photos(){
 if(!panel.open)return
 const e=items[current],urls=window.albumImages(e.id)
 q('#tourPhotos').innerHTML=urls.map((url,i)=>'<button data-frame="'+i+'"><img alt="'+e.name+' photo '+(i+1)+'" src="'+url+'"></button>').join('')
 q('#tourPhotoCount').textContent=urls.length?urls.length+' photos':'Photo album'
 if(!urls.length)q('#tourPhotos').innerHTML='<p>Photos will appear here when available.</p>'
}
function inspect(){
 const e=items[current]
 panel.innerHTML='<button id="tourBack" aria-label="Close event">×</button><section class="story"><div class="tourMeta">'+(e.label||e.type)+' · '+e.date+'</div><h2 id="exhibitName">'+e.name+'</h2><strong>'+e.time+' IST</strong><p class="venue">'+e.venue+'</p><p>'+e.summary+'</p><p class="byline">Hosted by '+(e.id==='studio-hour'?'Anurag Nayak':'Apoorva Koche and Anurag Nayak')+'</p><dl><dt>Participants</dt><dd>'+(e.attendance??(e.going?e.guests+' RSVPs · Attendance pending':e.guests+' went · Luma'))+'</dd><dt>Best participant</dt><dd>'+(e.winner||'Not announced')+'</dd><dt>Creation</dt><dd>'+(e.project?'<a target="_blank" rel="noopener" href="'+e.project+'">View creation ↗</a>':'Link pending')+'</dd></dl><a href="https://luma.com/'+e.luma+'" target="_blank" rel="noopener">View on Luma ↗</a></section><section class="albumGrid"><h3 id="tourPhotoCount"></h3><div id="tourPhotos"></div></section>'
 panel.showModal()
 photos();panel.scrollTop=0
 q('#tourBack').onclick=()=>panel.close()
}
panel.onclick=e=>{
 if(e.target===panel&&e.clientX!==0){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}
 const b=e.target.closest('[data-frame]')
 if(b)window.openAlbumPhoto(items[current].id,+b.dataset.frame)
}
function route(){
 if(panel.open)panel.close()
 if(expanded)toggle()
 const path=location.hash.split('/')
 if(path[0]==='#tour'&&path[1]){
  const index=items.findIndex(e=>e.id===path[1])
  if(index>=0){go(index);q('#tour').scrollIntoView();inspect()}
 }
}
q('#tourNext').onclick=()=>go(current+1)
q('#tourPrev').onclick=()=>go(current-1)
q('#inspect').onclick=inspect
room.onkeydown=e=>{
 if(panel.open)return
 if(e.key==='Enter'&&e.target===hall){inspect();return}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(current+(e.key==='ArrowRight'?1:-1))}
}
room.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return

 if(b.dataset.go!=null)go(+b.dataset.go)
 if(b.dataset.exhibit!=null&&(!dragged||e.detail===0)){const i=+b.dataset.exhibit;go(i);inspect()}
})
hall.onpointerdown=e=>{down=e.clientX;dragged=false}
hall.onpointerup=e=>{if(down==null)return;let dx=e.clientX-down;down=null;if(Math.abs(dx)>36){dragged=true;go(current+(dx<0?1:-1))}}
hall.onpointercancel=()=>down=null
addEventListener('albumsupdated',photos)
addEventListener('hashchange',route)
paint();route()
})()
