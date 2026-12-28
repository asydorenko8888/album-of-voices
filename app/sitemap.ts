import type {MetadataRoute} from 'next';
import {SITE_URL} from '@/lib/seo';
import {sql} from '@/lib/db';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base:MetadataRoute.Sitemap=[
  {url:`${SITE_URL}/`,changeFrequency:'weekly',priority:1,
   alternates:{languages:{en:`${SITE_URL}/`,uk:`${SITE_URL}/ua`}}},
  {url:`${SITE_URL}/ua`,changeFrequency:'weekly',priority:0.9,
   alternates:{languages:{en:`${SITE_URL}/`,uk:`${SITE_URL}/ua`}}}];
 if(sql){
  try{
   const rows=await sql`SELECT slug,updated_at FROM albums
    WHERE access='public' AND deleted_at IS NULL ORDER BY updated_at DESC LIMIT 1000`;
   for(const r of rows) base.push({url:`${SITE_URL}/a/${r.slug}`,
    lastModified:r.updated_at,changeFrequency:'monthly',priority:0.5});
  }catch{}
 }
 return base;
}
