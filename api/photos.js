import {list,put,del} from '@vercel/blob'
import {timingSafeEqual,createHash,randomUUID} from 'node:crypto'
const album=/^(first-commit|prompt-to-placement|studio-hour|lowkey-co-op|hackathon-prototype|meet-your-dot)$/
const valid=k=>typeof k==='string'&&album.test(k.split('/')[0])&&/^[a-z-]+\/[a-z0-9_-]+\.(webp|jpg|jpeg|png|avif)$/i.test(k)
const hash=s=>createHash('sha256').update(s).digest()
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 const secret=process.env.GALLERY_ADMIN_KEY||''
 const enabled=!!process.env.BLOB_READ_WRITE_TOKEN && secret.length>=32
 const edit=enabled&&timingSafeEqual(hash(req.headers.authorization||''),hash('Bearer '+secret))
 try{
 if(req.method==='GET'){
  const uploads=[],hidden=[]
  if(process.env.BLOB_READ_WRITE_TOKEN){
   let cursor
   do{
    const result=await list({prefix:'collective/',cursor})
    for(const b of result.blobs){
     const key=b.pathname.slice('collective/'.length)
     if(key.startsWith('hidden/')&&valid(key.slice(7)))hidden.push(key.slice(7))
     else if(valid(key)&&new URL(b.url).protocol==='https:')uploads.push({key,url:b.url})
    }
    cursor=result.hasMore?result.cursor:undefined
   }while(cursor)
  }
  return res.json({enabled,edit,uploads,hidden})
 }
 if(!edit)return res.status(403).end()
 if(req.method==='POST'){
  const id=req.query.album
  if(typeof id!=='string'||!album.test(id)||req.headers['content-type']!=='application/octet-stream')return res.status(400).end()
  let data=req.body
  if(!Buffer.isBuffer(data)){
   let size=0,parts=[]
   for await(const part of req){size+=part.length;if(size>4000000)return res.status(413).end();parts.push(part)}
   data=Buffer.concat(parts)
  }
  if(data.length>4000000||data.length<20||data.toString('ascii',0,4)!=='RIFF'||data.toString('ascii',8,15)!=='WEBPVP8')return res.status(400).end()
  const key=id+'/'+Date.now()+'-'+randomUUID()+'.webp'
  const blob=await put('collective/'+key,data,{access:'public',contentType:'image/webp',addRandomSuffix:false})
  return res.json({key,url:blob.url})
 }
 if(req.method==='DELETE'){
  const key=req.query.key
  if(!valid(key))return res.status(400).end()
  if(req.query.bundled==='1')await put('collective/hidden/'+key,'hidden',{access:'public',addRandomSuffix:false,allowOverwrite:true,contentType:'text/plain'})
  else await del('collective/'+key)
  return res.status(204).end()
 }
 return res.status(405).end()
 }catch{return res.status(503).json({error:'Gallery storage unavailable'})}
}
