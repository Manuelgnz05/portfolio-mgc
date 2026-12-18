import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, copyFile } from 'node:fs/promises';

const root = 'http://127.0.0.1:8765/portfolio-mgc/';
const browser = await chromium.launch({channel:'chrome'});
const endpoints = ['','en/'];
const errors = [];
let mediaReady=false;

async function open(width, path) {
  const page = await browser.newPage({
    viewport:{width,height:width < 700 ? 844 : 730},
    reducedMotion:'reduce',colorScheme:'light'
  });
  page.setDefaultTimeout(12000);
  page.on('pageerror', e => errors.push(e.message));
  await page.route('https://gc.zgo.at/**',r=>r.abort());
  // Screenshots are built from the first pass, before responsive variants exist.
  if (!mediaReady) await page.route(/\/(portfolio|mobile|demo)-(en|es)-\d+\.webp$/,r=>r.abort());
  await page.goto(root+path);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('header img, #inicio img')].map(img=>img.decode()));
  });
  return page;
}

async function capture(page,file,element=page) {
  await element.screenshot({path:'dist/'+file, animations:'disabled'});
  await copyFile('dist/'+file,'.preview/portfolio-mgc/'+file);
}

try {
  await mkdir('reports',{recursive:true});
  for (const path of endpoints) {
    const lang = path?'en':'es';
    const page = await open(1200,path);
    await capture(page,'portfolio-'+lang+'.png');
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.ok((await page.locator('#inicio a[href$=".pdf"]').getAttribute('href')).endsWith('CV-'+lang.toUpperCase()+'.pdf'));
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
    await page.locator('#try-palcole').click();
    const modal = page.locator('#palcole');
    await modal.waitFor();
    const click = selector => modal.locator(selector).click();
    await click('#favorite');
    await click('[data-panel="catalog"]');
    assert.equal(await modal.locator('#entries button').count(),3);
    await modal.locator('#entries button').nth(1).click();
    assert.match(await modal.locator('#demo-title').textContent(), /datos|Database/);
    await click('[data-panel="saved"]');
    await click('#entries button');
    assert.match(await modal.locator('#demo-title').textContent(), /Java/);
    await click('#buy');
    await capture(page,'demo-'+lang+'.png',modal.locator('#checkout'));
    await click('#reserve [data-close]');
    assert.ok(await modal.locator('#buy').isVisible());
    await click('#buy');
    await click('#edit');
    await modal.locator('#place').fill('Biblioteca');
    await modal.locator('#day').fill('2099-12-20');
    await click('#edit');
    assert.equal(await modal.locator('#where').textContent(),'Biblioteca');
    for (const option of await modal.locator('[data-method]').all()) {
      await option.click();
      assert.ok(await modal.locator('#error').isVisible());
      assert.ok(await modal.locator('#cash').isChecked());
    }
    await click('#cash');
    await click('#confirm');
    await click('#chat');
    assert.match(await modal.locator('#draft').inputValue(),/Biblioteca.*2099/);
    await click('#messages button');
    assert.match(await modal.locator('#history').textContent(),/Biblioteca/);
    await click('#conversation [data-close]');
    await click('[data-panel="inbox"]');
    await click('#entries button');
    assert.match(await modal.locator('#history').textContent(),/Biblioteca/);
    await click('#conversation [data-close]');
    await click('[data-panel="profile"]');
    await click('#entries button');
    await click('#receive');
    await click('#rate [data-close]');
    await click('#review');
    await modal.locator('input[value="5"]').check();
    await click('#rate .green');
    assert.ok(await modal.locator('#rate').isVisible());
    await modal.locator('#comment').fill('Todo perfecto');
    await click('#rate .green');
    assert.match(await modal.locator('#status').textContent(),/5 \/ 5/);
    await click('#restart');
    assert.ok(await modal.locator('#buy').isVisible());
    await page.keyboard.press('Escape');
    await page.locator('#theme').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    await page.locator('#theme').click();
    for (const gallery of await page.locator('.gallery').all()) {
      await gallery.locator('button').last().click();
      assert.equal(await gallery.locator('span').textContent(),'2 / 2');
      await gallery.locator('button').first().click();
    }
    await page.locator('#proyectos details summary').first().click();
    const node = page.locator('.architecture button').nth(1);
    await node.click();
    assert.equal(await node.getAttribute('aria-pressed'),'true');
    assert.ok(await page.locator('#message').evaluate(form=>!form.checkValidity()));
    await page.locator('[data-preview]').click();
    assert.ok(await page.locator('#viewer iframe').isVisible());
    await page.keyboard.press('Escape');
    await page.locator('[data-zoom]').first().click();
    const zoomed=page.locator('#viewer[open] img');
    await zoomed.waitFor({state:'visible'});
    await zoomed.evaluate(image=>image.decode());
    assert.ok(await zoomed.isVisible());
    await page.keyboard.press('Escape');
    await page.evaluate(()=>window.mgcTest=true);
    await page.locator('.lang').click();
    await page.waitForFunction(lang=>document.documentElement.lang!==lang,lang);
    assert.ok(await page.evaluate(()=>window.mgcTest));
    await page.locator('#try-palcole').click();
    await page.locator('#palcole').waitFor();
    await page.close();
    const mobile = await open(390,path);
    await capture(mobile,'mobile-'+lang+'.png');
    await mobile.locator('#open').click();
    await mobile.locator('nav a').first().click();
    assert.equal(await mobile.locator('#open').getAttribute('aria-expanded'),'false');
    await mobile.close();
  }

  execFileSync(process.execPath,['media.mjs','--thumbnails'],{stdio:'inherit'});
  for(const lang of ['es','en']) for(const prefix of ['mobile','portfolio','demo']) for(const w of [480,720,960]){
    const file=prefix+'-'+lang+'-'+w+'.webp';
    await copyFile('dist/'+file,'.preview/portfolio-mgc/'+file);
  }
  mediaReady=true;
  const external=new Set();
  const checked=new Set();
  for(const path of endpoints) for(const slug of ['', 'projects/palcole/', 'projects/portfolio/', 'projects/tfg/']){
    const page=await browser.newPage({viewport:{width:360,height:800}});
    page.on('pageerror', e=>errors.push(e.message));
    // The audit runs after this test. Exercise the no-report state first.
    await page.route('**/metrics.json',r=>r.abort());
    const response=await page.goto(root+path+slug);
    assert.ok(response.ok());
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,path+slug);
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
  console.log('ES/EN, mobile menu, carousel, purchase, diagrams, form, theme and project selection passed');
} finally { await browser.close(); }
