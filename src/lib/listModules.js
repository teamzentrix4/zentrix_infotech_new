import { ListQueryError, queryList, dateFilter, endDateFilter } from './listQuery';
const dates = { dateFrom: dateFilter('created_at'), dateTo: endDateFilter('created_at') };
const status = { allowed: ['draft','published','unpublished','other'], sql: p => `CASE ${p} WHEN 'unpublished' THEN status <> 'published' WHEN 'other' THEN status NOT IN ('draft','published') ELSE status = ${p} END` };
const equal = column => ({ sql: p => `lower(COALESCE(${column},'')) = lower(${p})` });
const citySource = `SELECT c.id,c.name,c.slug,c.description,c.image_url,c.visible,c.explore_slug,c.updated_at,(h.status='published') AS hub_published,
 CASE lower(c.name) WHEN 'moradabad' THEN 'Uttar Pradesh' WHEN 'noida' THEN 'Uttar Pradesh' WHEN 'bareilly' THEN 'Uttar Pradesh' WHEN 'delhi' THEN 'National Capital Territory' ELSE 'Service location' END AS region FROM city_cards c LEFT JOIN city_hub_pages h ON h.city_slug=c.slug`;
export function citiesList(params, admin = false, executor) {
 return queryList(params, { source: citySource + (admin ? '' : ' WHERE visible'), search: "name || ' ' || slug || ' ' || description || ' ' || region", defaultSort:'id', defaultOrder:'asc', limit:admin?20:12,
  sorts:{id:'id',name:'lower(name)',created_at:'id',updated_at:'updated_at'},
  filters:{city:equal('slug'),state:equal('region'),...(admin?{status:{allowed:['visible','hidden'],sql:p=>`visible = (${p} = 'visible')`}}:{})}}, executor);
}
export function blogsList(params, admin = false, executor) {
 return queryList(params, { source:`SELECT id,title,slug,excerpt,featured_image,COALESCE(NULLIF(category,''),'Business & Growth') AS category,status,published_at,created_at,updated_at FROM blog_posts ${admin?'':"WHERE status='published' AND published_at<=now()"}`,
  select:admin?'id,title,slug,featured_image,status,updated_at':'slug,title,excerpt,featured_image,category,published_at',
  search:"title || ' ' || slug || ' ' || excerpt || ' ' || category || ' ' || status", defaultSort:admin?'updated_at':'published_at', limit:admin?10:12,
  sorts:{name:'lower(title)',title:'lower(title)',slug:'slug',status:'status',created_at:'created_at',updated_at:'updated_at',published_at:'published_at'},
  filters:{category:{sql:p=>`lower(category)=lower(${p})`},...dates,...(admin?{status}:{})}},executor);
}
export function seoList(params, executor) {
 if(params.has('mode')&&params.get('mode')!=='options')throw new ListQueryError('Invalid mode.');
 const options=params.get('mode')==='options';
 return queryList(params, { source:`SELECT id,slug,title,status,created_at,updated_at,
 jsonb_build_object('heroImage',COALESCE(data->>'heroImage',data#>>'{hero,imageUrl}'),'subtitle',COALESCE(data->>'subtitle',data->>'shortDescription')) AS data FROM seo_pages ${options?"WHERE status='published'":''}`,
 select:options?'id,slug,title,status':'id,slug,title,status,created_at,updated_at,data',search:"title || ' ' || slug", defaultSort:options?'title':'updated_at',defaultOrder:options?'asc':'desc',limit:options?20:30,
 sorts:{name:'lower(title)',title:'lower(title)',slug:'slug',status:'status',created_at:'created_at',updated_at:'updated_at'},
 filters:{status,...dates,excludeId:{validate:v=>/^[1-9]\d*$/.test(v),sql:p=>`id::text <> ${p}`},city:{sql:p=>`(${p} = ANY(string_to_array(slug,'/')))`},slugs:{max:12000,sql:p=>`slug = ANY(string_to_array(${p},','))`}}},executor);
}
export function leadsList(params, executor) {
 if(params.has('mode')&&params.get('mode')!=='contacts')throw new ListQueryError('Invalid mode.');
 const contacts=params.get('mode')==='contacts';
 const source="SELECT l.id,l.name,l.email,l.phone,l.service,l.message,l.source,l.seo_page_id,l.seo_page_title,l.seo_page_slug,l.seo_page_url,l.created_at,COALESCE(s.status,'new') AS status FROM leads l LEFT JOIN lead_status s ON s.lead_id=l.id";
 return queryList(params,{select:contacts?'id,name,email,phone':'id,name,email,phone,service,message,source,seo_page_title,seo_page_slug,created_at,status',source:contacts?`SELECT DISTINCT ON (lower(email)) * FROM (${source}) contacts WHERE email <> '' ORDER BY lower(email),created_at DESC,id DESC`:source,
 search:"name || ' ' || email || ' ' || coalesce(phone,'') || ' ' || coalesce(service,'') || ' ' || message",defaultSort:'created_at',
 sorts:{name:'lower(name)',email:'lower(email)',status:'status',created_at:'created_at'},filters:{...dates,status:{allowed:['new','contacted','closed'],sql:p=>`status=${p}`},service:equal('service'),source:equal('source'),city:{sql:p=>`(${p} = ANY(string_to_array(COALESCE(seo_page_slug,''),'/')))`}}},executor);
}
export function employeesList(params, executor) {
 return queryList(params,{source:'SELECT id,name,email,phone,designation,department,permissions,is_active,created_at,updated_at FROM admin_users', search:"concat_ws(' ',name,email,phone,designation,department)",defaultSort:'created_at',
 sorts:{name:'lower(name)',email:'lower(email)',created_at:'created_at',updated_at:'updated_at'},filters:{...dates,department:equal('department'),status:{allowed:['active','disabled'],sql:p=>`is_active = (${p}='active')`},permission:{allowed:['seo','blog','cities','leads','sitemap'],sql:p=>`${p}=ANY(permissions)`}}},executor);
}
