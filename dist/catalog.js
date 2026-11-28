'use strict';
const $ = id => document.getElementById(id);
const view = { category: '', favorites: false, limit: 12 };
const pageSize = 12;
let products = [], categories = [];
let favs;
try { favs = new Set(JSON.parse(localStorage.getItem('catalog3d:favorites') || '[]')); } catch { favs = new Set(); }
const fold = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('ro');
const make = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
};
function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#'+id);
  svg.setAttribute('aria-hidden','true');
  svg.append(use);
  return svg;
}
function button(text, cls, action) {
  const btn = make('button',cls,text);
  btn.type = 'button';
  btn.addEventListener('click',action);
  return btn;
}
function saveFavorite(p, btn) {
  if (favs.has(p.id)) favs.delete(p.id);
  else favs.add(p.id);
  try { localStorage.setItem('catalog3d:favorites',JSON.stringify([...favs])); } catch {}
  if (view.favorites) {
    render();
    const next = $('products').querySelector('.like') || $('saved');
    next.focus({preventScroll:true});
  } else syncHeart(btn,p);
  updateSaved();
}
function updateSaved() {
  const count = products.filter(p => favs.has(p.id)).length;
  $('saveCount').textContent = count;
  $('saveCount').hidden = count === 0;
  $('saved').setAttribute('aria-pressed',String(view.favorites));
}
function syncHeart(btn,p) {
  btn.setAttribute('aria-pressed', String(favs.has(p.id)));
  btn.setAttribute('aria-label','Favorit: '+p.name);
}
const categoryName = id => categories.find(c => c.id === id)?.name || '';
function productCard(p) {
  const card = make('article','product');
  const open = button(undefined,'opener',() => showProduct(p));
  const img = make('img','photo');
  Object.assign(img,{src:'./assets/'+p.image,alt:p.alt,loading:'lazy',width:820,height:615});
  open.append(img,make('small','',categoryName(p.category)+' / '+p.material),make('strong','',p.name));
  const heart = button(undefined,'like',() => saveFavorite(p,heart));
  syncHeart(heart,p); heart.append(icon('heart'));
  card.append(open,heart);
  return card;
}
function render() {
  const term = fold($('searchInput').value.trim()), material = $('materialSelect').value;
  let list = products.filter(p => (!view.category || p.category === view.category) && (!material || p.material === material) &&
    (!view.favorites || favs.has(p.id)) && fold([p.name,p.material,p.color,categoryName(p.category)].join(' ')).includes(term));
  if ($('sort').value === 'name') list.sort((a,b) => a.name.localeCompare(b.name,'ro'));
  $('collection-title').textContent = view.favorites ? 'Obiecte favorite' : 'Colecția de obiecte';
  $('products').replaceChildren(...list.slice(0,view.limit).map(productCard));
  $('empty').hidden = list.length > 0;
  $('empty').textContent = view.favorites && !favs.size ? 'Apasă pe inima unui produs pentru a-l păstra aici.' : 'Niciun obiect pentru această selecție. Poți schimba categoria sau filtrele.';
  $('more').hidden = list.length <= view.limit;
  $('activeFilters').textContent = term || material || $('sort').value !== 'default' ? '•' : '';
  $('summary').textContent = list.length === 1 ? '1 produs' : list.length+' produse';
  for (const btn of $('cats').children) btn.setAttribute('aria-pressed',String(btn.dataset.id === view.category));
  updateSaved();
}
function openDialog(...nodes) {
  $('dialogBody').replaceChildren(...nodes);
  if (!$('detail').open) $('detail').showModal();
}
let openRequest = 0;
async function showProduct(p) {
  const request = ++openRequest;
  const img = make('img','dialogpic'); Object.assign(img,{src:'./assets/'+p.image,alt:p.alt});
  const content = make('div','detailcopy');
  const title = make('h2','',p.name); title.id='dialogTitle';
  const desc = make('p','','Se încarcă detaliile…');
  const specs = make('dl');
  for(const [k,v] of [['Categorie',categoryName(p.category)],['Material',p.material],['Culoare',p.color]]) specs.append(make('dt','',k),make('dd','',v));
  content.append(title,desc,specs);
  if(p.status==='demo') content.append(make('p','fine','Model demonstrativ · Randare de prezentare'));
  openDialog(img,content);
  try {
    const r=await fetch('./data/produse/'+encodeURIComponent(p.id)+'.json');
    if (!r.ok) throw Error();
    const d=await r.json();
    if (request === openRequest) desc.textContent=d.description;
  } catch { if(request===openRequest) desc.textContent='Descrierea nu s-a putut încărca.'; }
}
function showMaterials() {
  const box=make('div','detailcopy'), title=make('h2','','Materialele colecției');
  title.id='dialogTitle';box.append(title);
  for (const [name,info] of [['PLA','În această selecție, PLA este propus pentru obiecte decorative și accesorii de birou.'],['PETG','În această selecție, PETG este propus pentru suporturi și recipiente decorative.']]) {
    const selectMaterial=button('Vezi obiectele din '+name,'filter',() => {
      $('materialSelect').value=name; $('searchInput').value=''; view.category=''; view.favorites=false; view.limit=pageSize; togglePanel(true); $('detail').close(); render(); $('catalog').scrollIntoView();
    });
    box.append(make('h3','',name),make('p','',info),selectMaterial);
  }
  openDialog(box);
}
function togglePanel(show) { $('filterPanel').hidden=!show; $('filters').setAttribute('aria-expanded',String(show)); }
function reset() { $('searchInput').value=''; $('materialSelect').value=''; $('sort').value='default'; view.category=''; view.limit=pageSize; render(); }
$('reset').onclick=reset;
$('filters').onclick=() => togglePanel($('filterPanel').hidden);
$('find').onclick=() => { togglePanel(true); $('catalog').scrollIntoView(); $('searchInput').focus({preventScroll:true}); };
$('saved').onclick=() => { view.favorites=!view.favorites; reset(); $('catalog').scrollIntoView(); };
document.querySelector('.nav nav a').onclick=() => { view.favorites=false; reset(); };
$('materials').onclick=showMaterials;
$('more').onclick=() => { const first=view.limit;view.limit+=pageSize;render(); $('products').children[first]?.querySelector('.opener')?.focus({preventScroll:true}); };
document.querySelector('.dismiss').onclick=() => $('detail').close();
$('detail').onclick=e => { if(e.target===$('detail')){ const r=e.target.getBoundingClientRect(); if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) e.target.close(); } };
for (const id of ['searchInput','materialSelect','sort']) $(id).addEventListener('input',() => { view.limit=pageSize;render(); });
async function loadCatalog() {
  try {
    const response=await fetch('./data/catalog.json'); if (!response.ok) throw Error();
    ({products,categories}=await response.json());
    const groups=[{id:'',name:'Toate'},...categories];
    for (const cat of groups) {
      const btn=button(cat.name,'',() => { view.category=cat.id;view.limit=pageSize;render(); });
      btn.dataset.id=cat.id; $('cats').append(btn);
    }
    for (const material of new Set(products.map(p=>p.material))) $('materialSelect').add(new Option(material,material));
    const hero=products.find(p=>p.id==='vaza-spirala');
    if(hero){ $('heroProduct').hidden=false; $('heroProduct').onclick=()=>showProduct(hero); }
    render();
  } catch { $('empty').hidden=false; $('empty').textContent='Catalogul nu s-a putut încărca. Reîncarcă pagina pentru a încerca din nou.'; }
}
loadCatalog();
