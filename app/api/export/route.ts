import {NextResponse} from 'next/server';
import JSZip from 'jszip';
import {currentUser,getAlbumForOwner,getAlbumBySlug,listPages,dbReady} from '@/lib/albums';
import {getObjectBytes,r2Configured} from '@/lib/r2';
// ZIP of all files + texts. Allowed also in read_only (trust rule).
export async function GET(req:Request){
 const q=new URL(req.url).searchParams;
 const id=q.get('albumId'),slug=q.get('slug');
 if(!dbReady()) return NextResponse.json({error:'DATABASE_URL not set'},{status:501});
 let album=null;
 if(id){ const user=await currentUser();
  if(!user) return NextResponse.json({error:'sign_in_required'},{status:401});
  album=await getAlbumForOwner(id,user.id);
 } else if(slug){ const a=await getAlbumBySlug(slug);
  if(a&&(a.access==='public'||a.access==='link')) album=a;
 }
 if(!album) return NextResponse.json({error:'not_found'},{status:404});
 const pages=await listPages(album.id);
 const zip=new JSZip();
 zip.file('album.json',JSON.stringify({album,pages,exported_at:new Date().toISOString(),
  note:'Photos are stored compressed (max ~2000px) as uploaded.'},null,2));
 const texts=pages.filter(p=>p.body||p.title)
  .map(p=>`--- page ${p.position+1} (${p.type}) ${p.title||''}\n${p.body||''}`).join('\n\n');
 zip.file('texts.txt',texts||'');
 const missing:string[]=[];
 for(const p of pages){
  if(!p.r2_key) continue;
  const name=p.r2_key.split('/').pop()||p.id;
  if(!r2Configured()){missing.push(p.r2_key);continue;}
  try{ zip.file(`files/${String(p.position+1).padStart(3,'0')}-${name}`,await getObjectBytes(p.r2_key)); }
  catch{ missing.push(p.r2_key); }
 }
 if(missing.length) zip.file('missing-files.txt',missing.join('\n'));
 const buf=await zip.generateAsync({type:'nodebuffer',compression:'STORE'});
 return new NextResponse(new Uint8Array(buf),{headers:{
  'Content-Type':'application/zip',
  'Content-Disposition':`attachment; filename="${album.slug}-album.zip"`}});
}
