import 'dotenv/config';
import fs from 'node:fs/promises';
import pg from 'pg';
import { legacyBody } from '../src/lib/blogLegacy.mjs';

if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL is required.');
const source=await fs.readFile(new URL('../src/lib/blogsData.js',import.meta.url));
const {blogsData}=await import('data:text/javascript;base64,'+source.toString('base64'));
const posts=Object.values(blogsData);
const client=new pg.Client({connectionString:process.env.DATABASE_URL});
try{
 await client.connect();
 await client.query('BEGIN');
 await client.query('ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS legacy_data JSONB');
 await client.query('ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS legacy_body TEXT');
 const existing=await client.query('SELECT slug,legacy_data IS NOT NULL AS migrated FROM blog_posts WHERE slug=ANY($1::text[])',[posts.map(p=>p.slug)]);
 const conflicts=existing.rows.filter(row=>!row.migrated);
 if(conflicts.length)throw new Error('Migration stopped: existing database posts share these slugs: '+conflicts.map(p=>p.slug).join(', '));
 let inserted=0;
 for(const post of posts){
   const body=legacyBody(post);
   if(!body||!post.rawDate||Number.isNaN(Date.parse(post.rawDate)))throw new Error('Invalid source data for '+post.slug);
   const result=await client.query("INSERT INTO blog_posts (title,slug,excerpt,body_content,featured_image,category,tags,status,published_at,seo_title,seo_description,legacy_data,legacy_body) VALUES ($1,$2,$3,$4,$5,$6,$7,'published',$8,$9,$10,$11,$4) ON CONFLICT (slug) DO NOTHING",[post.title,post.slug,post.description,body,post.cover,post.category||'',post.tags||[],post.rawDate,post.title,post.description,JSON.stringify(post)]);
   inserted+=result.rowCount;
 }
 const count=await client.query('SELECT count(*)::int AS count FROM blog_posts WHERE slug=ANY($1::text[]) AND legacy_data IS NOT NULL',[posts.map(p=>p.slug)]);
 if(count.rows[0].count!==posts.length)throw new Error('Migration verification failed; transaction rolled back.');
 await client.query('COMMIT');
 console.log('Blog migration complete:',inserted,'inserted;',count.rows[0].count,'legacy posts verified.');
}catch(error){await client.query('ROLLBACK').catch(()=>{});console.error('Blog migration failed:',error.message);process.exitCode=1;}
finally{await client.end().catch(()=>{});}
