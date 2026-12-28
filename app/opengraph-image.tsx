import {ImageResponse} from 'next/og';
export const size={width:1200,height:630};
export const contentType='image/png';
export const alt='Album of Voices';
export default function Og(){
 return new ImageResponse(
  <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',
   justifyContent:'center',padding:80,background:'#f7f1e6',color:'#1d2a44',
   fontFamily:'Georgia,serif'}}>
   <div style={{fontSize:36,color:'#b08d4f'}}>Album of Voices</div>
   <div style={{fontSize:72,lineHeight:1.1,marginTop:24}}>
    Record their voices while they are still near.</div>
   <div style={{fontSize:32,marginTop:32}}>albumofvoices.com</div>
  </div>,size);
}
