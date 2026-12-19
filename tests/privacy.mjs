import {readdir,readFile,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {basename,join} from 'node:path';
import sharp from 'sharp';
import profile from '../src/data/perfil.json' with {type:'json'};

// Report the asset only. Never copy a suspected personal detail into CI logs.
function inspect(text,file){
  const personal=[
    /(?:^|\s)(?:\+34[ .-]?)?[6789]\d{2}(?:[ .-]?\d{3}){2}(?=\s|$)/,
    /\b(?:calle|avenida|plaza|paseo|urbanización)\s+[^,\n]{2,45},?\s+\d{1,4}\b/i,
    /\b\d{8}[A-Z]\b/i,
    /(?:tel:|file:\/\/\/|C:\\Users\\)/i
  ];
  if(personal.some(rule=>rule.test(text)))throw Error('Review personal data in '+file);
  for(const [address] of text.matchAll(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi)){
    if(address!==profile.email)throw Error('Review contact address in '+file);
  }
}
let images=0,pages=0,pdfs=0,extracted=0;
for(const file of await readdir('dist',{recursive:true})){
  const path=join('dist',file);
  if(/(?:^|[\\/])(?:\.env(?:\..*)?|.*\.(?:zip|sql|pem|key|bak|docx|xlsx|map))$/i.test(file))
    throw Error('Unexpected public file: '+file);
  if(/\.html$/i.test(file)){
    const html=await readFile(path,'utf8');
    inspect(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' '),file);
    if(/href=["'](?:tel:|file:)/i.test(html))throw Error('Unexpected contact link in '+file);
    pages++;
  }else if(/\.pdf$/i.test(file)){
    if(!/^CV-(ES|EN)\.pdf$/.test(basename(file)) || !(await readFile(path)).equals(await readFile(join('cv',basename(file)))))
      throw Error('Unreviewed PDF: '+file);
    const result=spawnSync('pdftotext',[path,'-'],{encoding:'utf8'});
    if(result.error?.code!=='ENOENT'){
      if(result.status!==0 || !result.stdout.trim())throw Error('Cannot read '+file);
      inspect(result.stdout,file);
      extracted++;
    }
    pdfs++;
  }else if(/\.(webp|jpe?g|png|avif)$/i.test(file)){
    const meta=await sharp(path).metadata();
    if(meta.exif || meta.xmp || meta.iptc){
      // Only sanitise the build copy, preserving the original repository asset.
      const clean=await sharp(path).rotate().toBuffer();
      await writeFile(path,clean);
    }
    images++;
  }
}
if(process.env.GITHUB_ACTIONS==='true' && extracted!==pdfs)throw Error('Missing PDF text scan');
if(pdfs!==2 || pages===0)throw Error('Incomplete publication');
console.log('Privacy checks:',pages,'pages,',images,'images,',pdfs,'approved PDFs,',extracted,'PDF text scans');
