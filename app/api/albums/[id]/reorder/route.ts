import {NextResponse} from 'next/server';
import {sql} from '@/lib/db';
import {currentUser,getAlbumForOwner,dbReady} from '@/lib/albums';
export async function POST(req:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 if(!dbReady()) return NextResponse.json({error:'DATABASE_URL not set'},{status:501});
 const user=await currentUser(); if(!user) return NextResponse.json({error:'sign_in_required'},{status:401});
 const album=await getAlbumForOwner(id,user.id);
 if(!album) return NextResponse.json({error:'not_found'},{status:404});
 if(album.status==='read_only') return NextResponse.json({error:'read_only'},{status:402});
 const {order}=await req.json().catch(()=>({}));
 if(!Array.isArray(order)) return NextResponse.json({error:'order_array_required'},{status:400});
 for(let i=0;i<order.length;i++)
  await sql!`UPDATE pages SET position=${i+100000} WHERE id=${order[i]} AND album_id=${id}`;
 for(let i=0;i<order.length;i++)
  await sql!`UPDATE pages SET position=${i} WHERE id=${order[i]} AND album_id=${id}`;
 return NextResponse.json({ok:true});
}
