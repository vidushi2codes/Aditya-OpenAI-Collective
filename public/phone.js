;(()=>{
const v=$('#studio video'),play=$('#studioPlay'),reduce=matchMedia('(prefers-reduced-motion:reduce)')
let stopped=reduce.matches,visible=true
function sync(){
 const hidden=!$('.hero').classList.contains('at-campus')
 $('#studio').inert=hidden
 play.textContent=stopped?'▷ Play':'Ⅱ Pause'
 if(hidden||stopped||!visible||document.hidden)v.pause()
 else v.play().catch(e=>{if(e.name!=='AbortError'){stopped=true;play.textContent='▷ Play'}})
}
play.onclick=()=>{stopped=!stopped;sync()}
$('#replay').onclick=()=>{v.currentTime=0;stopped=false;sync()}
new MutationObserver(sync).observe($('.hero'),{attributes:true,attributeFilter:['class']})
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(v)
document.addEventListener('visibilitychange',sync)
reduce.addEventListener('change',()=>{stopped=reduce.matches;sync()})
sync()
const desk=$('#desktop'),sheet=$('#sheet'),detail=$('#detail'),guide=$('#guide'),screen=$('#screen')
const clock=()=>$('#clock').textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})
clock();setInterval(clock,30000)
$('#apps').innerHTML=['Workshop','Studio session'].map(type=>'<section><h3>'+type+'s</h3><div>'+events.map((e,i)=>({e,i})).sort((a,b)=>b.i>=4||a.i>=4?a.i-b.i:b.i-a.i).map(({e,i})=>e.type===type?'<a aria-label="'+e.name+'" href="#event/'+e.id+'"><img src="art'+i+'.webp" alt="">'+(e.short||e.name)+'</a>':'').join('')+'</div></section>').join('')
let active=null,opening,origin='50% 50%',trigger
function images(){
 if(!active)return
 const urls=window.albumImages(active.id)
 $('#strip').innerHTML=urls.map((u,i)=>'<button data-photo="'+i+'"><img src="'+u+'" alt="'+active.name+' photo '+(i+1)+'"></button>').join('')||''
 $('#photoCount').textContent=urls.length?'Photos ('+urls.length+')':'Photos'
 const cover=$('#feature img')
 if(cover&&urls.length){cover.src=urls[0];cover.alt=active.name+' photo 1';$('#feature').disabled=false}
}
addEventListener('albumsupdated',images)
document.addEventListener('click',e=>{
 const a=e.target.closest('#desktop a')
 if(a){trigger=a;const b=a.getBoundingClientRect(),r=screen.getBoundingClientRect();origin=(b.left+b.width/2-r.left)+'px '+(b.top+30-r.top)+'px'}
 const photo=e.target.closest('[data-photo]')
 if(photo&&active)window.openAlbumPhoto(active.id,Number(photo.dataset.photo))
 if(e.target.closest('a[href="#events"]')&&location.hash==='#events')$('#events').scrollIntoView({block:'center'})
})
function render(initial=false){
 const hash=location.hash,team=hash==='#team',i=events.findIndex(e=>hash==='#event/'+e.id),e=events[i]
 const show=team||!!e,wasOpen=!sheet.hidden
 active=e
 document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',a.hash===(e?'#events':hash.split('/')[0]||'#home')?'page':'false'))
 if(show||hash==='#events'){
  const r=screen.getBoundingClientRect()
  if(r.top<0||r.bottom>innerHeight||initial)$('#device').scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'})
 }
 if(opening)opening.cancel()
 desk.inert=show;sheet.inert=!show;sheet.style.pointerEvents=show?"auto":"none"
 guide.innerHTML=show?
 '<span class="eyebrow">'+(team?'Our team':(e.label||e.type)+' · '+e.date)+'</span><h2>'+(team?'Campus leads':e.name)+'</h2>'+(team?'<p>Apoorva Koche and Anurag Nayak organise workshops and studio sessions at Aditya University.</p><a class="btn" href="https://luma.com/openai-collective-adityauniversity" target="_blank" rel="noopener">Join the collective ↗</a>':'<p>'+e.summary+'</p><button disabled id="feature" data-photo="0"><img src="art'+i+'.webp" alt="'+e.name+'"></button>'):
 '<span class="eyebrow">Student directory</span><h2>The campus <span>phone.</span></h2><p>Pick an app to revisit a workshop, see studio photos or meet the students running the Collective.</p><div class="counts"><div><b>04</b>Workshops</div><div><b>02</b>Studio sessions</div></div>'
 if(!reduce.matches)guide.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420})
 const small={transform:'scale(.12)',opacity:0,borderRadius:'70px'},large={transform:'scale(1)',opacity:1,borderRadius:'0'}
 sheet.style.transformOrigin=origin
 if(show){
  sheet.hidden=false
  detail.innerHTML=team?
   '<h2>Campus leads</h2><img class="portrait" src="campus-leads.webp" alt="Anurag and Apoorva at the Student Collective"><div class="leads">Anurag Nayak <small>Campus Lead</small></div><div class="leads">Apoorva Koche <small>Campus Lead</small></div>':
   '<small>'+(e.label||e.type)+'</small><h2>'+e.name+'</h2><strong>'+e.date+' · '+e.time+' IST</strong><p>'+e.venue+'</p><h3 id="photoCount">Photos</h3><div id="strip"></div><a href="#gallery/'+e.id+'">Open album ↗</a><p>'+e.summary+'</p><p>Hosted by '+(i===2?'Anurag Nayak':'Apoorva Koche and Anurag Nayak')+'</p><dl><dt>Participants</dt><dd>'+(e.attendance??(e.going?e.guests+' RSVPs · Attendance pending':e.guests+' went · Luma'))+'</dd><dt>Best participant</dt><dd>'+(e.winner||'Not announced')+'</dd><dt>Creation</dt><dd>'+(e.project?'<a href="'+e.project+'" target="_blank" rel="noopener">View creation</a>':'Link pending')+'</dd></dl><a href="https://luma.com/'+e.luma+'" target="_blank" rel="noopener">Event on Luma ↗</a>'
  detail.scrollTop=0;images()
  if(!reduce.matches)opening=sheet.animate([small,large],{duration:520,easing:'cubic-bezier(.19,1,.22,1)'})
  if(!initial)$('#back').focus({preventScroll:true})
 }else{
  const finish=()=>{sheet.hidden=true;if(hash==='#events'&&trigger)trigger.focus({preventScroll:true})}
  if(wasOpen&&!reduce.matches){opening=sheet.animate([large,small],{duration:270,easing:'ease-in'});opening.onfinish=finish}
  else finish()
 }
}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden&&!$('dialog:modal'))location.hash='events'})
addEventListener('hashchange',()=>render());render(true)
})()
