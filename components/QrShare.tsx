'use client';
import {useEffect,useState} from 'react';
import QRCode from 'qrcode';
export default function QrShare({url,label='QR'}:{url:string;label?:string}){
 const [src,setSrc]=useState('');
 useEffect(()=>{ QRCode.toDataURL(url,{width:240,margin:2}).then(setSrc).catch(()=>{}); },[url]);
 if(!src) return null;
 return <figure style={{textAlign:'center'}}><img src={src} alt={label} width={180} height={180}/>
  <figcaption><a href={url}>{url}</a></figcaption></figure>;
}
