import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { cleanBlog, invalidatePublicPostsCache } from '@/lib/blogStore';
import { sessionValid, sameOrigin } from '@/lib/adminAuth';

export async function PUT(request, { params }) {
  if (!sessionValid()) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
  if (!/^[1-9]\d*$/.test(params.id)) return NextResponse.json({ error: 'Invalid post.' }, { status: 400 });
  try {
    const body = await request.json(); delete body.allowLegacySlug;
    const values = cleanBlog(body);
    const { rows } = await pool.query('UPDATE blog_posts SET title=$1,slug=$2,excerpt=$3,body_content=$4,featured_image=$5,category=$6,tags=$7,status=$8,published_at=$9,seo_title=$10,seo_description=$11,canonical_url=$12,updated_at=now() WHERE id=$13 RETURNING *', [...values, params.id]);
    if (!rows.length) return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    invalidatePublicPostsCache();
    return NextResponse.json({ post: rows[0] });
  } catch (e) { return NextResponse.json({ error: e.code === '23505' ? 'Slug is already in use.' : e.message || 'Unable to update post.' }, { status: 400 }); }
}
export async function DELETE(request, { params }) {
  if (!sessionValid()) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
  if (!/^[1-9]\d*$/.test(params.id)) return NextResponse.json({ error: 'Invalid post.' }, { status: 400 });
  try {
    const result = await pool.query('DELETE FROM blog_posts WHERE id=$1', [params.id]);
    if (result.rowCount) invalidatePublicPostsCache();
    return result.rowCount ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Post not found.' }, { status: 404 });
  }
  catch { return NextResponse.json({ error: 'Unable to delete post.' }, { status: 503 }); }
}
