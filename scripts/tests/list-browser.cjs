const next = require('next');
const http = require('node:http');
const assert = require('node:assert/strict');
const puppeteer = require('puppeteer');

async function check() {
  const app = next({dev:false});
  await app.prepare();
  const server = http.createServer(app.getRequestHandler());
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base = 'http://127.0.0.1:'+server.address().port;
  let browser;
  try {
    browser = await puppeteer.launch({headless:true});
    const page = await browser.newPage();
    const errors=[], searches=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(r.url().includes('/api/cities?'))searches.push(new URL(r.url()).searchParams.get('search'))});
    await page.setRequestInterception(true);
    page.on('request',r=>r.url().startsWith(base)&&!['image','media'].includes(r.resourceType())?r.continue():r.abort());
    for(const path of ['cities','blog','projects']){
      const response=await fetch(base+'/api/'+path+'?limit=2');
      assert.equal(response.status,200,path);
      const body=await response.json();
      assert(body[path==='blog'?'posts':path].length<=2);
      assert.equal(body.pagination.pageSize,2);
      assert.equal((await fetch(base+'/api/'+path+'?limit=101')).status,400);
      console.log(path,'HTTP list and limit passed');
    }
    await page.goto(base+'/cities',{waitUntil:'domcontentloaded',timeout:60000});
    await page.waitForSelector('.cities-card');
    await page.waitForFunction(()=>document.querySelector('.cities-search input') && Object.keys(document.querySelector('.cities-search input')).some(key=>key.startsWith('__reactProps')));
    await page.type('.cities-search input','delhi',{delay:25});
    await page.waitForFunction(()=>location.search.includes('search=delhi')&&document.querySelectorAll('.cities-card').length===1&&document.querySelector('.cities-card h3').textContent==='Delhi');
    assert.deepEqual(searches.filter(Boolean),['delhi']);
    console.log('City search, URL and debounce passed');
    await page.goto(base+'/blog?limit=2',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.querySelectorAll('a[href^="/blog/"]').length>0);
    await page.goto(base+'/projects',{waitUntil:'domcontentloaded'});
    await page.waitForSelector('section[aria-label="Our Projects"] a[href^="/projects/"]');
    assert.equal(errors.length,0,errors.join(' | '));
    console.log('Blog and project rendering passed');
  } finally {
    await browser?.close();
    server.closeAllConnections();
    server.close();
    await app.close();
  }
}
check().then(()=>process.exit(0)).catch(e=>{console.error(e.message);process.exit(1)});
