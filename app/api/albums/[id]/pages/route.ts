import {NextResponse} from 'next/server';
import {sql} from '@/lib/db';
import {currentUser,getAlbumForOwner,listPages,currentUsage,bumpUsage,dbReady} from '@/lib/albums';
import {canAdd} from '@/lib/limits';
const TYPES=['photo','video','living_photo','audio','text','gallery'];
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 if(!dbReady()) return NextResponse.json({pages:[]});
 const user=await currentUser(); if(!user) return NextResponse.json({error:'sign_in_required'},{status:401});
 if(!await getAlbumForOwner(id,user.id)) return NextResponse.json({error:'not_found'},{status:404});
 return NextResponse.json({pages:await listPages(id)});
}
export async function POST(req:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 if(!dbReady()) return NextResponse.json({error:'DATABASE_URL not set'},{status:501});
 const user=await currentUser(); if(!user) return NextResponse.json({error:'sign_in_required'},{status:401});
 const album=await getAlbumForOwner(id,user.id);
 if(!album) return NextResponse.json({error:'not_found'},{status:404});
 const b=await req.json().catch(()=>({}));
 if(!TYPES.includes(b.type)) return NextResponse.json({error:'unknown_type'},{status:400});
 if((b.type==='video'||b.type==='living_photo')&&b.duration_seconds>180)
  return NextResponse.json({error:'video_over_3_minutes'},{status:400});
 const kind=b.type==='text'||b.type==='gallery'?'text':b.type==='living_photo'?'video':b.type;
 const check=canAdd(kind,await currentUsage(id),album.status);
 if(!check.ok) return NextResponse.json(check,{status:402});
 const pos=await sql!`SELECT COALESCE(MAX(position),-1)+1 AS p FROM pages WHERE album_id=${id}`;
 const rows=await sql!`INSERT INTO pages(album_id,position,type,title,body,r2_key,mime_type,duration_seconds,created_by)
  VALUES(${id},${pos[0].p},${b.type},${b.title||null},${b.body||null},${b.r2_key||null},
  ${b.mime_type||null},${b.duration_seconds||null},${user.id}) RETURNING *`;
 await bumpUsage(id,b.type);
 return NextResponse.json({page:rows[0]},{status:201});
}
