import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { pool } from '@/lib/db';
import { currentAdminUser,hasPermission,recordAdminActivity,sameOrigin } from '@/lib/adminAuth';
import { validateSeo } from '@/lib/seoPages';
export const dynamic='force-dynamic';
export async function GET(req){
 const user=await currentAdminUser();if(!user)return NextResponse.json({error:'Please sign in.'},{status:401});if(!hasPermission(user,'seo'))return NextResponse.json({error:'Permission denied.'},{status:403});
 try{
  const params=new URL(req.url).searchParams;
  if(params.get('mode')==='options'){
   const {rows}=await pool.query("SELECT id,slug,title,status FROM seo_pages WHERE status='published' ORDER BY title ASC");
   return NextResponse.json({pages:rows},{headers:{'Cache-Control':'private, no-store'}});
  }
  const requestedPage=Math.max(1,Number.parseInt(params.get('page')||'1',10)||1);
  const limit=Math.min(100,Math.max(10,Number.parseInt(params.get('limit')||'30',10)||30));
  const search=(params.get('search')||'').trim().slice(0,200);
  const status=params.get('status')||'';
  const sortColumns={title:'title',slug:'slug',status:'status',updated_at:'updated_at'};
  const sort=sortColumns[params.get('sort')]||'updated_at';
  const direction=params.get('direction')==='asc'?'ASC':'DESC';
  const where=[],values=[];
  if(search){values.push(`%${search}%`);where.push(`(title ILIKE $${values.length} OR slug ILIKE $${values.length})`);}
  if(status==='published'||status==='draft'){values.push(status);where.push(`status=$${values.length}`);}
  else if(status==='unpublished')where.push("status<>'published'");
  else if(status==='other')where.push("status NOT IN ('published','draft')");
  const clause=where.length?'WHERE '+where.join(' AND '):'';
  const listValues=[...values,limit,(requestedPage-1)*limit],limitParam=listValues.length-1,offsetParam=listValues.length;
  const result=await pool.query(`WITH filtered AS (SELECT * FROM seo_pages ${clause}),
    counted AS (SELECT count(*)::int AS total FROM filtered),
    paged AS (SELECT id,slug,title,status,created_at,updated_at,
      jsonb_build_object('heroImage',COALESCE(data->>'heroImage',data#>>'{hero,imageUrl}'),'subtitle',COALESCE(data->>'subtitle',data->>'shortDescription')) AS data
      FROM filtered ORDER BY ${sort} ${direction},id DESC LIMIT $${limitParam} OFFSET $${offsetParam})
    SELECT paged.*,counted.total AS result_total FROM counted LEFT JOIN paged ON true`,listValues);
  const total=result.rows[0]?.result_total||0,totalPages=Math.max(1,Math.ceil(total/limit)),page=Math.min(requestedPage,totalPages);
  const pages=result.rows.filter(row=>row.id!==null).map(({result_total,...row})=>row);
  return NextResponse.json({pages,pagination:{page,limit,total,totalPages}},{headers:{'Cache-Control':'private, no-store'}});
 }catch(e){console.error('SEO list error:',e.message);return NextResponse.json({error:'Unable to load SEO pages. Check database setup.'},{status:503});}
}
export async function POST(req){const user=await currentAdminUser();if(!user)return NextResponse.json({error:'Please sign in.'},{status:401});if(!hasPermission(user,'seo'))return NextResponse.json({error:'Permission denied.'},{status:403});if(!sameOrigin(req))return NextResponse.json({error:'Invalid request.'},{status:403});try{const data=validateSeo(await req.json());const {rows}=await pool.query("INSERT INTO seo_pages(slug,title,status,data,published_at) VALUES($1,$2,$3,$4,CASE WHEN $3='published' THEN now() ELSE NULL END) RETURNING *",[data.slug,data.title,data.status,data]);revalidatePath('/'+data.slug);revalidatePath('/sitemap.xml');await recordAdminActivity(user,'seo_created','seo',String(rows[0].id),{title:data.title,slug:data.slug,status:data.status});return NextResponse.json({page:rows[0]},{status:201});}catch(e){return NextResponse.json({error:e.code==='23505'?'This slug is already in use.':e.message||'Unable to save page.'},{status:400});}}
