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
function setupWorkshop(screen) {
  const clips = [...document.querySelectorAll('.clip')];
  const motion = document.querySelector('#motion');
  const source = document.querySelector('#source');
  const status = document.querySelector('#video-message');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let loaded = -1;
  let ready = false;
  let visible = false;
  let enabled = !preference.matches;
  let pending = false;
  let player;

  function canPlay() { return enabled && visible && !document.hidden && !panel.open; }
  function setClip(index) {
    current = index;
    clips.forEach((clip, i) => clip.setAttribute('aria-pressed',String(i === index)));
    const {video, start} = clips[current].dataset;
    source.href = 'https://www.youtube.com/watch?v=' + video + '&t=' + start + 's';
  }
  function play() {
    if (!ready || !canPlay()) return;
    const {video, start, end} = clips[current].dataset;
    player.mute();
    if (current !== loaded) {
      loaded = current;
      player.loadVideoById({videoId:video, startSeconds:Number(start), endSeconds:Number(end)});
    } else {
      player.playVideo();
    }
    motion.textContent = 'Pauză';
  }
  function synchronize() {
    if (canPlay()) {
      if (ready) play();
      else loadPlayer();
    } else {
      if (ready) player.pauseVideo();
      motion.textContent = 'Redă prezentarea';
    }
  }
  function manualFallback() {
    enabled = false;
    motion.textContent = 'Redă prezentarea';
    status.textContent = 'Apasă pentru redare sau deschide sursa pe YouTube.';
  }
  function loadPlayer() {
    if (pending) return;
    pending = true;
    function create() {
      player = new YT.Player('studio-player', {
        host:'https://www.youtube-nocookie.com', width:'100%', height:'100%',
        videoId:clips[current].dataset.video,
        playerVars:{ playsinline:1, controls:0, rel:0, mute:1, origin:location.origin,
          start:Number(clips[current].dataset.start), end:Number(clips[current].dataset.end) },
        events:{
          onReady:() => {
            ready = true;
            player.getIframe().title = 'Prezentare video cu imprimante Bambu Lab';
            synchronize();
          },
          onStateChange:({data}) => {
            if (data === YT.PlayerState.ENDED && canPlay()) {
              setClip((current + 1) % clips.length);
              play();
            }
            if (data === YT.PlayerState.PLAYING) {
              if (!canPlay()) player.pauseVideo();
              else status.textContent = '';
            }
          },
          onAutoplayBlocked:manualFallback,
          onError:() => { loaded = -1; manualFallback(); }
        }
      });
    }
    if (window.YT?.Player) { create(); return; }
    window.onYouTubeIframeAPIReady = create;
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => { pending = false; script.remove(); manualFallback(); };
    document.head.append(script);
  }
  clips.forEach((clip,i) => clip.addEventListener('click', () => {
    setClip(i); loaded = -1; enabled = true; visible = true;
    synchronize();
  }));
  motion.addEventListener('click', () => {
    enabled = motion.textContent !== 'Pauză';
    if (enabled) visible = true;
    synchronize();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .3;
      synchronize();
    }, {threshold:[0,.3]}).observe(screen);
  }
  document.addEventListener('visibilitychange', synchronize);
  new MutationObserver(synchronize).observe(panel,{attributes:true,attributeFilter:['open']});
  preference.addEventListener('change', () => { enabled = !preference.matches; synchronize(); });
}
const studioScreen = document.querySelector('.projection');
if (studioScreen) setupWorkshop(studioScreen);
panel.addEventListener('close',()=>body.replaceChildren());
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();}});
document.querySelector('#close').addEventListener('click',()=>panel.close());
document.addEventListener('click',e=>{
  const item=e.target.closest('button,a');
  if(!item)return;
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
