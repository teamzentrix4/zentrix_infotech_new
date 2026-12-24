import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { pool } from '@/lib/db';
import { currentAdminUser,hasPermission,recordAdminActivity,sameOrigin } from '@/lib/adminAuth';
import { validateSeo } from '@/lib/seoPages';
import { seoList } from '@/lib/listModules';
import { listHeaders } from '@/lib/listQuery';
export const dynamic='force-dynamic';
export async function GET(req){
 const user=await currentAdminUser();if(!user)return NextResponse.json({error:'Please sign in.'},{status:401});if(!hasPermission(user,'seo'))return NextResponse.json({error:'Permission denied.'},{status:403});
 try { const {items,pagination}=await seoList(new URL(req.url).searchParams); return NextResponse.json({pages:items,pagination},{headers:listHeaders}); }
 catch(e){return NextResponse.json({error:e.status===400?e.message:'Unable to load SEO pages.'},{status:e.status||503});}
}
export async function POST(req){const user=await currentAdminUser();if(!user)return NextResponse.json({error:'Please sign in.'},{status:401});if(!hasPermission(user,'seo'))return NextResponse.json({error:'Permission denied.'},{status:403});if(!sameOrigin(req))return NextResponse.json({error:'Invalid request.'},{status:403});try{const data=validateSeo(await req.json());const {rows}=await pool.query("INSERT INTO seo_pages(slug,title,status,data,published_at) VALUES($1,$2,$3,$4,CASE WHEN $3='published' THEN now() ELSE NULL END) RETURNING *",[data.slug,data.title,data.status,data]);revalidatePath('/'+data.slug);revalidatePath('/sitemap.xml');await recordAdminActivity(user,'seo_created','seo',String(rows[0].id),{title:data.title,slug:data.slug,status:data.status});return NextResponse.json({page:rows[0]},{status:201});}catch(e){return NextResponse.json({error:e.code==='23505'?'This slug is already in use.':e.message||'Unable to save page.'},{status:400});}}
