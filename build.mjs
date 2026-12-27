import fs from 'node:fs'
const files=[]
for(const id of ['first-commit','prompt-to-placement','studio-hour','lowkey-co-op','hackathon-prototype','meet-your-dot']){
 const dir='public/gallery/'+id
 fs.mkdirSync(dir,{recursive:true})
 for(const file of fs.readdirSync(dir)){
   if(/^[a-z0-9_-]+\.(webp|jpe?g|png|avif)$/i.test(file))files.push(id+'/'+file)
 }
}
fs.writeFileSync('public/albums.js','window.albumFiles='+JSON.stringify(files.sort().reverse())+';\n')
for(const file of ['app.js','index.html','gallery.js','entrance.webp','style.css','campus-leads.webp','logo.svg',...Array.from({length:6},(_,i)=>'art'+i+'.webp')])fs.accessSync('public/'+file)
console.log('Bundled photos:',files.length)
