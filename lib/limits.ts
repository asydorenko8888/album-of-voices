export const LIMITS={photo:50,video:5,audio:10,text:Infinity} as const;
export const PACKS={photo:{amount:50,priceCents:500},video:{amount:5,priceCents:500},audio:{amount:10,priceCents:300}};
export type Usage={photos:number;videos:number;audios:number;extra_photos?:number;extra_videos?:number;extra_audios?:number};
export function canAdd(kind:'photo'|'video'|'audio'|'text',u:Usage,status:string){
 if(status==='read_only') return {ok:false,reason:'read_only'}; // view/export always allowed, adding closed
 if(kind==='text') return {ok:true};
 const used=kind==='photo'?u.photos:kind==='video'?u.videos:u.audios;
 const extra=kind==='photo'?(u.extra_photos||0):kind==='video'?(u.extra_videos||0):(u.extra_audios||0);
 return used < LIMITS[kind]+extra ? {ok:true} : {ok:false,reason:'limit',pack:PACKS[kind]};
}
export function isExpired(endsAt?:string|null){return !!endsAt && new Date(endsAt)<new Date();}
