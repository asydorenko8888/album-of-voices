import {NextResponse} from 'next/server';
import {sql} from '@/lib/db';
import {dbReady} from '@/lib/albums';
export async function POST(req:Request){
 const {email,language='en'}=await req.json().catch(()=>({}));
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email||''))
  return NextResponse.json({error:'invalid_email'},{status:400});
 if(!dbReady()) return NextResponse.json({ok:true,stored:false,note:'DATABASE_URL not set'});
 await sql!`INSERT INTO waitlist(email,language) VALUES(${email.toLowerCase()},${language==='ua'?'ua':'en'})
  ON CONFLICT(email) DO NOTHING`;
 return NextResponse.json({ok:true,stored:true});
}
