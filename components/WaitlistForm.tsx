'use client';
import {useState} from 'react';
export default function WaitlistForm({lang}:{lang:'en'|'ua'}){
 const ua=lang==='ua'; const [email,setEmail]=useState(''); const [msg,setMsg]=useState('');
 async function submit(e:React.FormEvent){ e.preventDefault();
  const r=await fetch('/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({email,language:lang})});
  setMsg(r.ok?(ua?'Дякуємо! Ви у списку.':'Thank you! You are on the list.')
             :(ua?'Перевірте email.':'Please check the email.'));
 }
 return <form onSubmit={submit} style={{display:'flex',gap:8,flexWrap:'wrap',margin:'16px 0'}}>
  <input type='email' required value={email} onChange={e=>setEmail(e.target.value)}
   placeholder='email@example.com' aria-label='Email' style={{padding:'12px 16px',fontSize:16,minWidth:240}}/>
  <button type='submit' style={{padding:'12px 20px',fontSize:16}}>{ua?'У список очікування':'Join the waitlist'}</button>
  {msg&&<span role='status'>{msg}</span>}</form>;
}
