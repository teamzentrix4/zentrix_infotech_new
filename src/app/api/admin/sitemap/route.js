import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';
import { pool } from '@/lib/db';
import { queryList, listHeaders } from '@/lib/listQuery';
import { currentAdminUser, hasPermission } from '@/lib/adminAuth';
export const dynamic='force-dynamic';
const value=(block,name)=>block.match(new RegExp('<'+name+'>([\\s\\S]*?)</'+name+'>','i'))?.[1]?.trim()||'';
async function staticPages(){try{const xml=await readFile(path.join(process.cwd(),'public','sitemap.xml'),'utf8');return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/gi)].map(match=>{const block=match[1],url=value(block,'loc');return url?{url,title:new URL(url).pathname==='/'?'Home':new URL(url).pathname,type:'Static XML',lastModified:value(block,'lastmod')||undefined,changefreq:value(block,'changefreq')||undefined,priority:value(block,'priority')||undefined}:null;}).filter(Boolean);}catch{return [];}}
export async function GET(request){
 const user=await currentAdminUser();if(!user)return NextResponse.json({error:'Please sign in.'},{status:401});if(!hasPermission(user,'sitemap'))return NextResponse.json({error:'Permission denied.'},{status:403});
 try {
  const staticXml=await staticPages();
  const source=`WITH entries AS (
    SELECT url,title,type,"lastModified",changefreq,priority,0 AS rank FROM jsonb_to_recordset($1::jsonb) AS x(url text,title text,type text,"lastModified" text,changefreq text,priority text)
    UNION ALL SELECT '/cities/'||c.slug,c.name,'City',COALESCE(h.updated_at,c.updated_at)::text,'weekly','0.7',1 FROM city_cards c LEFT JOIN city_hub_pages h ON h.city_slug=c.slug WHERE c.visible AND (c.slug='moradabad' OR h.status='published')
    UNION ALL SELECT '/cities','Cities We Serve','City directory',NULL,'weekly','0.7',1
    UNION ALL SELECT '/blog/'||slug,title,'Blog post',updated_at::text,'weekly','0.7',2 FROM blog_posts WHERE status='published' AND published_at<=now()
    UNION ALL SELECT '/'||slug,title,'Admin SEO page',updated_at::text,'weekly',COALESCE(data#>>'{metadata,sitemapPriority}','0.7'),3 FROM seo_pages WHERE status='published' AND COALESCE(data#>>'{metadata,includeInSitemap}','true')<>'false'
    UNION ALL SELECT url,url,'Custom URL',last_modified::text,changefreq,priority::text,4 FROM sitemap_custom_urls
   ), normalized AS (SELECT *,regexp_replace(url,'^https?://[^/]+','') AS route FROM entries)
   SELECT DISTINCT ON (route) route AS id,url,title,type,"lastModified",changefreq,priority,CASE WHEN type IN ('Static XML','Custom URL') THEN 'custom' ELSE 'database' END AS tab FROM normalized ORDER BY route,rank DESC`;
  const {items,pagination,summary}=await queryList(new URL(request.url).searchParams,{source,values:[JSON.stringify(staticXml)],search:"url || ' ' || title",defaultSort:'url',defaultOrder:'asc',sorts:{url:'url',name:'lower(title)',title:'lower(title)',updated_at:'"lastModified"',created_at:'"lastModified"'},filters:{tab:{allowed:['custom','database'],sql:p=>`tab=${p}`},type:{sql:p=>`type=${p}`}},summary:"SELECT jsonb_build_object('total',count(*),'custom',count(*) FILTER(WHERE tab='custom'),'database',count(*) FILTER(WHERE tab='database')) FROM base"});
  return NextResponse.json({pages:items,pagination,summary},{headers:listHeaders});
 }catch(e){return NextResponse.json({error:e.status===400?e.message:'Could not load sitemap.'},{status:e.status||503});}
}
export async function POST(request){const user=await currentAdminUser();if(!user||!hasPermission(user,'sitemap'))return NextResponse.json({error:'Permission denied.'},{status:403});const body=await request.json().catch(()=>({}));let url=String(body.url||'').trim();if(url.startsWith('/'))url='https://www.zentrixinfotech.com'+url;if(!/^https?:\/\/[^\s]+$/i.test(url))return NextResponse.json({error:'Enter a valid URL or path.'},{status:400});const priority=Number(body.priority);if(!Number.isFinite(priority)||priority<.1||priority>1)return NextResponse.json({error:'Priority must be 0.1 to 1.0.'},{status:400});try{const {rows}=await pool.query('INSERT INTO sitemap_custom_urls(url,changefreq,priority,last_modified) VALUES($1,$2,$3,$4) RETURNING *',[url,['daily','weekly','monthly','yearly'].includes(body.changefreq)?body.changefreq:'weekly',priority,body.lastModified||new Date().toISOString().slice(0,10)]);return NextResponse.json({page:{url:rows[0].url,title:rows[0].url,type:'Custom URL',lastModified:rows[0].last_modified,changefreq:rows[0].changefreq,priority:rows[0].priority}},{status:201});}catch(e){return NextResponse.json({error:e.code==='23505'?'This URL already exists.':'Could not add URL.'},{status:400});}}
