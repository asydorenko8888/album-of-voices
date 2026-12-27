import {NextResponse} from 'next/server'; import {presignUpload} from '@/lib/r2'; import {canAdd} from '@/lib/limits';
// TODO: auth() + load album/usage from Neon, enforce canAdd before presigning.
export async function POST(req:Request){ const {albumId,kind,filename,contentType,durationSeconds}=await req.json();
 if(kind==='video' && durationSeconds>180) return NextResponse.json({error:'video over 3 minutes'},{status:400});
 const check=canAdd(kind,{photos:0,videos:0,audios:0},'active'); if(!check.ok) return NextResponse.json(check,{status:402});
 const key=`albums/${albumId}/${Date.now()}-${filename}`; 
 try{ return NextResponse.json({key,url:await presignUpload(key,contentType)}); }
 catch(e:any){ return NextResponse.json({error:e.message},{status:501}); } }
