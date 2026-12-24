import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { cleanBlog } from '@/lib/blogStore';
import { currentAdminUser, hasPermission, recordAdminActivity, sameOrigin } from '@/lib/adminAuth';

export async function PUT(request, { params }) {
  const user = await currentAdminUser(); if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 }); if (!hasPermission(user, 'blog')) return NextResponse.json({ error: 'Permission denied.' }, { status: 403 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
  if (!/^[1-9]\d*$/.test(params.id)) return NextResponse.json({ error: 'Invalid post.' }, { status: 400 });
  try {
    const body = await request.json(); delete body.allowLegacySlug;
    const values = cleanBlog(body);
    const { rows } = await pool.query('UPDATE blog_posts SET title=$1,slug=$2,excerpt=$3,body_content=$4,featured_image=$5,category=$6,tags=$7,status=$8,published_at=$9,seo_title=$10,seo_description=$11,canonical_url=$12,updated_at=now() WHERE id=$13 RETURNING *', [...values, params.id]);
    if (!rows.length) return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    await recordAdminActivity(user, 'blog_edited', 'blog', String(params.id), { title: rows[0].title, slug: rows[0].slug, status: rows[0].status });
    return NextResponse.json({ post: rows[0] });
  } catch (e) { return NextResponse.json({ error: e.code === '23505' ? 'Slug is already in use.' : e.message || 'Unable to update post.' }, { status: 400 }); }
}
export async function DELETE(request, { params }) {
  const user = await currentAdminUser(); if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 }); if (!hasPermission(user, 'blog')) return NextResponse.json({ error: 'Permission denied.' }, { status: 403 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
  if (!/^[1-9]\d*$/.test(params.id)) return NextResponse.json({ error: 'Invalid post.' }, { status: 400 });
  try {
    const result = await pool.query('DELETE FROM blog_posts WHERE id=$1', [params.id]);
    if (result.rowCount) await recordAdminActivity(user, 'blog_deleted', 'blog', String(params.id));
    return result.rowCount ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Post not found.' }, { status: 404 });
  }
  catch { return NextResponse.json({ error: 'Unable to delete post.' }, { status: 503 }); }
}

export async function GET(request,{params}) {
 const user=await currentAdminUser(); if(!user)return NextResponse.json({error:'Please sign in.'},{status:401}); if(!hasPermission(user,'blog'))return NextResponse.json({error:'Permission denied.'},{status:403});
 if(!/^[1-9]\d*$/.test(params.id))return NextResponse.json({error:'Invalid post.'},{status:400});
 try { const {rows}=await pool.query('SELECT id,title,slug,excerpt,body_content,featured_image,category,tags,status,published_at,seo_title,seo_description,canonical_url,created_at,updated_at FROM blog_posts WHERE id=$1',[params.id]); return rows[0]?NextResponse.json({post:rows[0]},{headers:{'Cache-Control':'no-store'}}):NextResponse.json({error:'Post not found.'},{status:404}); }
 catch{return NextResponse.json({error:'Unable to load post.'},{status:503});}
}
