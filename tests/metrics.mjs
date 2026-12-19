import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
const scores = {};
for(const lang of ['es','en']){
  const file=readdirSync('reports').find(name=>['lighthouse-'+lang+'.report.json','lighthouse-'+lang+'.json'].includes(name));
  const report=JSON.parse(readFileSync('reports/'+file,'utf8'));
  scores[lang]=['performance','accessibility','best-practices','seo'].map(key=>{
    const value=report.categories[key].score;
    if(typeof value!=='number') throw Error('Missing score for '+key);
    return Math.round(value*100);
  });
}
console.log('Lighthouse',scores);
writeFileSync('dist/metrics.json',JSON.stringify(scores));
