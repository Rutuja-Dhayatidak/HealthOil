const fs=require('fs'),path=require('path'),{spawn}=require('child_process'),{createRequire}=require('module');
exports.run=async function(ctx){
 const {root,out,env,children,check,models,accounts}=ctx;
 if(!ctx.results.some(r=>r.id==='ADMIN-COUNTS'))await require('./additional.cjs')(ctx);
 const {chromium,firefox,webkit}=createRequire(path.join(root,'docs/testing/tools/package.json'))('playwright');
 const inventory=JSON.parse(fs.readFileSync(path.join(out,'inventory.json'))),browserEvidence=[];
 fs.mkdirSync(path.join(out,'screenshots'),{recursive:true});
 const ports={frontend:5173,admin:5174,vendor:5175};
 for(const [app,port]of Object.entries(ports)){
  const child=spawn(process.execPath,[path.join(__dirname,'vite-runner.mjs'),root,app,String(port)],{env,cwd:path.join(root,'docs/testing'),windowsHide:true,stdio:['ignore','pipe','pipe']});children.push(child);
  const log=fs.createWriteStream(path.join(out,app+'-startup.log'));child.stdout.pipe(log);child.stderr.pipe(log);
 }
 for(const [app,port]of Object.entries(ports)){let ready=false;for(let i=0;i<80;i++){try{const r=await fetch('http://127.0.0.1:'+port+(app==='frontend'?'/':'/'+app+'/'));if(r.ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,250));}if(!ready)throw Error('Vite did not start: '+app);}
 for(const [name,engine]of Object.entries({chromium,firefox,webkit})){
  let browser;try{const options={headless:true};const fallback=path.join(process.env.LOCALAPPDATA||'','ms-playwright/chromium-1259/chrome-win64/chrome.exe');if(name==='chromium'&&!fs.existsSync(engine.executablePath())&&fs.existsSync(fallback))options.executablePath=fallback;browser=await engine.launch(options);browserEvidence.push({browser:name,version:browser.version(),executable:options.executablePath||engine.executablePath()});}catch(e){browserEvidence.push({browser:name,status:'BLOCKED',reason:e.message});continue;}
  for(const app of ['frontend','admin','vendor']){
   const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
   const blockedExternal=[];await context.route('**/*',async route=>{const u=new URL(route.request().url());if(['127.0.0.1','localhost'].includes(u.hostname)||['data:','blob:'].includes(u.protocol))await route.continue();else{blockedExternal.push({host:u.hostname,type:route.request().resourceType()});await route.abort('blockedbyclient');}});
   const page=await context.newPage();let errors=[],network=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('127.0.0.1'))network.push({url:r.url(),status:r.status()});});
   const origin='http://127.0.0.1:'+ports[app];const login=app==='frontend'?'/login':'/'+app+'/login';
   await check('BROWSER-LOGIN-'+name+'-'+app,app,'Browser login in '+name,app+'/src/App.jsx','Login reaches authenticated page and stores session',async()=>{
    await page.goto(origin+login,{waitUntil:'domcontentloaded'});await page.locator('input[type=email]').fill(accounts[app==='frontend'?'customer':app]);await page.locator('input[type=password]').fill(accounts.pass);await page.locator('button[type=submit]').click();
    try{await page.waitForURL(url=>!url.pathname.endsWith('/login'),{timeout:10000});}catch{}
    const authenticated=await page.evaluate(a=>!!localStorage.getItem(a==='frontend'?'token':a==='admin'?'adminToken':'vendorToken'),app);
    return {ok:authenticated&&!page.url().endsWith('/login'),authenticated,url:page.url()};
   });
   const representative=app==='frontend'?'/':app==='admin'?'/admin/dashboard':'/vendor/dashboard';
   const paths=name==='chromium'?inventory.routes.filter(r=>r.application===app&&!r.path.includes(':')&&!r.path.includes('*')&&!r.path.endsWith('/login')).map(r=>r.path):[representative];
   for(const pathname of [...new Set(paths)]){
    await check('UI-ROUTE-'+name+'-'+app+'-'+pathname.replace(/\W+/g,'_'),app,'Route render and local resources '+pathname,app+'/src/App.jsx','Nonempty page; no uncaught JS errors; local resources below 400',async()=>{
     errors=[];network=[];const start=performance.now();await page.goto(origin+pathname,{waitUntil:'domcontentloaded',timeout:20000});await page.waitForTimeout(400);
     const body=(await page.locator('body').innerText()).trim();const shot=name+'-'+app+'-'+pathname.replace(/\W+/g,'_')+'-1440.png';await page.screenshot({path:path.join(out,'screenshots',shot),fullPage:true,animations:'disabled',timeout:10000});
     const record={browser:name,app,path:pathname,finalURL:page.url(),width:1440,bodyCharacters:body.length,uncaughtErrors:[...errors],localHTTPErrors:[...network],navigationMs:performance.now()-start,screenshot:'evidence/screenshots/'+shot,externalRequestsBlocked:blockedExternal.length};browserEvidence.push(record);
     return {ok:body.length>30&&errors.length===0&&network.length===0,...record};
    },'Medium');
   }
   for(const width of [360,390,768,1024,1440,1920]){
    await check('UI-WIDTH-'+name+'-'+app+'-'+width,app,'Responsive viewport '+width+'px in '+name,app+'/src/App.jsx','No horizontal document overflow, no local broken images, no uncaught errors',async()=>{
     errors=[];network=[];await page.setViewportSize({width,height:1000});await page.goto(origin+representative,{waitUntil:'domcontentloaded'});await page.waitForTimeout(400);
     const dimensions=await page.evaluate(()=>({viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,localBrokenImages:[...document.images].filter(i=>i.src.startsWith(location.origin)&&i.complete&&i.naturalWidth===0).map(i=>i.getAttribute('src')),unnamedButtons:[...document.querySelectorAll('button')].filter(b=>!b.innerText.trim()&&!b.getAttribute('aria-label')&&!b.getAttribute('title')).length,unlabelledInputs:[...document.querySelectorAll('input:not([type=hidden])')].filter(i=>!i.labels?.length&&!i.getAttribute('aria-label')&&!i.getAttribute('aria-labelledby')).length}));
     await page.keyboard.press('Tab');const focus=await page.evaluate(()=>({tag:document.activeElement.tagName,outline:getComputedStyle(document.activeElement).outlineStyle}));
     const shot=name+'-'+app+'-'+width+'.png';await page.screenshot({path:path.join(out,'screenshots',shot),fullPage:true,animations:'disabled',timeout:10000});
     const record={browser:name,app,width,...dimensions,focus,uncaughtErrors:[...errors],screenshot:'evidence/screenshots/'+shot};browserEvidence.push(record);fs.writeFileSync(path.join(out,'browser-evidence.json'),JSON.stringify(browserEvidence,null,2));
     return {ok:dimensions.documentWidth<=width+1&&dimensions.localBrokenImages.length===0&&errors.length===0,...record};
    },'Medium');
   }
   // Session refresh and back-button observation, using the existing browser session.
   await check('UI-REFRESH-'+name+'-'+app,app,'Authenticated dashboard refresh retains session',app+'/src/App.jsx','Session and rendered dashboard survive refresh',async()=>{await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(250);return {ok:!page.url().endsWith('/login')&&(await page.locator('body').innerText()).trim().length>30,url:page.url()};},'Medium');
   await context.close();
  }
  await browser.close();
 }
 fs.writeFileSync(path.join(out,'browser-evidence.json'),JSON.stringify(browserEvidence,null,2));
};
