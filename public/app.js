const panel = document.querySelector('#panel');
const body = document.querySelector('#panel-body');
const title = document.querySelector('#panel-title');
const key = 'stratlab-cart-v1';
let cart = {};
let products;
let timeout;
const validItem = ([id, qty]) => /^[a-z0-9-]+$/.test(id) && Number.isInteger(qty) && qty > 0 && qty <= 99;
try { cart = Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(key)) || {}).filter(validItem)); } catch {}
function count() { document.getElementById('count').textContent = Object.values(cart).reduce((a,b) => a+b,0); }
function store() { try { localStorage.setItem(key, JSON.stringify(cart)); } catch {} count(); }
count();
function message(s) {
  const el = document.querySelector('#feedback');
  el.textContent = s;
  clearTimeout(timeout);
  timeout = setTimeout(() => { el.textContent = ''; }, 2100);
}
function openPanel(label, content, media = false) {
  title.textContent = label;
  body.replaceChildren();
  if (typeof content === 'string') body.innerHTML = content;
  else body.append(content);
  panel.classList.toggle('media', media);
  if (!panel.open) panel.showModal();
}
function cartMarkup(items) {
  const lines = items.filter(p => cart[p.id]);
  if (!lines.length) return '<p>Coșul tău este gol.</p><p class="dialognote"><a class="textlink" href="/magazin">Explorează magazinul</a></p>';
  const total = lines.reduce((sum,p) => sum + p.price * cart[p.id], 0);
  return lines.map(p => `<div class="cartrow"><img src="/media/${p.image}.webp" alt=""><div><strong>${p.name}</strong><small>${p.price} lei / buc.</small></div><div class="qty"><button aria-label="Scade cantitatea pentru ${p.name}" data-minus="${p.id}">−</button><span>${cart[p.id]}</span><button aria-label="Crește cantitatea pentru ${p.name}" data-plus="${p.id}">+</button></div></div>`).join('')+
    `<div class="carttotal"><b>Total produse</b><b>${total} lei</b></div><p class="dialognote">Coș demonstrativ. Comenzile și plățile vor fi disponibile la lansare.</p>`;
}
async function showCart() {
  openPanel('Coșul meu','<p>Se încarcă produsele…</p>');
  try {
    if (!products) {
      const res = await fetch('/api/products');
      if (!res.ok) throw Error('catalog');
      products = await res.json();
    }
    if (panel.open && title.textContent === 'Coșul meu') body.innerHTML = cartMarkup(products);
  } catch { if (panel.open && title.textContent === 'Coșul meu') body.innerHTML='<p>Catalogul nu s-a încărcat.</p><button class="button light" data-open="cart">Reîncearcă</button>'; }
}
function film(link) {
  const direct = link.dataset.film === 'vaza';
  const video = document.createElement(direct ? 'video' : 'iframe');
  if (direct) { video.controls=true; video.autoplay=true; video.playsInline=true; video.poster='/media/film0.webp'; video.src=link.href; }
  else { video.title='Bambu Lab P1S Combo'; video.allow='autoplay; encrypted-media; picture-in-picture'; video.allowFullscreen=true; video.src='https://www.youtube-nocookie.com/embed/1Thb5LgGxUM?autoplay=1'; }
  openPanel(direct?'Imprimarea unei vaze':'Bambu Lab P1S Combo',video,true);
  const external=document.createElement('a'); external.className='filmlink'; external.target='_blank';external.rel='noopener noreferrer';external.href=link.href;external.textContent=direct?'Deschide filmarea originală':'Vezi pe YouTube';body.append(external);
}
panel.addEventListener('close',()=>body.replaceChildren());
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();}});
document.querySelector('#close').addEventListener('click',()=>panel.close());
document.addEventListener('click',e=>{
  const item=e.target.closest('button,a');
  if(!item)return;
  if(item.dataset.film){e.preventDefault();film(item);return;}
  if(item.dataset.add){const id=item.dataset.add;cart[id]=Math.min(99,(cart[id]||0)+1);store();message('Produs adăugat în coș');return;}
  if(item.dataset.plus||item.dataset.minus){
    const id=item.dataset.plus||item.dataset.minus;
    cart[id]=Math.min(99,(cart[id]||0)+(item.dataset.plus?1:-1));
    if(cart[id]<=0)delete cart[id];
    store();body.innerHTML=cartMarkup(products);body.querySelector('[data-'+(item.dataset.plus?'plus':'minus')+'="'+id+'"]')?.focus();return;
  }
  switch(item.dataset.open){
    case 'cart': showCart();break;
    case 'search': openPanel('Caută un produs','<form class="searchbox" action="/magazin"><input name="q" type="search" aria-label="Denumirea produsului" placeholder="De exemplu: suport"><button>Caută</button></form>');body.querySelector('input').focus();break;
    case 'menu': openPanel('Meniu','<nav class="dialoglinks"><a href="/magazin">Magazin</a><a href="/#categorii">Categorii</a><a href="/#atelier">Din atelier</a><a href="/cont">Contul meu</a></nav>');break;
  }
  if(item.closest('.dialoglinks')) panel.close();
});
