import profile from './perfil.json';

export const {first,last,email,role,city,stack,languages,year,school} = profile;
export const name = first+' '+last;
export const studies = profile.studies.map(study => ({
  es: {...study.es,center:study.es.center && study.es.center+' · '+school},
  en: {...study.en,center:study.en.center && study.en.center+' · '+school}
}));
export const jobs = profile.jobs.map(job => ({
  ...job,
  description: {
    es:job.summary.es+' '+job.description.es,
    en:job.summary.en+' '+job.description.en
  },
  title: job.placement ? {
    es: job.company+' · '+job.placement.es,
    en: job.company+' · '+job.placement.en
  } : job.title
}));
const internship = jobs.find(job => job.id==='internship');
export const label = {es:role.es+' · '+city.es,en:role.en+' · '+city.en};
export const intro = {
  es: `Desarrollo APIs REST con Java y Spring Boot. En PalCole implementé el flujo de compra. Curso ${year.es} y completé un mes de prácticas en ${internship.company}.`,
  en: `I build REST APIs with Java and Spring Boot. I implemented PalCole’s checkout flow. I’m a second-year web development student and completed a one-month internship at ${internship.company}.`
};
export const languageSummary = Object.fromEntries(['es','en'].map(lang =>
  [lang,languages.map(row=>row[lang].language+' · '+row[lang].level).join(' / ')]
));
