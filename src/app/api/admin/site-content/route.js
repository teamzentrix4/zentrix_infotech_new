import { NextResponse } from 'next/server';
import { isDeepStrictEqual } from 'node:util';
import catalog from '@/lib/siteContentCatalog';
import { pool } from '@/lib/db';
import { queryList, listHeaders } from '@/lib/listQuery';
import { categoryFor, groupName } from '@/lib/siteContentLabels';
import { sameOrigin, currentAdminUser } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';
const fail = (error, status) => NextResponse.json({ error }, { status });
const urlField = /^(href|src|poster|url|image|cover|heroImage|liveUrl|ctaHref|imageUrl|link)$/i;

function valid(value, original, label) {
  if (typeof original === 'string') {
    if (typeof value !== 'string' || value.length > 32000) return false;
    if (/^(?:javascript|data|vbscript):/i.test(value.replace(/[\s\u0000-\u001f]+/g,''))) return false;
    if (label === 'slug') return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
    if (label === 'data-count') return /^\d+(?:\.\d+)?$/.test(value);
    if (label === 'type' && original === 'website') return value === original;
    if (urlField.test(label) || /^(https?:\/\/|mailto:|tel:|\/(?!\/))/.test(original)) {
      if (/[^\S ]|[\\\u0000-\u001f\u007f]/.test(value)) return false;
      return /^(\/(?!\/)|https?:\/\/|#|mailto:|tel:)/i.test(value);
    }
    return true;
  }
  if (Array.isArray(original)) {
    if (!Array.isArray(value) || value.length > Math.max(500,original.length)) return false;
    if (label === 'projectRecords' && new Set(value.map(item=>item?.slug)).size !== value.length) return false;
    if (label === 'INSTAGRAM_PROFILES' && !value.length) return false;
    // Tuples retain their positional schema. Lists of records can grow and reorder.
    if (label === 'tuple') return value.length === original.length && value.every((v,i)=>valid(v,original[i],'item'));
    return value.every(v => original.some(sample => valid(v,sample,Array.isArray(sample)?'tuple':label)));
  }
  if (original && typeof original === 'object') {
    return value && typeof value === 'object' && !Array.isArray(value)
      && Object.keys(value).length === Object.keys(original).length
      && Object.entries(original).every(([k,v]) => Object.hasOwn(value,k) && valid(value[k],v,k));
  }
  return typeof value === typeof original;
}

export async function GET(request) {
  const user=await currentAdminUser();
  if (!user) return fail('Please sign in.',401);
  if (user.role !== 'owner') return fail('Permission denied.',403);
  try {
    const params=new URL(request.url).searchParams;
    if(params.has('section')||params.has('field')){
      const section=params.get('section'),id=params.get('field');
      const definition=Object.hasOwn(catalog,section)&&Object.hasOwn(catalog[section],id)&&catalog[section][id];if(!definition)return fail('Unknown website field.',400);
      const {rows}=await pool.query('SELECT value FROM site_content WHERE section=$1 AND field=$2',[section,id]);
      return NextResponse.json({row:{...definition,section,id,current:rows[0]?.value??definition.value}},{headers:listHeaders});
    }
    const definitions=Object.entries(catalog).flatMap(([section,fields])=>Object.entries(fields).map(([id,f])=>({...f,id,section,category:categoryFor(f.group),groupTitle:groupName(f.group)})));
    const groups=[...new Set(definitions.map(r=>r.group))].sort((a,b)=>groupName(a).localeCompare(groupName(b)));
    const categories=[...new Set(definitions.map(r=>r.category))];
    const selectedGroup=params.get('group');
    const candidates=selectedGroup?definitions.filter(r=>r.group===selectedGroup):definitions;
    const source=`SELECT d.id,d.section,d."group",d.label,d."displayLabel",d.category,d."groupTitle",COALESCE(s.value,d.value) AS current
      FROM jsonb_to_recordset($1::jsonb) AS d(id text,section text,"group" text,label text,"displayLabel" text,category text,"groupTitle" text,value jsonb)
      LEFT JOIN site_content s ON s.section=d.section AND s.field=d.id`;
    const {items,pagination}=await queryList(params,{source,values:[JSON.stringify(candidates)],search:`"groupTitle" || ' ' || label || ' ' || current::text`,defaultSort:'name',defaultOrder:'asc',tie:'section,id',
      sorts:{name:'"groupTitle",label',section:'section'},filters:{category:{sql:p=>`category=${p}`},group:{sql:p=>`"group"=${p}`}},
      select:`id,section,"group",label,"displayLabel",left(CASE WHEN jsonb_typeof(current)='string' THEN current#>>'{}' WHEN jsonb_typeof(current)='array' THEN jsonb_array_length(current)::text || ' items' ELSE COALESCE(current->>'title',current->>'name',current->>'q',label) END,180) AS preview, CASE WHEN jsonb_typeof(current)='array' THEN jsonb_array_length(current)>0 AND jsonb_typeof(current->0)='object' ELSE false END AS "canAdd"`});
    return NextResponse.json({rows:items,pagination,groups,categories,storageAvailable:true},{headers:listHeaders});
  }catch(error){console.error('Content list error:',error.code||error.message);return fail(error.status===400?error.message:'Could not load website content. Please retry.',error.status||503);}
}

export async function PATCH(request) {
  const user=await currentAdminUser();
  if (!user) return fail('Please sign in.',401);
  if (user.role !== 'owner') return fail('Permission denied.',403);
  if (!sameOrigin(request)) return fail('Invalid request.',403);
  const body = await request.json().catch(()=>null);
  if (!body || !Object.hasOwn(catalog,body.section) || !Object.hasOwn(catalog[body.section],body.field)) return fail('Unknown website field.',400);
  const {section,field,value,previous} = body;
  const definition = catalog[section][field];
  if (!valid(value,definition.value,definition.label)) return fail('Check the field format and link addresses.',400);
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1),hashtext($2))',[section,field]);
    const {rows} = await client.query('SELECT value FROM site_content WHERE section=$1 AND field=$2',[section,field]);
    if (!isDeepStrictEqual(rows[0]?.value ?? definition.value,previous)) {
      await client.query('ROLLBACK');
      return fail('Another admin changed this field. Reload before saving.',409);
    }
    if (isDeepStrictEqual(value,definition.value)) await client.query('DELETE FROM site_content WHERE section=$1 AND field=$2',[section,field]);
    else await client.query('INSERT INTO site_content(section,field,value) VALUES($1,$2,$3) ON CONFLICT(section,field) DO UPDATE SET value=EXCLUDED.value',[section,field,JSON.stringify(value)]);
    await client.query('COMMIT');
    return NextResponse.json({ok:true});
  } catch {
    if(client) await client.query('ROLLBACK').catch(()=>{});
    return fail('Website content could not be saved.',503);
  } finally {client?.release();}
}
