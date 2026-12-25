import { ListQueryError, queryList, dateFilter, endDateFilter } from './listQuery';
const dates = { dateFrom: dateFilter('created_at'), dateTo: endDateFilter('created_at') };
const status = { allowed: ['draft','published','unpublished','other'], sql: p => `CASE ${p} WHEN 'unpublished' THEN status <> 'published' WHEN 'other' THEN status NOT IN ('draft','published') ELSE status = ${p} END` };
const equal = column => ({ sql: p => `lower(COALESCE(${column},'')) = lower(${p})` });
const citySource = `SELECT c.id,c.name,c.slug,c.description,c.image_url,c.visible,c.explore_slug,c.updated_at,(h.status='published') AS hub_published,
 CASE lower(c.slug)
  WHEN 'agra' THEN 'Uttar Pradesh' WHEN 'aligarh' THEN 'Uttar Pradesh' WHEN 'allahabad' THEN 'Uttar Pradesh' WHEN 'ghaziabad' THEN 'Uttar Pradesh' WHEN 'bareilly' THEN 'Uttar Pradesh' WHEN 'firozabad' THEN 'Uttar Pradesh' WHEN 'gorakhpur' THEN 'Uttar Pradesh' WHEN 'jhansi' THEN 'Uttar Pradesh' WHEN 'kanpur' THEN 'Uttar Pradesh' WHEN 'loni' THEN 'Uttar Pradesh' WHEN 'lucknow' THEN 'Uttar Pradesh' WHEN 'meerut' THEN 'Uttar Pradesh' WHEN 'moradabad' THEN 'Uttar Pradesh' WHEN 'noida' THEN 'Uttar Pradesh' WHEN 'saharanpur' THEN 'Uttar Pradesh' WHEN 'varanasi' THEN 'Uttar Pradesh'
  WHEN 'vadodara' THEN 'Gujarat' WHEN 'surat' THEN 'Gujarat' WHEN 'rajkot' THEN 'Gujarat' WHEN 'jamnagar' THEN 'Gujarat' WHEN 'bhavnagar' THEN 'Gujarat' WHEN 'ahmedabad' THEN 'Gujarat'
  WHEN 'ajmer' THEN 'Rajasthan' WHEN 'bikaner' THEN 'Rajasthan' WHEN 'jaipur' THEN 'Rajasthan' WHEN 'jodhpur' THEN 'Rajasthan' WHEN 'kota' THEN 'Rajasthan' WHEN 'udaipur' THEN 'Rajasthan'
  WHEN 'ambattur' THEN 'Tamil Nadu' WHEN 'chennai' THEN 'Tamil Nadu' WHEN 'coimbatore' THEN 'Tamil Nadu' WHEN 'madurai' THEN 'Tamil Nadu' WHEN 'salem' THEN 'Tamil Nadu' WHEN 'tiruchirappalli' THEN 'Tamil Nadu' WHEN 'tirunelveli' THEN 'Tamil Nadu'
  WHEN 'amravati' THEN 'Maharashtra' WHEN 'aurangabad' THEN 'Maharashtra' WHEN 'bhiwandi' THEN 'Maharashtra' WHEN 'jalgaon' THEN 'Maharashtra' WHEN 'kalyan-dombivli' THEN 'Maharashtra' WHEN 'kolhapur' THEN 'Maharashtra' WHEN 'malegaon' THEN 'Maharashtra' WHEN 'mira-bhayander' THEN 'Maharashtra' WHEN 'nagpur' THEN 'Maharashtra' WHEN 'nanded-waghala' THEN 'Maharashtra' WHEN 'nashik' THEN 'Maharashtra' WHEN 'navi-mumbai' THEN 'Maharashtra' WHEN 'pimpri-chinchwad' THEN 'Maharashtra' WHEN 'pune' THEN 'Maharashtra' WHEN 'sangli-miraj-kupwad' THEN 'Maharashtra' WHEN 'solapur' THEN 'Maharashtra' WHEN 'thane' THEN 'Maharashtra' WHEN 'ulhasnagar' THEN 'Maharashtra' WHEN 'vasai-virar' THEN 'Maharashtra'
  WHEN 'amritsar' THEN 'Punjab' WHEN 'jalandhar' THEN 'Punjab' WHEN 'ludhiana' THEN 'Punjab'
  WHEN 'asansol' THEN 'West Bengal' WHEN 'durgapur' THEN 'West Bengal' WHEN 'haora' THEN 'West Bengal' WHEN 'howrah' THEN 'West Bengal' WHEN 'kolkata' THEN 'West Bengal' WHEN 'maheshtala' THEN 'West Bengal' WHEN 'siliguri' THEN 'West Bengal'
  WHEN 'bangalore' THEN 'Karnataka' WHEN 'bengaluru' THEN 'Karnataka' WHEN 'belgaum' THEN 'Karnataka' WHEN 'gulbarga' THEN 'Karnataka' WHEN 'hubli-and-dharwad' THEN 'Karnataka' WHEN 'mangalore' THEN 'Karnataka'
  WHEN 'bhilai-nagar' THEN 'Chhattisgarh' WHEN 'raipur' THEN 'Chhattisgarh'
  WHEN 'bhopal' THEN 'Madhya Pradesh' WHEN 'gwalior' THEN 'Madhya Pradesh' WHEN 'indore' THEN 'Madhya Pradesh' WHEN 'jabalpur' THEN 'Madhya Pradesh' WHEN 'ujjain' THEN 'Madhya Pradesh'
  WHEN 'bhubaneswar' THEN 'Odisha' WHEN 'cuttack' THEN 'Odisha'
  WHEN 'delhi' THEN 'Delhi' WHEN 'chandigarh' THEN 'Chandigarh'
  WHEN 'dehradun' THEN 'Uttarakhand' WHEN 'dhanbad' THEN 'Jharkhand' WHEN 'jamshedpur' THEN 'Jharkhand' WHEN 'ranchi' THEN 'Jharkhand'
  WHEN 'faridabad' THEN 'Haryana' WHEN 'gurgaon' THEN 'Haryana' WHEN 'guwahati' THEN 'Assam' WHEN 'hyderabad' THEN 'Telangana' WHEN 'warangal' THEN 'Telangana'
  WHEN 'jammu' THEN 'Jammu and Kashmir' WHEN 'srinagar' THEN 'Jammu and Kashmir' WHEN 'kochi' THEN 'Kerala' WHEN 'thiruvananthapuram' THEN 'Kerala'
  WHEN 'guntur' THEN 'Andhra Pradesh' WHEN 'nellore' THEN 'Andhra Pradesh' WHEN 'vijayawada' THEN 'Andhra Pradesh' WHEN 'visakhapatnam' THEN 'Andhra Pradesh' WHEN 'gaya' THEN 'Bihar' WHEN 'patna' THEN 'Bihar'
  ELSE 'Other locations' END AS region FROM city_cards c LEFT JOIN city_hub_pages h ON h.city_slug=c.slug`;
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
