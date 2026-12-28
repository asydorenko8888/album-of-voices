import {NextResponse} from 'next/server';
import {sql} from '@/lib/db';
import {currentUser,getAlbumForOwner,listPages,currentUsage,dbReady} from '@/lib/albums';
async function ctx(id:string){
 if(!dbReady()) return {err:NextResponse.json({error:'DATABASE_URL not set'},{status:501})};
 const user=await currentUser();
 if(!user) return {err:NextResponse.json({error:'sign_in_required'},{status:401})};
 const album=await getAlbumForOwner(id,user.id);
 if(!album) return {err:NextResponse.json({error:'not_found'},{status:404})};
 return {user,album};
}
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params; const c=await ctx(id); if(c.err) return c.err;
 return NextResponse.json({album:c.album,pages:await listPages(id),usage:await currentUsage(id)});
}
export async function PATCH(req:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params; const c=await ctx(id); if(c.err) return c.err;
 const b=await req.json().catch(()=>({}));
 const access=['private','link','public'].includes(b.access)?b.access:c.album!.access;
 const rows=await sql!`UPDATE albums SET title=${b.title?.trim()||c.album!.title},
  subtitle=${b.subtitle??c.album!.subtitle},access=${access},
  cover_r2_key=${b.cover_r2_key??c.album!.cover_r2_key},updated_at=now()
  WHERE id=${id} RETURNING *`;
 return NextResponse.json({album:rows[0]});
}
export async function DELETE(_:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params; const c=await ctx(id); if(c.err) return c.err;
 // Soft delete with 30-day recovery window; files are kept.
 await sql!`UPDATE albums SET deleted_at=now() WHERE id=${id}`;
 return NextResponse.json({ok:true,recoverable_days:30});
}
