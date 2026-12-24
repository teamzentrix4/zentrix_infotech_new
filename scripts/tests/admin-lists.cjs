// Render list components in isolation, without a login or writes to admin APIs.
const fs = require('node:fs');
const swc = require('next/dist/build/swc');
const puppeteer = require('puppeteer');
const assert = require('node:assert/strict');
const modules = ['AdminSection','ManageCities','ManageBlog','ManageSeo','ManageEmployees','AuditDashboard','ManageSitemap','ManageSiteContent','AdminPanel'];
async function check(){
 const browser=await puppeteer.launch({headless:true});
 try {
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setRequestInterception(true);
  page.on('request',r=>r.resourceType()==='document'?r.respond({contentType:'text/html',body:'<div id="root"></div>'}):r.abort());
  await page.goto('http://localhost/admin');
  for(const lib of ['react','react-dom']) await page.addScriptTag({path:'node_modules/'+lib+'/umd/'+lib+'.production.min.js'});
  const sources={};
  for(const path of ['hooks/useServerList','components/data/ListPagination','lib/siteContentLabels','lib/cityLinks',...modules.map(n=>'components/admin/'+n)]){
   const filename='src/'+path+'.js';
   sources[path.split('/').pop()]=swc.transformSync(fs.readFileSync(filename,'utf8'),{filename,module:{type:'commonjs'},jsc:{target:'es2022',parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'classic'}}}}).code;
  }
  await page.evaluate(sources=>{
   const libs={react:React,seoServices:{seoServices:[]}};
   for(const [name,code] of Object.entries(sources)){
    new Function('exports','require',code)(libs[name]={},id=>libs[id.split('/').pop()]||(()=>null));
   }
   const root=ReactDOM.createRoot(document.getElementById('root'));
   window.renderList=(name,initialSection)=>{
    history.replaceState(null,'','/admin');
    root.render(React.createElement(libs[name].default,{initialSection,initiallyAuthenticated:true,key:name+initialSection}));
   };
   window.calls=[];
   window.fetch=async (url,options)=>{
    const params=new URL(url,location.href).searchParams;
    const page=Number(params.get('page')||1),limit=Number(params.get('limit')||20);
    const name='Sample '+page, now=new Date().toISOString();
    const row={id:page,data:{},name,slug:'sample',title:name,url:'/sample',group:'components/HeroSection',label:name,section:'components/HeroSection',preview:name,permissions:[],phone:'123',email:'sample@example.org',description:name,status:'published',created_at:now,updated_at:now,visible:true,actions:1,logins:1};
    calls.push(url);
    const data={user:{...row,role:'owner'},leads:[row],cities:[row],posts:[row],pages:[row],employees:[row],rows:[row],categories:['Home and shared sections'],groups:['components/HeroSection'],pagination:{page,pageSize:limit,limit,filteredRecords:120,totalRecords:120,total:120,totalPages:Math.ceil(120/limit)}};
    return Response.json(data);
   };
  },sources);
  for(const name of [...modules.slice(1,-1),'Leads','Contacts']){
   await page.evaluate(name=>{calls.length=0;renderList(['Leads','Contacts'].includes(name)?'AdminPanel':name,name)},name);
   try{
    await page.waitForFunction(()=>calls.some(c=>c.includes('page=1'))&&!document.querySelector('[aria-label="Loading records"]')&&document.body.innerText.length>10,{timeout:2500});
    const next=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(el=>el.innerText.includes('Next'));if(b)b.click();return !!b});
    if(next)await page.waitForFunction(()=>calls.some(c=>c.includes('page=2')),{timeout:2000});
    console.log(name,next?'render and next page passed':'render passed');
   }catch(e){console.log(name,errors,await page.evaluate(()=>[calls,document.body.innerText.slice(-130)]));throw e}
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e.message);process.exitCode=1});
