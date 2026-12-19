import {writeFile,appendFile} from 'node:fs/promises';
const root=new URL(process.env.MGC_SITE_URL || 'https://manuelgnz05.github.io/portfolio-mgc/');
async function read(url){
  const res=await fetch(url,{signal:AbortSignal.timeout(20000)});
  if(!res.ok)throw Error('HTTP '+res.status+' '+url);
  return res.text();
}
const sitemap=await read(new URL('sitemap.xml',root));
const pages=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]));
if(!pages.length)throw Error('No pages in sitemap');
const links=new Set();
for(const page of pages){
  if(page.origin!==root.origin||!page.pathname.startsWith(root.pathname))throw Error('Unexpected sitemap entry');
  const html=await read(page);
  for(const [,href] of html.matchAll(/<a\b[^>]*?\bhref="(https:\/\/[^"]+)"/gi)){
    const url=new URL(href.replaceAll('&amp;','&'));
    url.hash='';
    if(url.origin!==root.origin)links.add(url.href);
  }
}
if(!links.size)throw Error('No external links found');
async function check(url){
  for(const method of ['HEAD','GET']){
    try{
      const res=await fetch(url,{method,signal:AbortSignal.timeout(12000)});
      await res.body?.cancel();
      if(res.ok)return {url,status:res.status,result:'ok'};
      if(method==='GET')return {url,status:res.status,result:[404,410].includes(res.status)?'broken':'review'};
    }catch{if(method==='GET')return {url,status:'network',result:'review'}}
  }
}
const queue=[...links].sort(),results=[];
while(queue.length)results.push(...await Promise.all(queue.splice(0,3).map(check)));
await writeFile('links-report.json',JSON.stringify(results,null,2));
const rows=results.filter(item=>item.result!=='ok');
for(const item of rows)console.log('::warning::'+item.status+' '+item.url);
const report=['## MGC · Enlaces externos',pages.length+' páginas · '+results.length+' destinos',
  ...rows.map(item=>'- '+(item.result==='broken'?'Roto':'Sin confirmar')+' · '+item.status+' · '+item.url)].join('\n');
console.log(report);
if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,report+'\n');
if(results.some(item=>item.result==='broken'))process.exitCode=1;
