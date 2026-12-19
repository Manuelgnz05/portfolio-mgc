import {writeFile} from 'node:fs/promises';

// Never enumerate the user's repositories or render unreviewed GitHub text.
const sources = {
  palcole: ['Student-Pocket-Loop/palcole-astro','Student-Pocket-Loop/palcole-react','Student-Pocket-Loop/palcole-backend'],
  portfolio: ['Manuelgnz05/portfolio-mgc'],
  tfg: ['Manuelgnz05/documentos-TFG']
};
async function latest(repo) {
  const res = await fetch('https://api.github.com/repos/'+repo+'/commits?per_page=1',{
    redirect:'error',signal:AbortSignal.timeout(12000),
    headers:{Accept:'application/vnd.github+json','User-Agent':'portfolio-mgc'}
  });
  if(!res.ok) throw Error(repo+' HTTP '+res.status);
  const [head] = await res.json();
  if(!/^[a-f0-9]{40}$/.test(head?.sha))throw Error('Invalid revision');
  return {date:new Date(head.commit.committer.date).toISOString(),url:'https://github.com/'+repo+'/commit/'+head.sha};
}
const activity = {};
await Promise.all(Object.entries(sources).map(async ([slug,repos])=>{
  try {
    const updates=await Promise.all(repos.map(latest));
    activity[slug]=updates.sort((a,b)=>b.date.localeCompare(a.date))[0];
  } catch(error) {
    console.warn('::warning::GitHub activity unavailable for '+slug+' '+error.message);
  }
}));
await writeFile('src/data/activity.json',JSON.stringify(activity,null,2)+'\n');
