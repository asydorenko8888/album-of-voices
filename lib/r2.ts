import {S3Client,PutObjectCommand} from '@aws-sdk/client-s3';
import {getSignedUrl} from '@aws-sdk/s3-request-presigner';
export function r2(){ const {R2_ACCOUNT_ID,R2_ACCESS_KEY_ID,R2_SECRET_ACCESS_KEY}=process.env;
 if(!R2_ACCOUNT_ID||!R2_ACCESS_KEY_ID||!R2_SECRET_ACCESS_KEY) throw new Error('R2 env vars not set');
 return new S3Client({region:'auto',endpoint:`https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,credentials:{accessKeyId:R2_ACCESS_KEY_ID,secretAccessKey:R2_SECRET_ACCESS_KEY}});}
export async function presignUpload(key:string,contentType:string){
 return getSignedUrl(r2(),new PutObjectCommand({Bucket:process.env.R2_BUCKET||'album-of-voices',Key:key,ContentType:contentType}),{expiresIn:900});}
