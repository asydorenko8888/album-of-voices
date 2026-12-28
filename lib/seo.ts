import type {Metadata} from 'next';
export const SITE_URL=(process.env.NEXT_PUBLIC_APP_URL||'https://www.albumofvoices.com').replace(/\/$/,'');
export function pageMetadata(lang:'en'|'ua'):Metadata{
 const ua=lang==='ua';
 const title=ua?'Альбом голосів — запишіть їхні голоси, поки вони поруч':'Album of Voices — record their voices while they are still near';
 const description=ua?'Інтерактивний фотоальбом із голосами близьких: фото, відео, аудіо й текст за вашим посиланням. Шаблон $39 одноразово + $29/рік або $3/міс. Альбом ніколи не видаляється за несплату.':'An interactive photo album with the voices of people you love: photos, video, audio and text at your own link. $39 template one-time + $29/year or $3/month. Never deleted for non-payment.';
 const url=ua?`${SITE_URL}/ua`:`${SITE_URL}/`;
 return {metadataBase:new URL(SITE_URL),title,description,keywords:ua?['фотоальбом','альбом памʼяті','голоси близьких','меморіальний альбом']:['photo album','memorial album','record voices','family album','voice album'],
 alternates:{canonical:url,languages:{en:`${SITE_URL}/`,uk:`${SITE_URL}/ua`,'x-default':`${SITE_URL}/`}},
 openGraph:{type:'website',url,siteName:'Album of Voices',title,description,locale:ua?'uk_UA':'en_US',alternateLocale:ua?['en_US']:['uk_UA'],images:[{url:`${SITE_URL}/opengraph-image`,width:1200,height:630,alt:'Album of Voices'}]},
 twitter:{card:'summary_large_image',title,description,images:[`${SITE_URL}/opengraph-image`]},
 robots:{index:true,follow:true}};
}
export function jsonLd(lang:'en'|'ua'){
 const ua=lang==='ua';
 return {'@context':'https://schema.org','@graph':[
  {'@type':'WebSite',name:'Album of Voices',url:SITE_URL,inLanguage:ua?'uk':'en'},
  {'@type':'Product',name:ua?'Альбом голосів':'Album of Voices',description:ua?'Інтерактивний альбом із фото, відео, голосами й текстом.':'Interactive album with photos, video, voices and text.',brand:{'@type':'Brand',name:'Album of Voices'},offers:{'@type':'Offer',price:'39.00',priceCurrency:'USD',availability:'https://schema.org/PreOrder',url:ua?`${SITE_URL}/ua`:`${SITE_URL}/`}},
  {'@type':'FAQPage',mainEntity:[
   {'@type':'Question',name:ua?'Скільки коштує альбом?':'How much does an album cost?',acceptedAnswer:{'@type':'Answer',text:ua?'Шаблон $39 одноразово + абонплата $29/рік або $3/міс.':'$39 template one-time plus $29/year or $3/month.'}},
   {'@type':'Question',name:ua?'Що буде, якщо не заплатити?':'What happens if I stop paying?',acceptedAnswer:{'@type':'Answer',text:ua?'Альбом стає тільки для читання і ніколи не видаляється за несплату.':'The album becomes read-only and is never deleted for non-payment.'}}]}]};
}
