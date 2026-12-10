import { notFound } from 'next/navigation';
import BlogDetailTemplate from '@/components/blog/BlogDetailTemplate';
import { blogsData } from '@/lib/blogsData';
import { pool } from '@/lib/db';
import './dynamic-blog.css';

export const dynamic = 'force-dynamic';
async function findPost(slug) {
  try { const { rows } = await pool.query("SELECT * FROM blog_posts WHERE slug=$1 AND status='published' AND published_at<=now()", [slug]); return rows[0] || null; }
  catch { return null; }
}
export async function generateMetadata({ params }) {
  const post = await findPost(params.slug);
  if (!post) { const legacy = blogsData[params.slug]; return legacy ? { title: legacy.title, description: legacy.description } : {}; }
  const title = post.seo_title || post.title, description = post.seo_description || post.excerpt;
  return { title, description, alternates:{canonical:post.canonical_url || '/blog/' + post.slug}, openGraph: { title, description, type:'article', ...(post.featured_image ? { images:[post.featured_image] } : {}) } };
}
export default async function BlogPostPage({ params }) {
  const post = await findPost(params.slug);
  if (!post) { const legacy=blogsData[params.slug]; if (!legacy) notFound(); return <BlogDetailTemplate post={legacy}/>; }
  return <article className="blog-dynamic"><p>{post.category} · {new Date(post.published_at).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</p><h1>{post.title}</h1><p>{post.excerpt}</p>{post.featured_image && <img src={post.featured_image} alt={post.title}/>}<div className="blog-dynamic-body" dangerouslySetInnerHTML={{__html:post.body_content}}/></article>;
}
