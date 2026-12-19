// Network first. No form data, CV files or page history are stored.
const scope=new URL(self.registration.scope);
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||req.mode!=='navigate'||!req.url.startsWith(scope.href))return;
  event.respondWith(fetch(req).catch(()=>{
    const en=new URL(req.url).pathname.slice(scope.pathname.length).startsWith('en/');
    const home=scope.pathname+(en?'en/':'');
    return new Response(`<!doctype html><html lang="${en?'en':'es'}">
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>MGC · ${en?'Offline':'Sin conexión'}</title>
    <style>
      body{margin:0;display:grid;place-items:center;min-height:100svh;background:#f7f7f2;color:#232720;font:1rem/1.6 Arial,sans-serif}
      main{max-width:38rem;padding:2rem}b{color:#596c3c;font:italic 2.4rem Georgia}
      h1{font:clamp(2.6rem,7vw,5rem)/1 Georgia;letter-spacing:-.05em;margin:2rem 0 1rem}
      a{display:inline-block;color:inherit;padding:.75rem 1rem;margin-top:1rem}
      a:first-of-type{background:#c6d6a5;color:#222820;border-radius:2rem;text-decoration:none}
      @media(prefers-color-scheme:dark){body{background:#171b16;color:#f3f4ea}b{color:#c6d6a5}}
    </style>
    <main><b>MGC</b><h1>${en?'You’re offline':'Sin conexión'}</h1>
    <p>${en?'Check your connection and try opening this page again.':'Comprueba tu conexión e intenta abrir esta página de nuevo.'}</p>
    <a href="">${en?'Try again':'Reintentar'} ↻</a><a href="${home}">${en?'Home':'Inicio'}</a></main></html>`,
    {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
  }));
});
