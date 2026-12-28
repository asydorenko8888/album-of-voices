import {sql} from './db';
import {auth} from '@/auth';
export type AlbumRow={id:string;owner_id:string;template:string;slug:string;title:string;subtitle:string|null;cover_r2_key:string|null;access:string;status:string;language:string;subscription_ends_at:string|null;created_at:string};
export type PageRow={id:string;album_id:string;position:number;type:string;title:string|null;body:string|null;r2_key:string|null;mime_type:string|null;duration_seconds:number|null;created_at:string};
export const dbReady=()=>!!sql;
export async function currentUser(){
 const session=await auth().catch(()=>null);
 const email=session?.user?.email;
 if(!email||!sql) return null;
 const rows=await sql`INSERT INTO users(email,name,image) VALUES(${email},${session.user?.name||null},${session.user?.image||null})
  ON CONFLICT(email) DO UPDATE SET name=EXCLUDED.name,image=EXCLUDED.image RETURNING id,email,name`;
 return rows[0] as {id:string;email:string;name:string|null};
}
export function slugify(s:string){return s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,48)||'album';}
export async function getAlbumForOwner(id:string,ownerId:string){
 if(!sql) return null;
 const rows=await sql`SELECT * FROM albums WHERE id=${id} AND owner_id=${ownerId} AND deleted_at IS NULL`;
 return (rows[0] as AlbumRow)||null;
}
export async function getAlbumBySlug(slug:string){
 if(!sql) return null;
 const rows=await sql`SELECT * FROM albums WHERE slug=${slug} AND deleted_at IS NULL`;
 return (rows[0] as AlbumRow)||null;
}
export async function listPages(albumId:string){
 if(!sql) return [] as PageRow[];
 return await sql`SELECT * FROM pages WHERE album_id=${albumId} ORDER BY position ASC` as PageRow[];
}
export async function currentUsage(albumId:string){
 const empty={photos:0,videos:0,audios:0,extra_photos:0,extra_videos:0,extra_audios:0};
 if(!sql) return empty;
 const rows=await sql`SELECT photos,videos,audios,extra_photos,extra_videos,extra_audios FROM usage_monthly
  WHERE album_id=${albumId} AND month=date_trunc('month',now())::date`;
 return (rows[0] as typeof empty)||empty;
}
export async function bumpUsage(albumId:string,kind:string){
 if(!sql) return;
 const col=kind==='photo'?'photos':kind==='video'||kind==='living_photo'?'videos':kind==='audio'?'audios':null;
 if(!col) return;
 await sql`INSERT INTO usage_monthly(album_id,month,photos,videos,audios) VALUES(${albumId},date_trunc('month',now())::date,
  ${col==='photos'?1:0},${col==='videos'?1:0},${col==='audios'?1:0})
  ON CONFLICT(album_id,month) DO UPDATE SET photos=usage_monthly.photos+EXCLUDED.photos,
  videos=usage_monthly.videos+EXCLUDED.videos,audios=usage_monthly.audios+EXCLUDED.audios`;
}
export function mediaUrl(key:string|null){
 if(!key) return null;
 const base=(process.env.R2_PUBLIC_BASE_URL||'').replace(/\/$/,'');
 return base?`${base}/${key}`:null;
}
