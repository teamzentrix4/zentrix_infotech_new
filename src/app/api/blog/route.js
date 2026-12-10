import { NextResponse } from 'next/server';
import { publicPosts } from '@/lib/blogStore';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const posts = await publicPosts();
    return NextResponse.json({ posts: posts.map(p => ({ slug:p.slug, title:p.title, description:p.excerpt, cover:p.featured_image || '/HeroBG1.svg', category:p.category || 'Business & Growth', date:new Date(p.published_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }), readTime:'Read more' })) });
  } catch { return NextResponse.json({ error: 'Unable to load blog posts.' }, { status:503 }); }
}
