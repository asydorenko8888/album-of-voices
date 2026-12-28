import {S3Client,PutObjectCommand,GetObjectCommand} from '@aws-sdk/client-s3';
import {getSignedUrl} from '@aws-sdk/s3-request-presigner';
export const r2Configured=()=>!!(process.env.R2_ACCOUNT_ID&&process.env.R2_ACCESS_KEY_ID&&process.env.R2_SECRET_ACCESS_KEY);
export function r2(){ const {R2_ACCOUNT_ID,R2_ACCESS_KEY_ID,R2_SECRET_ACCESS_KEY}=process.env;
 if(!R2_ACCOUNT_ID||!R2_ACCESS_KEY_ID||!R2_SECRET_ACCESS_KEY) throw new Error('R2 env vars not set');
 return new S3Client({region:'auto',endpoint:`https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,credentials:{accessKeyId:R2_ACCESS_KEY_ID,secretAccessKey:R2_SECRET_ACCESS_KEY}});}
export const bucket=()=>process.env.R2_BUCKET||'album-of-voices';
export async function presignUpload(key:string,contentType:string){
 return getSignedUrl(r2(),new PutObjectCommand({Bucket:bucket(),Key:key,ContentType:contentType}),{expiresIn:900});}
export async function presignDownload(key:string){
 return getSignedUrl(r2(),new GetObjectCommand({Bucket:bucket(),Key:key}),{expiresIn:3600});}
export async function getObjectBytes(key:string):Promise<Buffer>{
 const out=await r2().send(new GetObjectCommand({Bucket:bucket(),Key:key}));
 const bytes=await out.Body!.transformToByteArray();
 return Buffer.from(bytes);
}
