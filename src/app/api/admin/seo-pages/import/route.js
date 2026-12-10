import mammoth from 'mammoth';
import { NextResponse } from 'next/server';
import { sessionValid,sameOrigin } from '@/lib/adminAuth';
export async function POST(req){
 if(!sessionValid())return NextResponse.json({error:'Please sign in.'},{status:401});
 if(!sameOrigin(req))return NextResponse.json({error:'Invalid request.'},{status:403});
 if(Number(req.headers.get('content-length')||0)>2*1024*1024+65536)return NextResponse.json({error:'Document must be under 2 MB.'},{status:413});
 try{const form=await req.formData(),file=form.get('file');if(!file||typeof file.arrayBuffer!=='function'||file.size>2*1024*1024||!file.name.toLowerCase().endsWith('.docx'))return NextResponse.json({error:'Choose a DOCX file under 2 MB.'},{status:400});const {value}=await mammoth.extractRawText({buffer:Buffer.from(await file.arrayBuffer())});const fields=new Set(['slug','title','metaTitle','metaDescription','keywords','canonical','badge','subtitle','buttonText','buttonLink']);const page={};for(const line of value.split(/\r?\n/)){const i=line.indexOf(':');if(i<0)continue;const key=line.slice(0,i).trim();if(fields.has(key))page[key]=line.slice(i+1).trim().slice(0,3000);}if(!page.slug&&!page.title)return NextResponse.json({error:'No template fields found. Use the downloadable template.'},{status:400});return NextResponse.json({page});}catch{return NextResponse.json({error:'Could not read this DOCX file.'},{status:400});}
}
