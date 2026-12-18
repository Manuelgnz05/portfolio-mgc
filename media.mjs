import sharp from 'sharp';
import {writeFile} from 'node:fs/promises';

// Match the portrait crop in the original hero at each display density.
if(!process.argv.includes('--thumbnails')) {
for (const width of [360,480,640,720]) {
  await sharp('public/manuel.webp').extract({left:331,top:0,width:720,height:720})
    .resize(width).webp({quality:85}).toFile('public/manuel-'+width+'.webp');
}
for (const width of [400,720]) {
  await sharp('public/palcole.webp').resize(width).webp({quality:82}).toFile('public/palcole-'+width+'.webp');
}
for (const lang of ['es','en']) {
  const name='CV-'+lang.toUpperCase()+'.pdf';
  const response=await fetch('https://raw.githubusercontent.com/Manuelgnz05/Manuelgnz05/main/'+name,{signal:AbortSignal.timeout(20000)});
  const bytes=Buffer.from(await response.arrayBuffer());
  if (!response.ok || bytes.subarray(0,5).toString()!=='%PDF-') throw Error('Invalid public CV: '+name);
  await writeFile('public/'+name,bytes);
  const titles={
    mgc:['Manuel González','Caballero'],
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
        <text x="66" y="556">${slug==='mgc'?'Java   ·   Spring Boot   ·   Angular':'Manuel González Caballero'}</text>
      </g>
      <g font-family="serif" font-size="68">
        <text x="63" y="293" fill="#f7f7f2">${lines[0]}</text>
        <text x="63" y="385" font-style="italic" fill="#c6d6a5">${lines[1]}</text>
      </g>
    </svg>`);
    const photo=await sharp('public/manuel-640.webp').resize(360,480).png().toBuffer();
    await sharp(svg).composite([{input:photo,left:790,top:75}]).jpeg({quality:87}).toFile('public/share-'+slug+'-'+lang+'.jpg');
  }
}

}
// Keep full-size previews separate from gallery thumbnails.
if(process.argv.includes('--thumbnails')){
  for(const lang of ['es','en']) for(const prefix of ['portfolio','mobile','demo']){
    const name=prefix+'-'+lang;
    for(const width of [480,720,960]){
      await sharp('dist/'+name+'.png').resize({width,withoutEnlargement:true})
        .webp({quality:83}).toFile('dist/'+name+'-'+width+'.webp');
    }
  }
}
