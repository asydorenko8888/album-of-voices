'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import QrShare from './QrShare';
import {compressPhoto,mediaDuration} from '@/lib/compress';
type Page={id:string;position:number;type:string;title:string|null;body:string|null;r2_key:string|null};
type Album={id:string;slug:string;title:string;subtitle:string|null;access:string;status:string;template:string};
export default function EditorClient({albumId}:{albumId:string}){
 const [album,setAlbum]=useState<Album|null>(null);
 const [pages,setPages]=useState<Page[]>([]);
 const [usage,setUsage]=useState<any>(null);
 const [msg,setMsg]=useState(''); const [text,setText]=useState(''); const [title,setTitle]=useState('');
 const [recording,setRecording]=useState(false);
 const recRef=useRef<MediaRecorder|null>(null); const chunks=useRef<Blob[]>([]);
 const load=useCallback(async()=>{
  const r=await fetch(`/api/albums/${albumId}`);
  if(!r.ok){setMsg(r.status===401?'Sign in first: /api/auth/signin':'Album not found or database not set yet.');return;}
  const d=await r.json(); setAlbum(d.album); setPages(d.pages); setUsage(d.usage);
 },[albumId]);
 useEffect(()=>{load();},[load]);
 const readOnly=album?.status==='read_only';
 async function uploadFile(kind:string,file:File,duration?:number){
  const up=await fetch('/api/upload',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({albumId,kind,filename:file.name,contentType:file.type,durationSeconds:duration})});
  const d=await up.json();
  if(!up.ok){setMsg(d.error||'Upload not available yet');return null;}
  const put=await fetch(d.url,{method:'PUT',headers:{'Content-Type':file.type},body:file});
  if(!put.ok){setMsg('Upload to storage failed');return null;}
  return d.key as string;
 }
 async function addPage(body:any){
  const r=await fetch(`/api/albums/${albumId}/pages`,{method:'POST',
   headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const d=await r.json();
  if(!r.ok){setMsg(d.reason==='limit'?'Monthly limit reached — buy a pack below.':d.error||'Could not add page');return;}
  setMsg(''); load();
 }
 async function onFile(kind:'photo'|'video'|'audio',f:File|null){
  if(!f) return;
  const duration=kind==='photo'?undefined:await mediaDuration(f);
  if(kind==='video'&&(duration||0)>180){setMsg('Video over 3 minutes');return;}
  const file=kind==='photo'?await compressPhoto(f):f;
  const key=await uploadFile(kind,file,duration);
  if(key) addPage({type:kind,r2_key:key,mime_type:file.type,duration_seconds:duration,title:title||null});
 }
 async function toggleRecord(){
  if(recording){recRef.current?.stop();setRecording(false);return;}
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:true});
   const rec=new MediaRecorder(stream); chunks.current=[];
   rec.ondataavailable=e=>chunks.current.push(e.data);
   rec.onstop=async()=>{
    stream.getTracks().forEach(t=>t.stop());
    const blob=new Blob(chunks.current,{type:rec.mimeType||'audio/webm'});
    const ext=(rec.mimeType||'').includes('mp4')?'m4a':'webm';
    const file=new File([blob],`voice-${Date.now()}.${ext}`,{type:blob.type});
    const key=await uploadFile('audio',file);
    if(key) addPage({type:'audio',r2_key:key,mime_type:file.type,title:title||'Voice'});
   };
   recRef.current=rec; rec.start(); setRecording(true);
  }catch{ setMsg('Microphone permission denied'); }
 }
 async function move(i:number,dir:number){
  const next=[...pages]; const j=i+dir;
  if(j<0||j>=next.length) return;
  [next[i],next[j]]=[next[j],next[i]]; setPages(next);
  await fetch(`/api/albums/${albumId}/reorder`,{method:'POST',
   headers:{'Content-Type':'application/json'},body:JSON.stringify({order:next.map(p=>p.id)})});
 }
 async function del(id:string){
  await fetch(`/api/albums/${albumId}/pages/${id}`,{method:'DELETE'}); load();
 }
 async function saveAlbum(patch:any){
  const r=await fetch(`/api/albums/${albumId}`,{method:'PATCH',
   headers:{'Content-Type':'application/json'},body:JSON.stringify(patch)});
  if(r.ok) load();
 }
 async function checkout(body:any){
  const r=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({albumId,...body})});
  const d=await r.json();
  if(d.url) location.href=d.url; else setMsg(d.note||d.error||'Checkout not available yet');
 }
 if(!album) return <main style={{padding:24}}><h1>Album editor</h1><p>{msg||'Loading…'}</p></main>;
 const shareUrl=`${location.origin}/a/${album.slug}`;
 return <main style={{padding:24,maxWidth:900,margin:'0 auto'}}>
  <h1>{album.title}</h1>
  <p>Status: <strong>{album.status}</strong> · Template: {album.template} ·
   This month: {usage?.photos||0}/50 photos · {usage?.videos||0}/5 videos · {usage?.audios||0}/10 audio</p>
  {readOnly&&<p style={{background:'#fff3cd',padding:12}}>Read-only: viewing and export work,
   adding opens after payment/renewal. Your album is never deleted for non-payment.</p>}
  {msg&&<p role='status' style={{background:'#fdecea',padding:12}}>{msg}</p>}
  <section><h2>Album settings</h2>
   <label>Title <input defaultValue={album.title} onBlur={e=>saveAlbum({title:e.target.value})}/></label>{' '}
   <label>Access <select value={album.access} onChange={e=>saveAlbum({access:e.target.value})}>
    <option value='private'>Private</option><option value='link'>Anyone with link</option>
    <option value='public'>Public</option></select></label></section>
  <section><h2>Add a page</h2>
   <input placeholder='Page title (optional)' value={title} onChange={e=>setTitle(e.target.value)}/>
   <div style={{display:'flex',gap:12,flexWrap:'wrap',margin:'12px 0'}}>
    <label>Photo <input type='file' accept='image/*' disabled={readOnly}
     onChange={e=>onFile('photo',e.target.files?.[0]||null)}/></label>
    <label>Video ≤3 min <input type='file' accept='video/*' disabled={readOnly}
     onChange={e=>onFile('video',e.target.files?.[0]||null)}/></label>
    <label>Audio <input type='file' accept='audio/*' disabled={readOnly}
     onChange={e=>onFile('audio',e.target.files?.[0]||null)}/></label>
    <button disabled={readOnly} onClick={toggleRecord}>{recording?'Stop recording':'Record voice'}</button>
   </div>
   <textarea rows={4} style={{width:'100%'}} placeholder='Write a text page…'
    value={text} onChange={e=>setText(e.target.value)}/>
   <button disabled={readOnly||!text.trim()}
    onClick={()=>{addPage({type:'text',title:title||null,body:text});setText('');}}>Add text page</button>
  </section>
  <section><h2>Pages ({pages.length})</h2>
   <ol>{pages.map((p,i)=><li key={p.id} style={{margin:'8px 0'}}>
    <strong>{p.type}</strong> {p.title||''} {p.body?`— ${p.body.slice(0,80)}`:''} {p.r2_key||''}{' '}
    <button disabled={readOnly} onClick={()=>move(i,-1)}>↑</button>
    <button disabled={readOnly} onClick={()=>move(i,1)}>↓</button>
    <button disabled={readOnly} onClick={()=>del(p.id)}>Delete</button></li>)}</ol></section>
  <section><h2>Share & export</h2>
   <QrShare url={shareUrl} label='Album QR code'/>
   <p><a href={`/api/export?albumId=${albumId}`}>Export archive (ZIP)</a> · <a href={shareUrl}>Open album</a></p></section>
  <section><h2>Payment</h2>
   <button onClick={()=>checkout({plan:'yearly'})}>Pay $39 + $29/year</button>{' '}
   <button onClick={()=>checkout({plan:'monthly'})}>Pay $39 + $3/month</button>{' '}
   <button onClick={()=>checkout({pack:'photo'})}>+50 photos $5</button>{' '}
   <button onClick={()=>checkout({pack:'video'})}>+5 videos $5</button>{' '}
   <button onClick={()=>checkout({pack:'audio'})}>+10 audio $3</button></section>
 </main>;
}
