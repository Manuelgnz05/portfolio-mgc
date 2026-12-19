// @ts-check
import {defineConfig} from 'astro/config';
import {readFile,writeFile} from 'node:fs/promises';

const defaultSite='https://manuelgnz05.github.io/portfolio-mgc/';
const custom=process.env.MGC_SITE_URL?.trim();
const url=new URL(custom || defaultSite);
if(custom && (url.protocol!=='https:' || url.pathname!=='/' || url.search || url.hash || url.username || url.password || url.port)){
  throw Error('MGC_SITE_URL must be an HTTPS origin without a path');
}
export default defineConfig({
  build: {inlineStylesheets:'always'},
  site:url.origin,
  base:custom?'/':'/portfolio-mgc',
  integrations:[{
    name:'mgc-public-urls',
    hooks:{
      'astro:build:done':async({dir})=>{
        if(!custom)return;
        for(const file of ['sitemap.xml','robots.txt']){
          const target=new URL(file,dir);
          const content=await readFile(target,'utf8');
          await writeFile(target,content.replaceAll(defaultSite,url.href));
        }
      }
    }
  }]
});
