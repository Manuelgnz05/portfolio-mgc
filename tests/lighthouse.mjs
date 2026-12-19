import {readdir,readFile,writeFile,appendFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const base=process.env.MGC_SITE_URL?'/':'/portfolio-mgc/';
const root='http://127.0.0.1:8765'+base;
const pages=(await readdir('dist',{recursive:true})).filter(file=>file.endsWith('.html')).map(f=>f.replaceAll('\\','/').replace(/index\.html$/,''));
const results={};
for(const route of pages){
  const id=route===''?'es':route==='en/'?'en':route.replace('.html','').replaceAll('/','-').replace(/-$/,'');
  const prefix=process.cwd()+'/reports/lighthouse-'+id;
  execFileSync(process.argv[2],[root+(route||'?lang=es'),'--quiet','--chrome-flags=--headless --disable-gpu',
    '--output=html','--output=json','--output-path='+prefix],{stdio:'inherit',timeout:110000});
  const data=JSON.parse(await readFile(prefix+'.report.json','utf8').catch(()=>readFile(prefix+'.json','utf8')));
  const scores=['performance','accessibility','best-practices','seo'].map(key=>{
    const value=data.categories[key].score;
    if(typeof value!=='number')throw Error('Missing '+key+' for '+route);
    return Math.round(value*100);
  });
  console.log(route||'/',scores);
  results[route||'/']=scores;
}
await writeFile('reports/all-pages.json',JSON.stringify(results,null,2));
if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,[
  '## Lighthouse · MGC','|Ruta|Rendimiento|Accesibilidad|Prácticas|SEO|','|---|---:|---:|---:|---:|',
  ...Object.entries(results).map(([route,scores])=>'|'+route+'|'+scores.join('|')+'|')
].join('\n')+'\n');
for(const [route,[perf,a11y]] of Object.entries(results)){
  if(perf<85||a11y<95)throw Error('Lighthouse threshold failed on '+route+' ('+perf+', '+a11y+')');
}
