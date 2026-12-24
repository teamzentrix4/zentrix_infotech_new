require('dotenv').config()
const fs=require('fs'),assert=require('node:assert/strict'),swc=require('next/dist/build/swc')
const client=new (require('pg').Client)({connectionString:process.env.DATABASE_URL.replace('sslmode=require','sslmode=verify-full')})
const modules={db:{pool:client},adminAuth:{currentAdminUser:async()=>({role:'owner'}),hasPermission:()=>true,sessionValid:()=>true}}
function load(file){
 const code=swc.transformSync(fs.readFileSync(file,'utf8'),{filename:file,module:{type:'commonjs'},jsc:{parser:{syntax:'ecmascript',jsx:true},target:'es2022'}}).code
 const exports={}
 new Function('exports','require',code)(exports,key=>modules[key.split('/').pop()]||require(key))
 return exports
}
async function main(){
 await client.connect()
 await client.query('BEGIN READ ONLY')
 modules.listQuery=load('src/lib/listQuery.js')
 modules.listModules=load('src/lib/listModules.js')
 modules.siteContentLabels=load('src/lib/siteContentLabels.js')
 modules.siteContentCatalog={test:{x:{group:'components/HeroSection',label:'Headline',value:'Sample heading'}}}
 const {blogsList,citiesList,leadsList,seoList,employeesList}=modules.listModules
 const params=value=>new URLSearchParams(value)
 const fixture={source:"SELECT n AS id, CASE WHEN n%2=0 THEN 'Alpha' ELSE 'Beta' END AS name, n%3 AS category FROM generate_series(1,61) n",sorts:{name:'lower(name)'},defaultSort:'name',search:'name',filters:{category:{sql:p=>`category=${p}::int`}}}
 const result=await modules.listQuery.queryList(params('search=LPH&category=0&sortOrder=asc&limit=3&page=2'),fixture)
 assert.deepEqual(result.items.map(row=>row.id),[24,30,36])
 assert.equal(result.pagination.totalRecords,61)
 assert.equal(result.pagination.filteredRecords,10)
 for(const value of ['page=-1','page=2x','limit=101','sortBy=constructor','sortOrder=random','limit=2&limit=3','dateFrom=2026-02-30','dateFrom=2026-02-01&dateTo=2025-01-01','status=unknown']){
   await assert.rejects(blogsList(params(value),true),{status:400})
 }
 for(const term of ['%','_',String.fromCharCode(92)])assert.equal((await modules.listQuery.queryList(params({search:term}),fixture)).items.length,0)
 await blogsList(params('category=Web&status=published&sortBy=title&sortOrder=asc&dateFrom=2021-01-01'),true)
 await citiesList(params('status=visible&state=Uttar+Pradesh&sortBy=name'),true)
 await employeesList(params('status=active&permission=seo'))
 await leadsList(params('status=closed&service=Web'))
 const contacts=await leadsList(params('mode=contacts&limit=100'))
 assert.equal(new Set(contacts.items.map(row=>row.email.toLowerCase())).size,contacts.items.length)
 assert(contacts.items.every(row=>!('message' in row)))
 const options=await seoList(params('mode=options&excludeId=1&limit=10'))
 assert(options.items.every(row=>row.id!==1&&row.status==='published'&&!('data' in row)))
 modules.react={cache:fn=>fn}
 const fields=require('../content/compile.cjs').compile(fs.readFileSync('src/lib/projectsData.js','utf8'),'lib/projectsData.js').fields
 modules.siteContentCatalog['lib/projectsData']=fields
 const projects=load('src/lib/projectLists.js')
 const page=await projects.projectList(params('limit=3'))
 assert(page.items.length>0&&page.items.length<=3)
 const slug=page.items[0].slug
 assert.equal((await projects.findProject(slug,slug)).slug,slug)
 assert((await projects.projectList(params({exclude:slug}))).items.every(item=>item.slug!==slug))
 console.log('Combined conditions, validation, escaped keywords, contacts, options and projects passed')
 for(const [name,fn] of Object.entries(modules.listModules)){
  for(const params of ['limit=2','limit=2&page=9999','search=xyzabc123&limit=10']){
   const {items,pagination:p}=await fn(new URLSearchParams(params))
   assert(items.length<=p.pageSize&&p.page<=p.totalPages&&p.filteredRecords<=p.totalRecords)
   assert.equal(items.length,Math.min(p.pageSize,Math.max(0,p.filteredRecords-(p.page-1)*p.pageSize)))
   assert(!items.some(x=>'password_hash' in x||'body_content' in x))
  }
  console.log(name,'passed')
 }
 modules.blogStore={}; modules.cityLinks={}; modules.seoPages={};
 for(const [path,params] of [['blog','limit=10'],['cities','limit=10'],['seo-pages','limit=10'],['employees','limit=10'],['leads','limit=10'],['audit','month=2026-12'],['audit','employee=00000000-0000-0000-0000-000000000000'],['site-content','search=sample'],['sitemap','tab=database']]){
  const route=load('src/app/api/admin/'+path+'/route.js')
  const res=await route.GET(new Request('http://localhost/?'+params))
  assert.equal(res.status,200,path)
  const data=await res.json()
  assert(data.pagination.pageSize<=100)
  modules.adminAuth.currentAdminUser=async()=>null
  modules.adminAuth.hasPermission=()=>false
  assert([401,403].includes((await route.GET(new Request('http://localhost/'))).status))
  modules.adminAuth.currentAdminUser=async()=>({role:'employee',permissions:[]})
  assert.equal((await route.GET(new Request('http://localhost/'))).status,403)
  modules.adminAuth.currentAdminUser=async()=>({role:'owner'})
  modules.adminAuth.hasPermission=()=>true
  console.log(path,'passed')
 }
}
main().catch(e=>{console.error(e.message,e.position,e.stack.split('\n')[1]);process.exitCode=1}).finally(()=>client.end())
