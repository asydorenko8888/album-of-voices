import {NextResponse} from 'next/server';
import {presignUpload,r2Configured} from '@/lib/r2';
import {canAdd} from '@/lib/limits';
import {currentUser,getAlbumForOwner,currentUsage,dbReady} from '@/lib/albums';
const KINDS:Record<string,string>={photo:'photo',video:'video',living_photo:'video',audio:'audio'};
export async function POST(req:Request){
 const {albumId,kind,filename='file',contentType='application/octet-stream',durationSeconds}=await req.json().catch(()=>({}));
 if(!KINDS[kind]) return NextResponse.json({error:'unknown_kind'},{status:400});
 if(KINDS[kind]==='video'&&durationSeconds>180)
  return NextResponse.json({error:'video_over_3_minutes'},{status:400});
 if(dbReady()){
  const user=await currentUser();
  if(!user) return NextResponse.json({error:'sign_in_required'},{status:401});
  const album=await getAlbumForOwner(albumId,user.id);
  if(!album) return NextResponse.json({error:'not_found'},{status:404});
  const check=canAdd(KINDS[kind] as any,await currentUsage(albumId),album.status);
  if(!check.ok) return NextResponse.json(check,{status:402});
 }
 if(!r2Configured()) return NextResponse.json({error:'R2 env vars not set'},{status:501});
 const safe=String(filename).replace(/[^a-zA-Z0-9._-]/g,'_').slice(-80);
 const key=`albums/${albumId}/${Date.now()}-${safe}`;
 return NextResponse.json({key,url:await presignUpload(key,contentType)});
}
