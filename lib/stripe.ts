import Stripe from 'stripe';
export function stripeClient():Stripe|null{
 const key=process.env.STRIPE_SECRET_KEY;
 if(!key) return null;
 return new Stripe(key);
}
export const stripeConfigured=()=>!!process.env.STRIPE_SECRET_KEY;
// Prices: prefer Dashboard price IDs from env; fall back to inline price_data so
// checkout works the moment keys are added, with no Dashboard setup.
export const PRICES={
 template:{env:'STRIPE_PRICE_TEMPLATE',amount:3900,name:'Album of Voices template'},
 yearly:{env:'STRIPE_PRICE_YEARLY',amount:2900,name:'Album of Voices yearly',interval:'year' as const},
 monthly:{env:'STRIPE_PRICE_MONTHLY',amount:300,name:'Album of Voices monthly',interval:'month' as const},
 packPhoto:{env:'STRIPE_PRICE_PACK_PHOTO',amount:500,name:'+50 photos'},
 packVideo:{env:'STRIPE_PRICE_PACK_VIDEO',amount:500,name:'+5 videos'},
 packAudio:{env:'STRIPE_PRICE_PACK_AUDIO',amount:300,name:'+10 audio'},
};
export function lineItem(p:{env:string;amount:number;name:string;interval?:'year'|'month'}){
 const id=process.env[p.env];
 if(id) return {price:id,quantity:1};
 return {price_data:{currency:'usd',unit_amount:p.amount,product_data:{name:p.name},...(p.interval?{recurring:{interval:p.interval}}:{})},quantity:1};
}
