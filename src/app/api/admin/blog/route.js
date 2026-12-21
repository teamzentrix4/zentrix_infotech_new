import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { cleanBlog, invalidatePublicPostsCache } from '@/lib/blogStore';
import { currentAdminUser, hasPermission, recordAdminActivity, sameOrigin } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';
export async function GET() {
  const user = await currentAdminUser(); if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 }); if (!hasPermission(user, 'blog')) return NextResponse.json({ error: 'Permission denied.' }, { status: 403 });
  try { const { rows } = await pool.query('SELECT id,title,slug,excerpt,body_content,featured_image,category,tags,status,published_at,seo_title,seo_description,canonical_url,created_at,updated_at FROM blog_posts ORDER BY updated_at DESC'); return NextResponse.json({ posts: rows }, { headers: { 'Cache-Control': 'no-store' } }); }
  catch { return NextResponse.json({ error: 'Unable to load posts. Check database setup.' }, { status: 503 }); }
}
export async function POST(request) {
  const user = await currentAdminUser(); if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 }); if (!hasPermission(user, 'blog')) return NextResponse.json({ error: 'Permission denied.' }, { status: 403 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
  try {
    const body = await request.json();
    delete body.allowLegacySlug;
    const values = cleanBlog(body);
    const { rows } = await pool.query('INSERT INTO blog_posts (title,slug,excerpt,body_content,featured_image,category,tags,status,published_at,seo_title,seo_description,canonical_url) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *', values);
    invalidatePublicPostsCache();
    await recordAdminActivity(user, 'blog_created', 'blog', String(rows[0].id), { title: rows[0].title, slug: rows[0].slug, status: rows[0].status });
    return NextResponse.json({ post: rows[0] }, { status: 201 });
  } catch (e) { return NextResponse.json({ error: e.code === '23505' ? 'Slug is already in use.' : e.message || 'Unable to save post.' }, { status: 400 }); }
}
