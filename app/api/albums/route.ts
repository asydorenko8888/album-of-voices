import {NextResponse} from 'next/server'; import {sql} from '@/lib/db';
export async function GET(){ if(!sql) return NextResponse.json({albums:[],note:'DATABASE_URL not set'});
 const rows=await sql`SELECT slug,title,template,access,status FROM albums WHERE access='public' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 50`;
 return NextResponse.json({albums:rows}); }
export async function POST(req:Request){ return NextResponse.json({error:'auth + Stripe checkout required before album creation'},{status:501}); }
