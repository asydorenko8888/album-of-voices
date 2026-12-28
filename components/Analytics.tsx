import Script from 'next/script';
// Placeholder: set NEXT_PUBLIC_GA_ID (GA4) or NEXT_PUBLIC_PLAUSIBLE_DOMAIN in env.
export default function Analytics(){
 const ga=process.env.NEXT_PUBLIC_GA_ID;
 const plausible=process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
 return <>
  {ga&&<><Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy='afterInteractive'/>
   <Script id='ga' strategy='afterInteractive'>{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}')`}</Script></>}
  {plausible&&<Script src='https://plausible.io/js/script.js' data-domain={plausible} strategy='afterInteractive'/>}
 </>;
}
