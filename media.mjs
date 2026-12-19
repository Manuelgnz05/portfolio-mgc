import qr from 'qrcode-generator';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
import profile from './src/data/perfil.json' with {type:'json'};
import {readFile,writeFile} from 'node:fs/promises';

// Match the portrait crop in the original hero at each display density.
if(!process.argv.includes('--thumbnails')) {
await import('./sync.mjs');
const origin=process.env.MGC_SITE_URL?.trim() || 'https://manuelgnz05.github.io/portfolio-mgc/';
for(const lang of ['es','en'])for(const page of ['home','recruiter']){
  const path=(lang==='en'?'en/':'')+(page==='home'?(lang==='es'?'?lang=es':''):'recruiter/');
  const code=qr(0,'M');
  code.addData(new URL(path,origin).href);
  code.make();
  // Four clear modules on all sides keep the code legible in print.
  const svg=code.createSvgTag(16,64);
  await sharp(Buffer.from(svg)).png().toFile('public/qr-'+page+'-'+lang+'.png');
}
for (const width of [360,480,640,720]) {
  await sharp('public/manuel.webp').extract({left:331,top:0,width:720,height:720})
    .resize(width).webp({quality:85}).toFile('public/manuel-'+width+'.webp');
}
for (const width of [400,720]) {
  await sharp('public/palcole.webp').resize(width).webp({quality:82}).toFile('public/palcole-'+width+'.webp');
}
for (const lang of ['es','en']) {
  const name='CV-'+lang.toUpperCase()+'.pdf';
  // Publish only the reviewed file for this language. Match its Git blob ID
  // so a routine build cannot silently substitute an old or swapped CV.
  const bytes=await readFile('cv/'+name);
  const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  if (bytes.subarray(0,5).toString()!=='%PDF-' || blob!==profile.cv[lang])
    throw Error('Review '+name+' and update its Git blob ID in src/data/perfil.json');
  await writeFile('public/'+name,bytes);
  const titles={
    mgc:[profile.first,profile.last],
    palcole:['PalCole',lang==='es'?'Material escolar':'School marketplace'],
    portfolio:['Portfolio MGC','Astro + TypeScript'],
    tfg:lang==='es'?['APIs por suscripción','Diseño de servicios']:['API subscriptions','Service design']
  };
  for (const [slug,lines] of Object.entries(titles)) {
    const svg=Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <rect width="1200" height="630" fill="#222820"/>
      <path d="M66 144H750 M66 487H750" stroke="#66745f" stroke-width="2"/>
      <g fill="#c6d6a5" font-family="sans-serif" font-size="26">
        <text x="66" y="98" letter-spacing="5">MGC   /   ${lang.toUpperCase()}</text>
        <text x="66" y="556">${slug==='mgc'?profile.stack.join('   ·   '):profile.first+' '+profile.last}</text>
      </g>
      <g font-family="serif" font-size="${Math.max(...lines.map(line=>line.length))>17?57:66}">
        <text x="63" y="293" fill="#f7f7f2">${lines[0]}</text>
        <text x="63" y="385" font-style="italic" fill="#c6d6a5">${lines[1]}</text>
      </g>
    </svg>`);
      const assets={mgc:'manuel-640.webp',palcole:'palcole/market-mobile.webp',portfolio:'mgc.webp'};
    const map=Buffer.from(`<svg width="360" height="480" xmlns="http://www.w3.org/2000/svg">
      <rect width="360" height="480" rx="28" fill="#303b2e"/>
      <path d="M180 94V385M165 240H52V160M190 240H308V320" fill="none" stroke="#b3c598" stroke-width="3"/>
      <g text-anchor="middle" font-family="monospace" font-size="24" fill="#202820">
      ${['Gateway','Core','Pricing'].map((name,i)=>'<rect x="83" y="'+(54+i*150)+'" width="194" height="72" rx="14" fill="#dbe9c2"/><text x="180" y="'+(98+i*150)+'">'+name+'</text>').join('')}
      </g><circle cx="52" cy="160" r="8" fill="#fff"/><circle cx="308" cy="320" r="8" fill="#fff"/></svg>`);
    let photo=await sharp(slug==='tfg'?map:'public/'+assets[slug])
      .resize(360,480,{fit:slug==='portfolio'?'contain':'cover',background:'#f7f7f2',position:'centre'})
      .flatten({background:slug==='tfg'?'#222820':'#f7f7f2'}).png().toBuffer();
    if(slug==='portfolio')photo=await sharp(photo).resize(300,400)
      .extend({top:40,bottom:40,left:30,right:30,background:'#f7f7f2'}).png().toBuffer();
    await sharp(svg).composite([{input:photo,left:790,top:75}]).jpeg({quality:84,mozjpeg:true}).toFile('public/share-'+slug+'-'+lang+'.jpg');
  }
}

}
// Keep full-size previews separate from gallery thumbnails.
if(process.argv.includes('--thumbnails')){
  for(const lang of ['es','en']) for(const prefix of ['portfolio','mobile']){
    const name=prefix+'-'+lang;
    for(const width of [480,720,960]){
      await sharp('dist/'+name+'.png').resize({width,withoutEnlargement:true})
        .webp({quality:83}).toFile('dist/'+name+'-'+width+'.webp');
    }
  }
}
