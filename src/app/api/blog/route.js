import { NextResponse } from 'next/server';
import { blogsList } from '@/lib/listModules';
export const dynamic = 'force-dynamic';
const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export async function GET(request) {
  try {
    const {items:posts,pagination} = await blogsList(new URL(request.url).searchParams);
    return NextResponse.json(
      {
        pagination,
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
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch(e) { return NextResponse.json({error:e.status===400?e.message:'Unable to load blog posts.'},{status:e.status||503}); }
}
