import { NextResponse } from 'next/server';
import { publicPosts } from '@/lib/blogStore';
export const dynamic = 'force-dynamic';
const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export async function GET() {
  try {
    const posts = await publicPosts();
    return NextResponse.json(
      {
        posts: posts.map((p) => ({
          slug: p.slug,
          title: p.title,
          description: p.excerpt,
          cover: p.featured_image || '/HeroBG1.svg',
          category: p.category || 'Business & Growth',
          date: dateFmt.format(new Date(p.published_at)),
          readTime: 'Read more',
        })),
      },
      { headers: { 'Cache-Control': 'public, max-age=15, s-maxage=60, stale-while-revalidate=300' } }
    );
  } catch { return NextResponse.json({ error: 'Unable to load blog posts.' }, { status:503 }); }
}
