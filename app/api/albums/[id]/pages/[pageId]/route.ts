import {NextResponse} from 'next/server';
import {sql} from '@/lib/db';
import {currentUser,getAlbumForOwner,dbReady} from '@/lib/albums';
async function ctx(id:string){
 if(!dbReady()) return {err:NextResponse.json({error:'DATABASE_URL not set'},{status:501})};
 const user=await currentUser(); if(!user) return {err:NextResponse.json({error:'sign_in_required'},{status:401})};
 const album=await getAlbumForOwner(id,user.id);
 if(!album) return {err:NextResponse.json({error:'not_found'},{status:404})};
 if(album.status==='read_only') return {err:NextResponse.json({error:'read_only'},{status:402})};
 return {album};
}
export async function PATCH(req:Request,{params}:{params:Promise<{id:string;pageId:string}>}){
 const {id,pageId}=await params; const c=await ctx(id); if(c.err) return c.err;
 const b=await req.json().catch(()=>({}));
 const rows=await sql!`UPDATE pages SET title=COALESCE(${b.title??null},title),
  body=COALESCE(${b.body??null},body) WHERE id=${pageId} AND album_id=${id} RETURNING *`;
 if(!rows[0]) return NextResponse.json({error:'not_found'},{status:404});
 return NextResponse.json({page:rows[0]});
}
export async function DELETE(_:Request,{params}:{params:Promise<{id:string;pageId:string}>}){
 const {id,pageId}=await params; const c=await ctx(id); if(c.err) return c.err;
 await sql!`DELETE FROM pages WHERE id=${pageId} AND album_id=${id}`;
 // Renumber positions to keep UNIQUE(album_id,position) dense.
 const rows=await sql!`SELECT id FROM pages WHERE album_id=${id} ORDER BY position`;
 for(let i=0;i<rows.length;i++) await sql!`UPDATE pages SET position=${i+100000} WHERE id=${rows[i].id}`;
 for(let i=0;i<rows.length;i++) await sql!`UPDATE pages SET position=${i} WHERE id=${rows[i].id}`;
 return NextResponse.json({ok:true});
}
