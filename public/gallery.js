(()=>{
const root=$('#gallery'), side=$('.albums aside'),viewer=$('#viewer'),input=$('#picker'), add=$('#addPhotos'),status=$('#progress')
let album,keys=[],files=[],index=0,edit=false,ready=false,busy=false
const bundled=window.albumFiles||[],remote=new Map(),manage=$('#manage')
let token=''
const headers=()=>token?{Authorization:'Bearer '+token}:{}
const url=k=>remote.get(k)||'gallery/'+k
keys=[...bundled];ready=true
manage.onclick=async()=>{
 if(edit){token='';edit=false;manage.textContent='Manage photos';draw();return}
 const form=document.createElement('dialog')
 form.innerHTML='<form method="dialog" style="padding:24px"><label>Gallery admin key <input type="password" required autocomplete="current-password" style="display:block;padding:10px;margin:15px 0;width:100%"></label><button value="cancel" formnovalidate>Cancel</button><button class="btn" value="ok">Unlock</button></form>'
 document.body.append(form)
 form.onclose=()=>{if(form.returnValue==='ok'){token=form.querySelector('input').value.trim();load()}form.remove()}
 form.showModal()
}
side.innerHTML=['Workshop','Studio session'].map(type=>`<h4>${type}s</h4>`+events.map((e,i)=>({e,i})).sort((a,b)=>b.i>=4||a.i>=4?a.i-b.i:b.i-a.i).map(({e,i})=>e.type===type?`<a aria-label="${e.name}" href="#gallery/${e.id}"><img src="art${i}.webp" alt="">${e.short||e.name}</a>`:'').join('')).join('')
window.albumImages=id=>keys.filter(k=>k.startsWith(id+'/')).map(url)
 window.openAlbumPhoto=(id,n)=>{album=events.find(x=>x.id===id);draw();show(n)}
 function draw(){
 window.dispatchEvent(new Event('albumsupdated'))
 files=keys.filter(k=>k.startsWith(album.id+'/'))
 for(const link of side.querySelectorAll('a'))link.setAttribute('aria-current',link.hash==='#gallery/'+album.id)
 $('#albumTitle').textContent=album.name
 $('#details').textContent=album.date+(ready?' · '+files.length+' photo'+(files.length===1?'':'s'):'')
 add.hidden=!edit
 add.disabled=busy
 $('#photos').innerHTML=files.length?files.map((k,i)=>`<button data-index="${i}"><img loading="lazy" src="${url(k)}" alt="${album.name} photo ${i+1}"></button>`).join(''):`<div class="empty"><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="3" width="20" height="18" rx="3"/><circle cx="8" cy="9" r="2"/><path d="m3 18 5-5 4 4 5-6 5 6"/></svg>${ready?'No photos yet for '+album.name+'.':'Loading album…'}</div>`
}
function navigate(){
 const e=events.find(x=>location.hash==='#gallery/'+x.id)
 album=e||album||events[1]
 if(viewer.open)viewer.close()
 draw()
 if(e){
 $('nav a[href="#gallery"]').setAttribute('aria-current','page')
 root.scrollIntoView()
 }
}
addEventListener('hashchange',navigate)
navigate()
async function load(){
 $('#retry').hidden=true
 try{
 const r=await fetch('/api/photos',{cache:'no-store',headers:headers()})
 if(!r.ok)throw Error()
 const data=await r.json()
 remote.clear()
 for(const item of data.uploads)remote.set(item.key,encodeURI(item.url).replaceAll('"','%22'))
 keys=[...remote.keys(),...bundled.filter(k=>!data.hidden.includes(k))].sort().reverse()
 edit=data.edit;manage.hidden=!data.enabled
 manage.textContent=edit?'Lock gallery':'Manage photos'
 status.textContent=token&&!edit?'Incorrect admin key.':''
 if(!edit)token=''
 draw()
 }catch{draw();if(token){status.textContent='Could not connect to gallery storage.';$('#retry').hidden=false}}
}
if(location.protocol!=='file:')load()
async function convert(file){
 if(file.size>32*1024*1024||!/^image\/(jpeg|png|webp|avif)$/.test(file.type))throw Error()
 const image=await createImageBitmap(file)
 const ratio=Math.min(1,2400/Math.max(image.width,image.height))
 const c=document.createElement('canvas')
 c.width=Math.max(1,Math.round(image.width*ratio));c.height=Math.max(1,Math.round(image.height*ratio))
 c.getContext('2d').drawImage(image,0,0,c.width,c.height)
 image.close()
 const blob=await new Promise(resolve=>c.toBlob(resolve,'image/webp',.9))
 if(!blob||blob.size>4000000||blob.type!=='image/webp')throw Error()
 return blob
}
add.onclick=()=>input.click()
input.onchange=async()=>{
 const items=Array.from(input.files),dest=album
 input.value=''
 if(!items.length||busy)return
 busy=true;add.disabled=true
 let done=0
 for(const [i,file] of items.entries()){
 status.textContent='Uploading '+(i+1)+' of '+items.length+' to '+dest.name+'…'
 try{
 const r=await fetch('/api/photos?album='+dest.id,{method:'POST',headers:{...headers(),'Content-Type':'application/octet-stream'},body:await convert(file)})
 if(!r.ok)throw Error()
 const item=await r.json();remote.set(item.key,item.url);keys.unshift(item.key);done++;draw()
 }catch{}
 }
 busy=false;draw()
 status.textContent=done+' of '+items.length+' saved to '+dest.name+'.'+(done<items.length?' Retry failed uploads with JPG, PNG, WebP or AVIF files under 32 MB.':'')
}
function show(n){
 index=(n+files.length)%files.length
 const img=viewer.querySelector('img')
 img.src=url(files[index]);img.alt=album.name+' photo '+(index+1)
 $('#position').textContent=(index+1)+' / '+files.length
 $('#prev').disabled=$('#next').disabled=files.length===1
 $('#remove').hidden=!edit||busy
 if(!viewer.open)viewer.showModal()
}
$('#photos').onclick=e=>{const button=e.target.closest('button');if(button)show(Number(button.dataset.index))}
$('#prev').onclick=()=>show(index-1)
$('#next').onclick=()=>show(index+1)
viewer.onkeydown=e=>{if(e.key==='ArrowLeft')show(index-1);if(e.key==='ArrowRight')show(index+1)}
viewer.querySelector('.close').onclick=()=>viewer.close()
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
$('#remove').onclick=async()=>{
 if(!confirm((bundled.includes(files[index])?'Hide this bundled photo from ':'Permanently remove this upload from ')+album.name+'?'))return
 const k=files[index]
 viewer.close()
 try{
 const r=await fetch('/api/photos?key='+encodeURIComponent(k)+'&bundled='+(bundled.includes(k)?1:0),{method:'DELETE',headers:headers()})
 if(!r.ok)throw Error()
 keys=keys.filter(x=>x!==k);draw();status.textContent='Photo removed.'
 }catch{status.textContent='Couldn’t remove the photo. Please try again.'}
}
})()
