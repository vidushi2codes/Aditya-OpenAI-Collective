;(()=>{
 const cards=[...document.querySelectorAll('#projects li')]
 const viewer=document.querySelector('#projectViewer')
 const [close,previous,next]=viewer.querySelectorAll('button')
 const screen=viewer.querySelector('.pvFrame'),visit=viewer.querySelector('a')
 let index=0,origin
 function display(i){
  index=(i+cards.length)%cards.length
  const card=cards[index],img=new Image()
  img.src='project-'+index+'.jpg'
  img.alt=card.querySelector('a').firstChild.textContent+' homepage'
  img.loading='eager'
  screen.replaceChildren(img)
  visit.href=card.querySelector('a').href
  viewer.querySelector('#pvName').textContent=card.querySelector('a').firstChild.textContent
  viewer.querySelector('#pvCount').textContent=String(index+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0')
  if(!viewer.open)viewer.showModal()
 }
 cards.forEach((card,i)=>card.querySelector('button').onclick=()=>display(i))
 previous.onclick=()=>display(index-1)
 next.onclick=()=>display(index+1)
 close.onclick=()=>viewer.close()
 viewer.onkeydown=e=>{
  if(e.key==='ArrowLeft')previous.click()
  if(e.key==='ArrowRight')next.click()
 }
 viewer.onclick=e=>{
  const b=viewer.getBoundingClientRect()
  if(e.target===viewer&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))viewer.close()
 }
 screen.onpointerdown=e=>{if(e.isPrimary){origin=[e.clientX,e.clientY];screen.setPointerCapture(e.pointerId)}}
 screen.onpointercancel=()=>origin=null
 screen.onpointerup=e=>{
  if(!origin||!e.isPrimary)return
  const dx=e.clientX-origin[0],dy=e.clientY-origin[1]
  if(Math.abs(dx)>Math.max(42,Math.abs(dy)*1.3))display(index+(dx<0?1:-1))
  origin=null
 }
})()
