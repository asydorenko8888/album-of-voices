import {NextResponse} from 'next/server';
import {stripeClient,PRICES,lineItem} from '@/lib/stripe';
import {currentUser,getAlbumForOwner,dbReady} from '@/lib/albums';
import {SITE_URL} from '@/lib/seo';
// Env-driven Stripe Checkout. No keys in code: set STRIPE_SECRET_KEY (+ optional
// STRIPE_PRICE_* ids) in Vercel env when the Stripe account is connected.
export async function POST(req:Request){
 const stripe=stripeClient();
 if(!stripe) return NextResponse.json({error:'stripe_not_configured',
  note:'Set STRIPE_SECRET_KEY in env to enable checkout'},{status:501});
 const {albumId,plan='yearly',pack}=await req.json().catch(()=>({}));
 let email:string|undefined;
 if(dbReady()){
  const user=await currentUser();
  if(!user) return NextResponse.json({error:'sign_in_required'},{status:401});
  email=user.email;
  if(albumId&&!await getAlbumForOwner(albumId,user.id))
   return NextResponse.json({error:'not_found'},{status:404});
 }
 const base=SITE_URL;
 if(pack){
  const p=pack==='photo'?PRICES.packPhoto:pack==='video'?PRICES.packVideo:pack==='audio'?PRICES.packAudio:null;
  if(!p) return NextResponse.json({error:'unknown_pack'},{status:400});
  const s=await stripe.checkout.sessions.create({mode:'payment',customer_email:email,
   line_items:[lineItem(p)] as any,
   metadata:{kind:'pack',pack,albumId:albumId||''},
   success_url:`${base}/dashboard?paid=pack`,cancel_url:`${base}/dashboard`});
  return NextResponse.json({url:s.url});
 }
 const sub=plan==='monthly'?PRICES.monthly:PRICES.yearly;
 // One-time $39 template + recurring subscription in a single Checkout session.
 const s=await stripe.checkout.sessions.create({mode:'subscription',customer_email:email,
  line_items:[lineItem(PRICES.template),lineItem(sub)] as any,
  metadata:{kind:'album',plan,albumId:albumId||''},
  subscription_data:{metadata:{albumId:albumId||'',plan}},
  success_url:`${base}/dashboard?paid=album`,cancel_url:`${base}/dashboard`});
 return NextResponse.json({url:s.url});
}
