import { cache } from 'react';
import { notFound } from 'next/navigation';
import BlogDetailTemplate from '@/components/blog/BlogDetailTemplate';
import { pool } from '@/lib/db';
import './dynamic-blog.css';

export const dynamic = 'force-dynamic';
const getPost=cache(async slug => {
  const {rows}=await pool.query("SELECT * FROM blog_posts WHERE slug=$1 AND status='published' AND published_at<=now()",[slug]);
  return rows[0] || null;
});
function formatPost(row){
  const legacy=row.legacy_data||{};
  const structured=!!row.legacy_data && row.legacy_body===row.body_content;
  return {...legacy,slug:row.slug,title:row.title,description:row.excerpt,cover:row.featured_image||'/HeroBG1.svg',category:row.category||'Business & Growth',date:row.published_at?new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeZone:'Asia/Kolkata'}).format(new Date(row.published_at)):'',author:legacy.author||'Zentrix Infotech',readTime:legacy.readTime||'Read more',sections:structured?(legacy.sections||[]):[],faqs:structured?(legacy.faqs||[]):[],introduction:structured?legacy.introduction:'',bodyHtml:structured?'':row.body_content};
}
export async function generateMetadata({params}){
 const post=await getPost(params.slug);if(!post)return {};
 const title=post.seo_title||post.title,description=post.seo_description||post.excerpt;
 return {title,description,alternates:{canonical:post.canonical_url||'/blog/'+post.slug},openGraph:{title,description,type:'article',...(post.featured_image?{images:[post.featured_image]}:{})}};
}
export default async function BlogPostPage({params}){
 const post=await getPost(params.slug);if(!post)notFound();
 const {rows}=await pool.query("SELECT slug,title,excerpt,featured_image,category,published_at,jsonb_build_object('readTime',legacy_data->>'readTime') AS legacy_data FROM blog_posts WHERE status='published' AND published_at<=now() AND slug<>$1 ORDER BY published_at DESC LIMIT 4",[params.slug]);
 return <BlogDetailTemplate post={formatPost(post)} relatedPosts={rows.map(formatPost)}/>;
}
