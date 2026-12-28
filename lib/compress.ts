// Client-side photo compression: max ~2000px, WebP/JPEG. Original is not stored.
export async function compressPhoto(file:File,maxPx=2000,quality=0.85):Promise<File>{
 if(!file.type.startsWith('image/')||file.type==='image/gif') return file;
 const bmp=await createImageBitmap(file).catch(()=>null);
 if(!bmp) return file;
 const scale=Math.min(1,maxPx/Math.max(bmp.width,bmp.height));
 if(scale===1&&file.size<800_000) return file;
 const canvas=document.createElement('canvas');
 canvas.width=Math.round(bmp.width*scale); canvas.height=Math.round(bmp.height*scale);
 canvas.getContext('2d')!.drawImage(bmp,0,0,canvas.width,canvas.height);
 const blob=await new Promise<Blob|null>(res=>canvas.toBlob(res,'image/webp',quality));
 if(!blob) return file;
 return new File([blob],file.name.replace(/\.[^.]+$/,'')+'.webp',{type:'image/webp'});
}
export function mediaDuration(file:File):Promise<number>{
 return new Promise(res=>{
  const el=document.createElement(file.type.startsWith('video')?'video':'audio');
  el.preload='metadata'; el.src=URL.createObjectURL(file);
  el.onloadedmetadata=()=>res(Math.round(el.duration||0));
  el.onerror=()=>res(0);
 });
}
