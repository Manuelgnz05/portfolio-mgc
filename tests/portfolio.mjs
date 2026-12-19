import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, copyFile, readFile } from 'node:fs/promises';

const profile=JSON.parse(await readFile('src/data/perfil.json','utf8'));
async function checkProfile(home,recruit,lang){
  const internship=profile.jobs.find(job=>job.id==='internship');
  const duration=lang==='es'?'Prácticas de un mes':'One-month internship';
  assert.equal(internship.company,'NTT DATA');
  assert.equal(internship.placement[lang],duration);
  assert.equal(internship.date,'2026');
  const intro=await home.locator('#inicio .intro').textContent();
  assert.match(intro,lang==='es'?/completé un mes de prácticas en NTT DATA/:/completed a one-month internship at NTT DATA/);
  const meta=await home.locator('meta[name=description]').getAttribute('content');
  for(const term of [profile.first,profile.last,'Java','Spring Boot']) assert.ok(meta.includes(term));
  const graph=JSON.parse(await home.locator('script[type="application/ld+json"]').textContent())['@graph'];
  assert.equal(graph[1].mainEntity['@id'],graph[0]['@id']);
  assert.equal(graph[1].inLanguage,lang);
  assert.ok(graph[0].knowsAbout.includes('Spring Boot'));
  for(const view of [home,recruit]){
    const body=await view.locator('main').textContent();
    assert.ok(body.includes('NTT DATA · '+duration));
    assert.ok(body.includes(profile.school));
    assert.ok(body.includes(profile.availability[lang]));
    assert.doesNotMatch(body,/vehículo propio|own car/i);
    assert.doesNotMatch(body,/trabajo (?:actualmente )?en NTT DATA|(?:work|working) at NTT DATA/i);
    assert.ok(await view.locator('main a[href="mailto:'+profile.email+'"]').count());
    for(const job of profile.jobs){
      assert.ok(body.includes(job.date) && body.includes(job.summary[lang]),job.id+' '+lang);
    }
    const href=await view.locator('main [data-cv]').first().getAttribute('href');
    const pdf=await view.request.get(new URL(href,view.url()).href);
    assert.equal(pdf.status(),200);
    assert.ok((await pdf.body()).equals(await readFile('cv/CV-'+lang.toUpperCase()+'.pdf')));
  }
}
const base=process.env.MGC_SITE_URL?'/':'/portfolio-mgc/';
const root='http://127.0.0.1:8765'+base;
const publicRoot=process.env.MGC_SITE_URL?new URL('/',process.env.MGC_SITE_URL).href:'https://manuelgnz05.github.io/portfolio-mgc/';
const browser = await chromium.launch({channel:'chrome'});
const endpoints = ['','en/'];
const errors = [];
let mediaReady=false;

async function open(width, path) {
  const page = await browser.newPage({
    locale:'es-ES',viewport:{width,height:width < 700 ? 844 : 730},
    reducedMotion:'reduce',colorScheme:'light'
  });
  page.setDefaultTimeout(12000);
  page.on('pageerror', e => errors.push(e.message));
  await page.route('https://gc.zgo.at/**',r=>r.abort());
  // Screenshots are built from the first pass, before responsive variants exist.
  if (!mediaReady) await page.route(/\/(portfolio|mobile)-(en|es)-\d+\.webp$/,r=>r.abort());
  await page.goto(root+path);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('header img, #inicio img')].map(img=>img.decode()));
  });
  return page;
}

async function capture(page,file,element=page) {
  await element.screenshot({path:'dist/'+file, animations:'disabled'});
  await copyFile('dist/'+file,'.preview'+base+file);
}

try {
  await mkdir('reports',{recursive:true});
  const first=await browser.newPage({locale:'en-GB',reducedMotion:'reduce'});
  first.setDefaultTimeout(10000);
  await first.goto(root,{waitUntil:'commit'});
  await first.waitForURL(root+'en/');
  await first.locator('.lang').click();
  await first.waitForFunction(()=>document.documentElement.lang==='es');
  await first.goto(root);
  assert.equal(await first.locator('html').getAttribute('lang'),'es');
  await first.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await first.waitForFunction(()=>!!navigator.serviceWorker.controller);
  // Simulate network loss inside this isolated browser context only.
  const worker=first.context().serviceWorkers()[0];
  await worker.evaluate(()=>{self.originalFetch=self.fetch;self.fetch=()=>Promise.reject(new TypeError('Offline'))});
  for(const path of endpoints){
    const res=await first.goto(root+path+'recruiter/');
    assert.equal(res.status(),503);
    assert.equal(await first.locator('html').getAttribute('lang'),path?'en':'es');
    assert.ok(await first.locator('main a').first().isVisible());
  }
  await worker.evaluate(()=>{self.fetch=self.originalFetch});
  await first.locator('main a').first().click();
  await first.locator('main h1').filter({hasText:'Manuel'}).waitFor();
  await first.close();
  for (const path of endpoints) {
    const lang = path?'en':'es';
    const page = await open(1200,path);
    await capture(page,'portfolio-'+lang+'.png');
    await page.emulateMedia({media:'print'});
    const cv=await page.pdf({preferCSSPageSize:true});
    assert.equal((cv.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1,'One A4 page '+lang);
    assert.ok(await page.locator('.paper-contact').isVisible());
    await page.emulateMedia({media:'screen'});
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.ok((await page.locator('#inicio a[href$=".pdf"]').getAttribute('href')).endsWith('CV-'+lang.toUpperCase()+'.pdf'));
    const recruit=await browser.newPage({locale:'es-ES',viewport:{width:360,height:800}});
    await recruit.goto(root+path+'recruiter/');
    assert.equal(await recruit.locator('html').getAttribute('lang'),lang);
    assert.equal(await recruit.locator('main article').count(),3);
    assert.equal(await recruit.locator('[data-cv]').getAttribute('href'),base+'CV-'+lang.toUpperCase()+'.pdf');
    assert.equal(await recruit.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.equal(await recruit.locator('link[rel=canonical]').getAttribute('href'),publicRoot+path+'recruiter/');
    await checkProfile(page,recruit,lang);
    await recruit.close();
    assert.equal(await page.locator('.evidence article a').count(),3);
    await page.locator('.qr summary').click();
    assert.equal(await page.locator('.qr img').count(),2);
    for(const img of await page.locator('.qr img').all())await img.evaluate(el=>el.decode());
    await page.locator('.qr summary').click();
    const projects = page.locator('#proyectos');
    assert.deepEqual(await projects.locator('article > h3').allTextContents(), ['PalCole','Portfolio MGC',path?'Subscription API marketplace':'Catálogo de APIs por suscripción']);
    const links = await projects.locator('a[href*="github.com/"]').evaluateAll(nodes => nodes.map(a=>a.href));
    assert.ok(links.length >= 5);
    assert.ok(links.includes('https://github.com/Manuelgnz05/documentos-TFG'));
    const tfg = projects.locator('#tfg');
    await tfg.locator('summary').click();
    await tfg.locator('.architecture button').nth(1).click();
    assert.ok(await tfg.locator('.architecture p').nth(1).isVisible());
    await tfg.locator('summary').click();
    for (const link of links) {
      assert.match(link, /^https:\/\/github\.com\/(Student-Pocket-Loop\/palcole-(astro|backend|react)|Manuelgnz05\/(portfolio-mgc|documentos-TFG))(\/|$)/);
    }
    const palcole=projects.locator('.gallery[aria-label="PalCole"]');
    assert.equal(await palcole.locator('a').count(),1);
    assert.equal(await palcole.locator('button').count(),0);
    assert.match(await palcole.locator('a').getAttribute('href'),/palcole\.webp$/);
    await page.locator('#theme').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    await page.locator('#theme').click();
    for (const gallery of await page.locator('.gallery:has(.controls)').all()) {
      await gallery.locator('button').last().click();
      assert.equal(await gallery.locator('span').textContent(),'2 / 2');
      await gallery.locator('button').first().click();
    }
    await page.locator('#proyectos details summary').first().click();
    const node = page.locator('.architecture button').nth(1);
    await node.click();
    assert.equal(await node.getAttribute('aria-pressed'),'true');
    assert.ok(await page.locator('#message').evaluate(form=>!form.checkValidity()));
    await page.keyboard.press('Control+k');
    await page.locator('#quick input').fill('PalCole');
    assert.equal(await page.locator('#quick a:visible').count(),1);
    await page.keyboard.press('Escape');
    const form=page.locator('#message');
    const endpoint=await form.getAttribute('data-endpoint');
    assert.match(endpoint,/^https:\/\/(formsubmit\.co\/ajax|formspree\.io\/f)\//);
    let attempt=0;
    await page.route(endpoint,route=>route.fulfill({status:++attempt===1?503:200,json:{success:true},headers:{'Access-Control-Allow-Origin':'*'}}));
    await form.locator('[name=name]').fill('QA');
    await form.locator('[name=email]').fill('qa@example.com');
    await form.locator('textarea').fill('Testing locally');
    await form.locator('button').click();
    await page.waitForFunction(()=>document.querySelector('#result').textContent.match(/failed|No se pudo/));
    assert.equal(await form.locator('textarea').inputValue(),'Testing locally');
    await form.locator('button').click();
    await page.waitForFunction(()=>document.querySelector('#message textarea').value==='');
    assert.equal(attempt,2);
    assert.ok(await page.locator('[data-preview]').isHidden());
    await page.locator('.cv-options summary').click();
    assert.ok(await page.locator('.cv-options .print').isVisible());
    assert.equal(await page.locator('[data-preview]').getAttribute('data-preview'),await page.locator('#inicio [data-cv]').getAttribute('href'));
    await page.locator('[data-preview]').click();
    assert.ok(await page.locator('#viewer iframe').isVisible());
    await page.keyboard.press('Escape');
    await page.locator('[data-zoom]').first().click();
    const zoomed=page.locator('#viewer[open] #media img');
    await zoomed.waitFor({state:'visible'});
    await zoomed.evaluate(image=>image.decode());
    assert.ok(await zoomed.isVisible());
    await page.keyboard.press('Escape');
    await page.evaluate(()=>window.mgcTest=true);
    await page.locator('#viewer').waitFor({state:'hidden'});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    await page.evaluate(()=>window.scrollTo(0,document.querySelector('#experiencia').offsetTop+180));
    const readingY=await page.evaluate(()=>document.querySelector('#experiencia').getBoundingClientRect().top);
    assert.ok(Math.abs(readingY+180)<2);
    await page.locator('.lang').evaluate(link=>link.click());
    await page.waitForFunction(lang=>document.documentElement.lang!==lang,lang);
    assert.ok(await page.evaluate(()=>window.mgcTest));
    await page.waitForFunction(y=>Math.abs(document.querySelector('#experiencia').getBoundingClientRect().top-y)<5,readingY);
    await page.locator('main a[href$="/projects/palcole/"]').first().click();
    await page.locator('main h1').filter({hasText:'PalCole'}).waitFor();
    assert.equal(await page.locator('#try-palcole, #palcole').count(),0);
    await page.close();
    const mobile = await open(390,path);
    await capture(mobile,'mobile-'+lang+'.png');
    await mobile.locator('#open').click();
    assert.ok(await mobile.locator('nav a').first().evaluate(a=>a.getBoundingClientRect().height>=44));
    await mobile.keyboard.press('Escape');
    assert.equal(await mobile.evaluate(()=>document.activeElement.id),'open');
    await mobile.locator('#open').click();
    await mobile.locator('nav a').first().click();
    assert.equal(await mobile.locator('#open').getAttribute('aria-expanded'),'false');
    const spring=mobile.locator('#skills a').filter({hasText:'Spring Boot'});
    assert.equal(await spring.getAttribute('href'),base+path+'projects/palcole/#backend');
    assert.equal(await mobile.locator('#skills a').filter({hasText:'Angular'}).getAttribute('href'),'#practicas');
    assert.ok((await mobile.locator('.goal').innerText()).includes('Spring Boot'));
    await mobile.close();
  }

  execFileSync(process.execPath,['media.mjs','--thumbnails'],{stdio:'inherit'});
  for(const lang of ['es','en']) for(const prefix of ['mobile','portfolio']) for(const w of [480,720,960]){
    const file=prefix+'-'+lang+'-'+w+'.webp';
    await copyFile('dist/'+file,'.preview'+base+file);
  }
  mediaReady=true;
  const external=new Set();
  const checked=new Set();
  for(const path of endpoints) for(const slug of ['', 'projects/palcole/', 'projects/portfolio/', 'projects/tfg/']){
    const page=await browser.newPage({locale:'es-ES',viewport:{width:360,height:800}});
    page.on('pageerror', e=>errors.push(e.message));
    // The audit runs after this test. Exercise the no-report state first.
    await page.route('**/metrics.json',r=>r.abort());
    const response=await page.goto(root+path+slug);
    assert.ok(response.ok());
    assert.equal(await page.locator('#try-palcole, #palcole, [src*="/demo-"]').count(),0);
    await page.locator('.social-preview summary').click();
    const card=page.locator('.social-preview img');
    await card.evaluate(img=>{img.loading='eager';return img.decode()});
    const og=await page.locator('meta[property="og:image"]').getAttribute('content');
    assert.equal(new URL(og).pathname,await card.getAttribute('src'));
    assert.deepEqual(await card.evaluate(img=>[img.naturalWidth,img.naturalHeight]),[1200,630]);
    assert.equal(await page.locator('meta[name="twitter:image"]').getAttribute('content'),og);
    assert.equal(await page.locator('meta[property="og:image:secure_url"]').getAttribute('content'),og);
    const compact=page.locator('.social-preview button').last();
    await compact.click();
    assert.equal(await compact.getAttribute('aria-pressed'),'true');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await page.locator('.social-preview summary').click();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,path+slug);
    for(const entry of await page.locator('.activity').all()){
      assert.match(await entry.innerText(),path?/Latest change/:/Último cambio/);
      assert.match(await entry.getAttribute('href'),/\/commit\/[a-f0-9]{40}$/);
    }
    if(slug){
      await page.evaluate(()=>{
        Object.defineProperty(navigator,'share',{value:undefined,configurable:true});
        Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>window.copiedUrl=url},configurable:true});
      });
      await page.locator('.share button').click();
      assert.equal(await page.evaluate(()=>window.copiedUrl),publicRoot+path+slug);
    }
    if(slug==='projects/palcole/'){
      assert.equal(await page.locator('#case-study li').count(),3);
      assert.match(await page.locator('#case-study li').last().innerText(),/JUnit/);
      assert.equal(await page.locator('#backend pre').count(),6);
      assert.equal(await page.locator('#backend dd').count(),4);
      await page.locator('#backend details summary').nth(3).click();
      assert.ok(await page.locator('#backend details[open] pre').isVisible());
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      assert.ok(await page.locator('#pal-map').isVisible());
      await page.locator('figure[aria-labelledby=pal-map] summary').focus();
      await page.keyboard.press('Enter');
      assert.ok(await page.locator('figure[aria-labelledby=pal-map] ol').isVisible());
      const shots=page.locator('.shots [data-zoom]');
      assert.equal(await shots.count(),4);
      assert.match(await shots.first().getAttribute('href'),/-mobile.webp$/);
      await shots.first().click();
      const thumbs=page.locator('.thumbs button');
      assert.equal(await thumbs.count(),4);
      await page.keyboard.press('End');
      assert.equal(await thumbs.last().getAttribute('aria-pressed'),'true');
      await page.keyboard.press('Home');
      assert.equal(await thumbs.first().getAttribute('aria-pressed'),'true');
      await thumbs.nth(2).click();
      assert.equal(await page.locator('#media img').getAttribute('src'),await shots.nth(2).getAttribute('href'));
      assert.equal(await thumbs.nth(2).getAttribute('aria-pressed'),'true');
      await thumbs.first().click();
      await page.locator('#viewer .zoom').click();
      assert.ok(await page.locator('#media').evaluate(el=>el.scrollWidth>el.clientWidth && getComputedStyle(el).overflowX==='auto'));
      await page.locator('#viewer .zoom').click();
      await page.locator('#viewer .full').click();
      await page.locator('#viewer.expanded').waitFor();
      await page.waitForFunction(()=>!!document.fullscreenElement || !document.fullscreenEnabled);
      await page.locator('#viewer .full').click();
      await page.locator('#viewer.expanded').waitFor({state:'detached'});
      await page.keyboard.press('ArrowLeft');
      assert.equal(await page.locator('#media img').getAttribute('src'),await shots.last().getAttribute('href'));
      await page.locator('.paging button').last().click();
      assert.equal(await page.locator('#media img').getAttribute('src'),await shots.first().getAttribute('href'));
      await page.locator('#media').evaluate(el=>{
        const fire=(type,x)=>{const touch=new Touch({identifier:1,target:el,clientX:x,clientY:100});el.dispatchEvent(new TouchEvent(type,{touches:type==='touchstart'?[touch]:[],changedTouches:[touch]}))};
        fire('touchstart',260);fire('touchend',50);
      });
      assert.equal(await page.locator('#media img').getAttribute('src'),await shots.nth(1).getAttribute('href'));
      await page.keyboard.press('Escape');
      await page.locator('.devices button').first().click();
      assert.match(await shots.first().getAttribute('href'),/market.webp/);
      for(const shot of await shots.all()){
        await shot.click();
        const img=page.locator('#viewer[open] #media img');
        await img.evaluate(el=>el.decode());
        assert.equal(await img.getAttribute('src'),await shot.getAttribute('href'));
        await page.keyboard.press('Escape');
        await page.locator('#viewer').waitFor({state:'hidden'});
      }
    }
    if(slug==='projects/tfg/'){
      assert.deepEqual(await page.locator('.milestones li').evaluateAll(rows=>rows.map(row=>row.dataset.stage)),['done','done','design','planned']);
      assert.equal(await page.locator('.milestones [aria-current="step"]').getAttribute('data-stage'),'design');
      const cases=page.locator('.map .options button');
      for(const i of [1,2,0]){
        await cases.nth(i).click();
        assert.equal(await page.locator('.map .outcome').isVisible(),i===0);
        assert.equal(await page.locator('.map .route button:visible').count(),i===1?2:3);
      }
      const services=page.locator('.services details');
      await page.locator('[data-service="3"]').click();
      assert.ok(await services.nth(3).locator('p').isVisible());
      assert.equal(await services.count(),7);
      for(const service of (await services.all()).reverse()){
        await service.locator('summary').click();
        assert.ok(await service.locator('p').isVisible());
        assert.equal(await page.locator('.services details[open]').count(),1);
      }
    }
    const links=await page.locator('a[href]').evaluateAll(nodes=>nodes.map(a=>a.href));
    for(const href of links){
      const url=new URL(href);
      if(url.origin!==new URL(root).origin){
        if(url.protocol==='https:') external.add(href);
        continue;
      }
      if(url.hash && url.pathname===new URL(page.url()).pathname) assert.ok(await page.locator(url.hash).count(),href);
      if(!checked.has(url.pathname)){
        assert.ok((await page.request.get(href)).ok(),href);
        checked.add(url.pathname);
      }
    }
    await page.close();
  }
  for(const href of external){
    try {
      let result=await fetch(href,{method:'HEAD',signal:AbortSignal.timeout(6000)});
      if(result.status===405){
        result=await fetch(href,{signal:AbortSignal.timeout(6000)});
        await result.body?.cancel();
      }
      if(!result.ok) console.warn('::warning::HTTP '+result.status+' '+href);
    } catch { console.warn('::warning::Check URL '+href); }
  }
  for (const width of [360,390,768,1024,1280,1440]) {
    const layouts = [];
    for (const path of endpoints) {
      const page = await open(width,path);
      const positions = await page.evaluate(async () => {
        await Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()}));
        return {
          overflow:document.documentElement.scrollWidth > innerWidth,
          boxes:[...document.querySelectorAll('main section, #inicio figure, .cards article')].map(el=>{
            const b=el.getBoundingClientRect();
            return [b.top,b.left,b.width,b.height].map(Math.round);
          })
        };
      });
      assert.equal(positions.overflow,false,'Horizontal overflow at '+width);
      layouts.push(positions.boxes);
      await page.screenshot({path:'reports/'+width+'-'+(path?'en':'es')+'.png',fullPage:true});
      await page.close();
    }
    for (const [i,box] of layouts[0].entries()) {
      const delta = Math.max(...box.map((n,j)=>Math.abs(n-layouts[1][i][j])));
      assert.ok(delta<=2,'Layout mismatch at '+width+'px, box '+i+' differs by '+delta+'px');
    }
  }
  assert.deepEqual(errors,[]);
  console.log('ES/EN, mobile menu, carousel, project pages, diagrams, form, theme and project selection passed');
} finally { await browser.close(); }
