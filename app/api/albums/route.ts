import {NextResponse} from 'next/server';
import {sql} from '@/lib/db';
import {currentUser,slugify,dbReady} from '@/lib/albums';
import {TEMPLATES} from '@/lib/templates';
export async function GET(req:Request){
 if(!dbReady()) return NextResponse.json({albums:[],note:'DATABASE_URL not set'});
 const mine=new URL(req.url).searchParams.get('mine');
 if(mine){
  const user=await currentUser();
  if(!user) return NextResponse.json({error:'sign_in_required'},{status:401});
  const rows=await sql!`SELECT id,slug,title,subtitle,template,access,status,language,subscription_ends_at,created_at
   FROM albums WHERE owner_id=${user.id} AND deleted_at IS NULL ORDER BY created_at DESC`;
  return NextResponse.json({albums:rows});
 }
 const rows=await sql!`SELECT slug,title,template,access,status FROM albums
  WHERE access='public' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 50`;
 return NextResponse.json({albums:rows});
}
export async function POST(req:Request){
 if(!dbReady()) return NextResponse.json({error:'DATABASE_URL not set'},{status:501});
 const user=await currentUser();
 if(!user) return NextResponse.json({error:'sign_in_required'},{status:401});
 const {title,template='memorial',language='en'}=await req.json().catch(()=>({}));
 if(!title?.trim()) return NextResponse.json({error:'title_required'},{status:400});
 if(!TEMPLATES.some(t=>t.id===template)) return NextResponse.json({error:'unknown_template'},{status:400});
 // Album starts read_only; Stripe webhook flips it active after $39 + subscription.
 // Viewing/export work from day one; adding opens after payment (trust rule).
 const base=slugify(title);
 for(let i=0;i<5;i++){
  const slug=i?`${base}-${Math.random().toString(36).slice(2,7)}`:base;
  try{
   const rows=await sql!`INSERT INTO albums(owner_id,template,slug,title,language,status)
    VALUES(${user.id},${template},${slug},${title.trim()},${language==='ua'?'ua':'en'},'read_only')
    RETURNING id,slug,title,template,access,status,language`;
   return NextResponse.json({album:rows[0]},{status:201});
  }catch(e:any){ if(!String(e.message).includes('slug')) throw e; }
 }
 return NextResponse.json({error:'slug_conflict'},{status:409});
}
