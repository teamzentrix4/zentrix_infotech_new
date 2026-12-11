import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { pool } from '@/lib/db';
import { sessionValid,sameOrigin } from '@/lib/adminAuth';
import { validateSeo } from '@/lib/seoPages';
export const dynamic='force-dynamic';
export async function GET(){if(!sessionValid())return NextResponse.json({error:'Please sign in.'},{status:401});try{const {rows}=await pool.query('SELECT * FROM seo_pages ORDER BY updated_at DESC');return NextResponse.json({pages:rows},{headers:{'Cache-Control':'no-store'}});}catch{return NextResponse.json({error:'Unable to load SEO pages. Check database setup.'},{status:503});}}
export async function POST(req){if(!sessionValid())return NextResponse.json({error:'Please sign in.'},{status:401});if(!sameOrigin(req))return NextResponse.json({error:'Invalid request.'},{status:403});try{const data=validateSeo(await req.json());const {rows}=await pool.query("INSERT INTO seo_pages(slug,title,status,data,published_at) VALUES($1,$2,$3,$4,CASE WHEN $3='published' THEN now() ELSE NULL END) RETURNING *",[data.slug,data.title,data.status,data]);revalidatePath('/'+data.slug);revalidatePath('/sitemap.xml');return NextResponse.json({page:rows[0]},{status:201});}catch(e){return NextResponse.json({error:e.code==='23505'?'This slug is already in use.':e.message||'Unable to save page.'},{status:400});}}
