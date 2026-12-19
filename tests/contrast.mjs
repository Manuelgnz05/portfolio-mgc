import {chromium} from 'playwright';
import {createRequire} from 'node:module';
import {readdir,writeFile,mkdir} from 'node:fs/promises';
const require=createRequire(import.meta.url);
const axe=require.resolve('axe-core/axe.min.js');
const root='http://127.0.0.1:8765'+(process.env.MGC_SITE_URL?'/':'/portfolio-mgc/');
const pages=(await readdir('dist',{recursive:true})).filter(file=>file.endsWith('.html')).map(f=>f.replaceAll('\\','/').replace(/index\.html$/,''));
const browser=await chromium.launch({channel:'chrome'});
const results=[],links=new Set();
await mkdir('reports',{recursive:true});
try{
  for(const path of pages){
    const page=await browser.newPage({locale:'es-ES',reducedMotion:'reduce'});
    await page.route('https://gc.zgo.at/**',route=>route.abort());
    await page.goto(root+path);
    await page.addScriptTag({path:axe});
    for(const href of await page.locator('a[href^="https://"]').evaluateAll(nodes=>nodes.map(a=>a.href)))links.add(href);
    for(const theme of ['light','dark']){
      await page.evaluate(t=>{document.documentElement.dataset.theme=t},theme);
      for(const width of [390,1280]){
        await page.setViewportSize({width,height:840});
        const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
        if(overflow)results.push({path,theme,width,id:'overflow'});
      }
      const violations=await page.evaluate(async()=>{
        const report=await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},resultTypes:['violations']});
        return report.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>[n.target,n.failureSummary])}));
      });
      for(const item of violations)results.push({path,theme,...item});
      if(theme==='dark'){
        await page.evaluate(()=>Promise.all([...document.images].filter(el=>el.src).map(el=>{el.loading='eager';return el.decode().catch(()=>{throw Error('Image failed: '+el.currentSrc.slice(0,160))})})));
        await page.screenshot({path:'reports/dark-'+(path.replaceAll('/','-')||'home')+'.png',fullPage:true});
      }
    }
    await page.close();
  }
}finally{await browser.close()}
await writeFile('reports/external.json',JSON.stringify([...links].sort(),null,2));
await writeFile('reports/contrast.json',JSON.stringify({pages,results},null,2));
console.log('Accessibility and layout:',pages.length,'pages, light and dark');
if(results.length){
  console.log(JSON.stringify(results.slice(0,5)));
  throw Error(results.length+' accessibility or layout failures');
}
