import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {getAlbumBySlug,listPages,mediaUrl,currentUser} from '@/lib/albums';
import QrShare from '@/components/QrShare';
import {SITE_URL} from '@/lib/seo';
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params; const album=await getAlbumBySlug(slug).catch(()=>null);
 if(!album||album.access!=='public') return {title:'Album of Voices',robots:{index:false}};
 return {title:`${album.title} — Album of Voices`,
  description:album.subtitle||'An interactive album of photos, video and voices.',
  alternates:{canonical:`${SITE_URL}/a/${slug}`},
  openGraph:{title:album.title,url:`${SITE_URL}/a/${slug}`,type:'website'}};
}
export default async function Page({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const album=await getAlbumBySlug(slug).catch(()=>null);
 if(!album) return <main style={{padding:24}}><h1>Album of Voices</h1>
  <p>This album does not exist yet, or the database is not connected.</p>
  <p><a href='/'>Create your album</a></p></main>;
 if(album.access==='private'){
  const user=await currentUser().catch(()=>null);
  if(!user||user.id!==album.owner_id)
   return <main style={{padding:24}}><h1>{album.title}</h1><p>This album is private.</p></main>;
 }
 const pages=await listPages(album.id);
 return <main style={{padding:24,maxWidth:900,margin:'0 auto'}}>
  <h1>{album.title}</h1>{album.subtitle&&<p>{album.subtitle}</p>}
  {pages.map(p=>{const url=mediaUrl(p.r2_key);return <section key={p.id} style={{margin:'32px 0'}}>
   {p.title&&<h2>{p.title}</h2>}
   {p.type==='photo'&&url&&<img src={url} alt={p.title||''} style={{maxWidth:'100%'}}/>}
   {(p.type==='video'||p.type==='living_photo')&&url&&
    <video src={url} controls={p.type==='video'} autoPlay={p.type==='living_photo'}
     loop={p.type==='living_photo'} muted={p.type==='living_photo'} style={{maxWidth:'100%'}}/>}
   {p.type==='audio'&&url&&<audio src={url} controls style={{width:'100%'}}/>}
   {p.body&&<p style={{whiteSpace:'pre-wrap'}}>{p.body}</p>}
   {!url&&p.r2_key&&<p>{p.type}: {p.r2_key}</p>}
  </section>;})}
  <QrShare url={`${SITE_URL}/a/${album.slug}`} label='Album QR code'/>
  <footer>Album of Voices · albumofvoices.com</footer></main>;
}
