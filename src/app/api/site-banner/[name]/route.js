import templates from '@/lib/siteBanners';
import { loadSiteContent } from '@/lib/siteContentStore';

export const dynamic = 'force-dynamic';
const entities = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
export async function GET(request,{params}) {
  if (!Object.hasOwn(templates,params.name)) return new Response(null,{status:404});
  const {scope,html,slots} = templates[params.name];
  const fields = (await loadSiteContent().catch(()=>({})))[scope] || {};
  let result = html;
  for (const {start,end,id} of slots) {
    if (Object.hasOwn(fields,id)) result = result.slice(0,start)+fields[id].replace(/[&<>"']/g,c=>entities[c])+result.slice(end);
  }
  return new Response(result,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
