import EditorClient from '@/components/EditorClient';
export const metadata={title:'Album editor — Album of Voices',robots:{index:false}};
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params; return <EditorClient albumId={id}/>;
}
