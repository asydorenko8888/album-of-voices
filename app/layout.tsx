import Analytics from '@/components/Analytics';
import {pageMetadata} from '@/lib/seo';
export const metadata=pageMetadata('en');
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang='en'><body style={{margin:0,fontFamily:'Georgia,serif',background:'#f7f1e6',color:'#1d2a44'}}>
  {children}<Analytics/></body></html>;
}
