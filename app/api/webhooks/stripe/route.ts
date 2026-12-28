import {NextResponse} from 'next/server';
import type Stripe from 'stripe';
import {stripeClient} from '@/lib/stripe';
import {sql} from '@/lib/db';
import {dbReady} from '@/lib/albums';
import {PACKS} from '@/lib/limits';
export const runtime='nodejs';
// Verify with STRIPE_WEBHOOK_SECRET; without keys/secret the endpoint is inert.
export async function POST(req:Request){
 const stripe=stripeClient();
 const secret=process.env.STRIPE_WEBHOOK_SECRET;
 if(!stripe||!secret) return NextResponse.json({error:'stripe_not_configured'},{status:501});
 const sig=req.headers.get('stripe-signature')||'';
 const raw=await req.text();
 let event:Stripe.Event;
 try{ event=stripe.webhooks.constructEvent(raw,sig,secret); }
 catch{ return NextResponse.json({error:'bad_signature'},{status:400}); }
 if(dbReady()){
  const obj:any=event.data.object;
  if(event.type==='checkout.session.completed'){
   const albumId=obj.metadata?.albumId;
   await sql!`INSERT INTO purchases(album_id,kind,amount_cents,stripe_id)
    VALUES(${albumId||null},${obj.metadata?.kind||'album'},${obj.amount_total||0},${obj.id})
    ON CONFLICT(stripe_id) DO NOTHING`;
   if(albumId&&obj.metadata?.kind==='album'){
    await sql!`UPDATE albums SET status='active',
     stripe_subscription_id=${typeof obj.subscription==='string'?obj.subscription:null},
     subscription_ends_at=now()+interval '1 year' WHERE id=${albumId}`;
   }
   if(albumId&&obj.metadata?.kind==='pack'){
    const pack=obj.metadata.pack as 'photo'|'video'|'audio';
    const amt=PACKS[pack]?.amount||0;
    await sql!`INSERT INTO usage_monthly(album_id,month,extra_photos,extra_videos,extra_audios)
     VALUES(${albumId},date_trunc('month',now())::date,
      ${pack==='photo'?amt:0},${pack==='video'?amt:0},${pack==='audio'?amt:0})
     ON CONFLICT(album_id,month) DO UPDATE SET
      extra_photos=usage_monthly.extra_photos+EXCLUDED.extra_photos,
      extra_videos=usage_monthly.extra_videos+EXCLUDED.extra_videos,
      extra_audios=usage_monthly.extra_audios+EXCLUDED.extra_audios`;
   }
  }
  if(event.type==='invoice.paid'&&obj.subscription){
   await sql!`UPDATE albums SET status='active',
    subscription_ends_at=to_timestamp(${obj.lines?.data?.[0]?.period?.end||0})
    WHERE stripe_subscription_id=${obj.subscription}`;
  }
  if(event.type==='customer.subscription.deleted'||event.type==='customer.subscription.updated'){
   const active=['active','trialing'].includes(obj.status);
   // Trust rule: expired/cancelled => read_only, NEVER delete.
   await sql!`UPDATE albums SET status=${active?'active':'read_only'},
    subscription_ends_at=to_timestamp(${obj.current_period_end||0})
    WHERE stripe_subscription_id=${obj.id}`;
  }
 }
 return NextResponse.json({received:true});
}
