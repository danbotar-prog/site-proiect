const site = 'https://catalog-forme-3d-apuseni.dan-botar.chatgpt.site';
const paths = {
  search:'<circle cx="10" cy="10" r="6.7"/><path d="m15 15 5 5"/>',
  user:'<circle cx="12" cy="8" r="3.6"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  bag:'<path d="M4.5 7.5h15l1 13h-17l1-13Z"/><path d="M8.5 8V6a3.5 3.5 0 0 1 7 0v2"/>',
  layers:'<path d="m2 8 10-5 10 5-10 5Z M2 12l10 5 10-5 M2 16l10 5 10-5"/>',
  box:'<path d="m3 7 9-5 9 5-9 5Z M3 7v10l9 5 9-5V7 M12 12v10 M7.5 4.5l9 5"/>',
  play:'<path fill="currentColor" stroke="none" d="m8 5 11 7-11 7z"/>',
  menu:'<path d="M3 6h18 M3 12h18 M3 18h18"/>',
  chevron:'<path d="m7 10 5 5 5-5"/>',next:'<path d="m9 6 6 6-6 6"/>',
  x:'<path d="m6 6 12 12 M18 6 6 18"/>', plus:'<path d="M12 5v14 M5 12h14"/>',
  tool:'<path d="m14 6 4 4 4-4a6 6 0 0 1-8 8l-7 7a2.1 2.1 0 0 1-3-3l7-7a6 6 0 0 1 7-8Z"/>',
  pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>'
};
const icon = (name, size=20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
const logo = `<svg class="mark" width="35" height="36" viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="m20 2 18 9-18 9-18-9Zm-18 15 4-2 14 7 14-7 4 2-18 9Zm0 7 4-2 14 7 14-7 4 2-18 9Zm0 7 4-2 14 7 14-7 4 2-18 9Z"/></svg><span>stratlab<span class="word-dot">.</span></span>`;
const esc = (v) => String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {categories, products} = catalog;
const nav = `<a href="/magazin">Magazin</a><a href="/#categorii">Categorii</a><a href="/#atelier">Din atelier</a>`;
const header = `<header><div class="topbar"><div class="wrap topinner"><span>${icon('pin',14)} Atelier de printare 3D din Apuseni</span><span>Fabricat în România <i class="flag"></i></span></div></div><div class="wrap navrow"><a href="/" class="brand" aria-label="Stratlab, acasă">${logo}</a><nav aria-label="Navigație principală">${nav}</nav><div class="tools"><button data-open="search" aria-label="Caută produse">${icon('search')}</button><a class="account-link" href="/cont" aria-label="Contul meu">${icon('user')}</a><button data-open="cart" aria-label="Deschide coșul">${icon('bag')}<span class="count" id="count">0</span></button><button class="menubtn" aria-label="Meniu" data-open="menu">${icon('menu')}</button></div></div></header>`;
const footer = `<footer><div class="wrap"><a href="/" class="brand">${logo}</a><div><a href="/magazin">Magazin</a><a href="/#atelier">Din atelier</a><a href="/cont">Contul meu</a><a href="/harta-site">Harta site-ului</a></div></div></footer>`;
const label = s => `<div class="label"><i></i>${s}</div>`;
const pic = (key,alt,extra='') => `<img src="/media/${key}.webp" alt="${esc(alt)}" ${extra}>`;
const catPath = c=>'/magazin/'+c.id;
const productPath=p=>'/produs/'+p.id;
const catCards = categories.map(c=>`<a class="catcard" href="${catPath(c)}"><div class="crop">${pic(c.image,c.name,'loading="lazy"')}</div><div class="catline"><h3>${c.name}</h3>${icon('next',17)}</div></a>`).join('');
function cards(items) {
  return `<div class="products">${items.map(p=>`<article class="prod"><a href="${productPath(p)}">${pic(p.image,p.name,'loading="lazy"')}<span class="material">${p.material}</span><h3>${p.name}</h3></a><div><strong>${p.price} lei</strong><button class="smalladd" data-add="${p.id}" aria-label="Adaugă ${p.name} în coș">${icon('plus',16)}</button></div></article>`).join('')}</div>`;
}
const films = [
  {id:'vMUpxBR5drk',start:0,end:10,time:'0:00–0:10'},
  {id:'cOQaOv190UA',start:81,end:84,time:'1:21–1:24'}
];
const workshop = `<section id="atelier" class="cinema"><div class="wrap">
  <div class="sectionhead"><div>${label('DIN ATELIER')}<h2>Imprimanta în acțiune<span>.</span></h2></div></div>
  <div class="reel"><div class="projection"><div id="studio-player"></div></div>
  <aside class="playlist"><h3>În această selecție</h3>
  ${films.map((f,i)=>`<button type="button" class="clip" data-video="${f.id}" data-start="${f.start}" data-end="${f.end}" aria-pressed="${i===0}"><span class="clip-icon">${icon('play')}</span><span><b>${i===0?'Bambu Lab P1S și P2S':'Bambu Lab P3C'}</b><small>${f.time} · YouTube</small></span></button>`).join('')}
  <button id="motion" class="motion" type="button">Redă prezentarea</button>
  <a id="source" href="https://www.youtube.com/watch?v=${films[0].id}" target="_blank" rel="noopener">Vezi sursa pe YouTube</a><p id="video-message" role="status"></p></aside></div></div></section>`;
const home = `<section class="campaign">
 <picture><source media="(max-width:680px)" srcset="/media/cobalt-mobile.webp"><img src="/media/cobalt.webp" fetchpriority="high" alt="Pahar pentru creioane, vază spiralată și tăviță modulară, pe fundal albastru cobalt"></picture>
 <div class="wrap campaign-inner"><div class="campaign-copy">${label('ATELIER DE PRINTARE 3D')}
 <h1>Design util.<br><em>Strat cu strat.</em></h1><p>Organizatoare, suporturi și accesorii pentru casă, birou și atelier. Printate în Apuseni.</p>
 <div class="heroactions"><a class="button primary-shop" href="/magazin">Explorează magazinul</a><a class="button watch" href="#atelier"><span>${icon('play',13)}</span>Vezi cum printăm</a></div>
 </div></div></section>
<section id="categorii" class="wrap section"><div class="sectionhead"><div>${label('CATALOG')}<h2>Cumpără pe categorii<span>.</span></h2></div><a class="textlink" href="/magazin">Vezi tot magazinul</a></div><div class="catgrid">${catCards}</div></section>
<section class="collection"><div class="wrap section"><div class="sectionhead"><div>${label('DIN COLECȚIE')}<h2>Selecția atelierului<span>.</span></h2></div><span class="quiet">Produse și prețuri de prezentare</span></div>${cards(products)}</div></section>${workshop}`;
function shop(category,query) {
 const normal=s=>s.toLocaleLowerCase('ro').normalize('NFD').replace(/\p{Diacritic}/gu,'');
 const items=products.filter(p=>(!category||p.category===category.id)&&(!query||normal(p.name+' '+p.material+' '+categories.find(c=>c.id===p.category).name).includes(normal(query))));
 return `<section class="wrap sub"><a class="crumb" href="/">Acasă</a> / Magazin ${category?' / '+category.short:''}${label('CATALOG STRATLAB')}<h1>${category?category.name:'Magazin'}<em>.</em></h1><p>${category?category.description:'Descoperă obiectele printate pentru casă, birou și atelier.'}</p><form class="searchbox" action="/magazin">${icon('search')}<input type="search" name="q" value="${esc(query)}" aria-label="Caută în magazin" placeholder="Caută un produs"><button>Caută</button></form><div class="filters"><a class="${!category?'active':''}" href="/magazin">Toate</a>${categories.map(c=>`<a class="${category?.id===c.id?'active':''}" href="${catPath(c)}">${c.name}</a>`).join('')}</div><small>Produse și prețuri de prezentare</small>${items.length?cards(items):'<p>Niciun produs găsit. Încearcă alt cuvânt sau alege o categorie.</p>'}</section>`;
}
function detail(p) {
 const c=categories.find(c=>c.id===p.category);
 return `<section class="wrap sub"><a class="crumb" href="/magazin">Magazin</a> / <a class="crumb" href="${catPath(c)}">${c.name}</a><div class="detail">${pic(p.image,p.name)}<div>${label(c.name)}<h1>${p.name}<em>.</em></h1><p>${p.description}</p><p>Material · <b>${p.material}</b></p><h2>${p.price} lei</h2><button class="button orange" data-add="${p.id}">Adaugă în coș</button><p class="quiet">Model ilustrativ · Preț de prezentare</p></div></div></section>`;
}
function account(request) {
 const mail=request.headers.get('oai-authenticated-user-email');
 const signed=mail && request.headers.get('oai-authenticated-user-id');
 return `<section class="wrap sub compact">${label('STRATLAB')}<h1>Contul meu<em>.</em></h1>${signed?`<p>Ești conectat cu <b>${esc(mail)}</b>.</p><a class="button light" target="_top" href="/signout-with-chatgpt?return_to=%2F">Deconectare</a>`:`<p>Intră în cont sau creează un cont prin ChatGPT.</p><a class="button orange" target="_top" href="/signin-with-chatgpt?return_to=%2Fcont">Continuă cu ChatGPT</a>`}</section>`;
}
const mapLinks=[['/','Acasă'],['/magazin','Magazin'],...categories.map(c=>[catPath(c),c.name]),...products.map(p=>[productPath(p),p.name]),['/#atelier','Din atelier'],['/cont','Contul meu']];
const overlays=`<dialog id="panel"><div class="dialog-head"><h2 id="panel-title"></h2><button type="button" aria-label="Închide" id="close">${icon('x')}</button></div><div id="panel-body"></div></dialog><div id="feedback" role="status" aria-live="polite"></div>`;
function layout(content,title,desc,path) {
 return `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f8f7f3"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="noindex, nofollow"><link rel="canonical" href="${site}${esc(path)}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${site}/media/cobalt.webp"><link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/style.css?v=cobalt3"><script defer src="/app.js?v=cobalt3"></script></head><body><a class="skip" href="#principal">Sari la conținut</a>${header}<main id="principal">${content}</main>${footer}${overlays}</body></html>`;
}
export default {
 async fetch(request) {
 const {pathname,searchParams}=new URL(request.url);
 const path=pathname.replace(/\/$/,'')||'/';
 const send=(body,type,status=200,cache='private, no-store')=>new Response(request.method==='HEAD'?null:body,{status,headers:{'Content-Type':type,'Cache-Control':cache,'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Robots-Tag':'noindex, nofollow'}});
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
 if(Object.hasOwn(assets,path)){const [type,data]=assets[path];return send(Uint8Array.from(atob(data),c=>c.charCodeAt(0)),type,200,'private, max-age=180');}
 if(path==='/api/products')return send(JSON.stringify(products),'application/json');
 if(path==='/robots.txt')return send('User-agent: *\nDisallow: /\n','text/plain');
 if(path==='/sitemap.xml')return send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/','/magazin',...categories.map(catPath),...products.map(productPath),'/harta-site'].map(p=>'<url><loc>'+site+p+'</loc></url>').join('')+'</urlset>','application/xml');
 let page,title,desc='Organizatoare, suporturi și accesorii printate 3D în Apuseni, pentru casă, birou și atelier.',status=200;
 const cat=categories.find(c=>catPath(c)===path);
 const product=products.find(p=>productPath(p)===path);
 if(path==='/'){page=home;title='Stratlab · Obiecte utile printate 3D în Apuseni';}
 else if(path==='/magazin'||cat){page=shop(cat,(searchParams.get('q')||'').slice(0,120));title=(cat?.name||'Magazin online')+' · Stratlab';if(cat)desc=cat.description;}
 else if(product){page=detail(product);title=product.name+' · Stratlab';desc=product.description;}
 else if(path==='/cont'){page=account(request);title='Contul meu · Stratlab';}
 else if(path==='/harta-site'){title='Harta site-ului · Stratlab';page='<section class="wrap sub"><h1>Harta site-ului<em>.</em></h1><ul class="sitemap">'+mapLinks.map(([url,name])=>'<li><a href="'+url+'">'+name+'</a></li>').join('')+'</ul></section>';}
 else{status=404;page='<section class="wrap sub"><h1>Pagina lipsește.</h1><a class="button orange" href="/magazin">Înapoi în magazin</a></section>';title='Pagina lipsește · Stratlab';}
 return send(layout(page,title,desc,path),'text/html; charset=utf-8',status);
 }
};
