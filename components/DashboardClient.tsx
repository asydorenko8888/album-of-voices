'use client';
import {useCallback,useEffect,useState} from 'react';
import {TEMPLATES} from '@/lib/templates';
type Album={id:string;slug:string;title:string;template:string;access:string;status:string};
export default function DashboardClient(){
 const [albums,setAlbums]=useState<Album[]>([]); const [msg,setMsg]=useState('');
 const [title,setTitle]=useState(''); const [template,setTemplate]=useState('memorial');
 const [language,setLanguage]=useState('en');
 const load=useCallback(async()=>{
  const r=await fetch('/api/albums?mine=1');
  if(r.status===401){setMsg('sign_in');return;}
  const d=await r.json(); setAlbums(d.albums||[]);
  if(d.note) setMsg(d.note);
 },[]);
 useEffect(()=>{load();},[load]);
 async function create(e:React.FormEvent){ e.preventDefault();
  const r=await fetch('/api/albums',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({title,template,language})});
  const d=await r.json();
  if(r.ok) location.href=`/editor/${d.album.id}`;
  else setMsg(d.error||'Could not create album');
 }
 return <main style={{padding:24,maxWidth:900,margin:'0 auto'}}>
  <h1>My albums</h1>
  <p>Limits this month per album: 50 photos · 5 videos up to 3 min · 10 audio · unlimited text.
   Album is never deleted for non-payment — it becomes read-only.</p>
  {msg==='sign_in'
   ?<p><a href='/api/auth/signin'>Sign in with Google or GitHub</a> to create your album.</p>
   :msg&&<p role='status'>{msg}</p>}
  <form onSubmit={create} style={{display:'grid',gap:10,maxWidth:480}}>
   <label>Album title <input required value={title} onChange={e=>setTitle(e.target.value)}
    placeholder='e.g. In memory of…' style={{width:'100%',padding:10}}/></label>
   <label>Template <select value={template} onChange={e=>setTemplate(e.target.value)}>
    {TEMPLATES.map(t=><option key={t.id} value={t.id}>{t.en}</option>)}</select></label>
   <label>Language <select value={language} onChange={e=>setLanguage(e.target.value)}>
    <option value='en'>English</option><option value='ua'>Українська</option></select></label>
   <button type='submit' style={{padding:12}}>Create album — then pay $39 + $29/year or $3/month</button>
  </form>
  <h2>Your albums</h2>
  <ul>{albums.map(a=><li key={a.id}><a href={`/editor/${a.id}`}>{a.title}</a>
   {' '}({a.template}, {a.access}, {a.status}) · <a href={`/a/${a.slug}`}>view</a></li>)}</ul>
  <p><a href='/api/auth/signout'>Sign out</a></p>
 </main>;
}
