const $ = id => document.getElementById(id);
const panel = $('panel');
const formatter = new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON' });
const money = amount => formatter.format(amount / 100);
const fold = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('ro');
const signIn = '/signin-with-chatgpt?return_to=' + encodeURIComponent('/?cart=1');
let store;
let products = new Map();
let category = '';
let limit = 12;
let revision = '';
let cart = new Map();
try {
  const saved = JSON.parse(localStorage.getItem('magazin3d-cart') || '[]');
  revision = localStorage.getItem('magazin3d-attempt') || '';
  for (const [key, qty] of saved) {
    if (typeof key === 'string' && Number.isInteger(qty) && qty > 0 && qty <= 20 && cart.size < 24) cart.set(key, qty);
  }
} catch {}

function el(tag, text, css) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (css) node.className = css;
  return node;
}
function button(text, css, fn) {
  const node = el('button', text, css);
  node.type = 'button';
  node.addEventListener('click', fn);
  return node;
}
function link(text, css, href) {
  const node = el('a', text, css);
  node.href = href;
  return node;
}
function show(title, ...nodes) {
  $('panelTitle').textContent = title;
  $('panelBody').replaceChildren(...nodes);
  if (!panel.open) panel.showModal();
}
function image(p, productCard) {
  const img = el('img', undefined, productCard ? '' : 'detail-image');
  img.src = '/media/' + encodeURIComponent(p.image);
  img.alt = p.alt;
  if (productCard) {
    img.loading = 'lazy';
    img.width = 820;
    img.height = 615;
  }
  return img;
}
function updateCount() {
  $('cartCount').textContent = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
}
function persist() {
  try {
    localStorage.setItem('magazin3d-cart', JSON.stringify([...cart.entries()]));
    localStorage.setItem('magazin3d-attempt', revision);
  } catch {}
  updateCount();
}
function changeCart(id, change) {
  if (!products.has(id)) return false;
  const quantity = (cart.get(id) || 0) + change;
  if (quantity > 20 || !cart.has(id) && cart.size >= 24) return false;
  if (quantity <= 0) cart.delete(id);
  else cart.set(id, quantity);
  revision = '';
  persist();
  return true;
}
function addProduct(p, trigger) {
  const added = changeCart(p.id, 1);
  trigger.textContent = added ? 'Adăugat' : 'Limită atinsă';
  trigger.setAttribute('aria-label', trigger.textContent + ' · ' + p.name);
  clearTimeout(trigger.feedbackTimer);
  trigger.feedbackTimer = setTimeout(() => {
    trigger.textContent = 'Adaugă';
    trigger.setAttribute('aria-label', 'Adaugă în coș · ' + p.name);
  }, 1250);
}
function details(p) {
  const add = button('Adaugă în coș', 'action', () => { if (changeCart(p.id, 1)) showCart(); else add.textContent = 'Limită atinsă'; });
  show(p.name, image(p, false), el('p', p.description, 'detail-desc'),
    el('p', p.material + ' · ' + p.color, 'notice'), el('p', money(p.price), 'price'), add);
}
function productCard(p) {
  const card = el('article', undefined, 'product');
  const photo = button(undefined, 'shot', () => details(p));
  photo.setAttribute('aria-label', 'Vezi produsul · ' + p.name);
  photo.append(image(p, true));
  const info = el('div', undefined, 'product-info');
  const name = el('h3');
  name.append(button(p.name, '', () => details(p)));
  const purchase = el('div', undefined, 'buy');
  const buy = button('Adaugă', 'add', () => addProduct(p, buy));
  buy.setAttribute('aria-label', 'Adaugă în coș · ' + p.name);
  purchase.append(el('span', money(p.price), 'price'), buy);
  info.append(name, el('p', p.material + ' · ' + p.color), purchase);
  card.append(photo, info);
  return card;
}
function render() {
  if (!store) return;
  const query = fold($('query').value.trim());
  const sort = $('sort').value;
  const matches = store.products.filter(p => (!category || p.category === category)
    && fold([p.name, p.material, p.color].join(' ')).includes(query));
  if (sort) matches.sort((a, b) => sort === 'price-asc' ? a.price - b.price : b.price - a.price);
  $('products').replaceChildren(...matches.slice(0, limit).map(productCard));
  $('results').textContent = !matches.length ? 'Niciun produs găsit.' : matches.length === 1 ? '1 produs' : matches.length + ' produse';
  $('more').hidden = matches.length <= limit;
  for (const btn of $('categorii').children) btn.setAttribute('aria-pressed', String(btn.dataset.category === category));
}
function cartRows() {
  return [...cart].flatMap(([id, quantity]) => products.has(id) ? [{ ...products.get(id), quantity }] : []);
}
function changeQuantity(p, delta, label) {
  if (!changeCart(p.id, delta)) return;
  showCart();
  const replacement = [...$('panelBody').querySelectorAll('button')].find(e => e.getAttribute('aria-label') === label);
  const fallback = $('panelBody').querySelector('button, a') || panel.querySelector('.close');
  (replacement || fallback).focus({ preventScroll: true });
}
function showCart() {
  if (!store) return show('Coș', el('p', 'Catalogul se încarcă.'));
  const rows = cartRows();
  if (!rows.length) {
    const catalogLink = link('Vezi catalogul', 'action', '#catalog');
    catalogLink.onclick = () => panel.close();
    return show('Coșul tău', el('p', 'Coșul este gol.'), catalogLink);
  }
  const list = el('div');
  let subtotal = 0;
  for (const p of rows) {
    const row = el('div', undefined, 'row');
    const label = el('div');
    label.append(el('strong', p.name), el('div', money(p.price * p.quantity), 'meta'));
    const controls = el('div', undefined, 'qty');
    const down = 'Scade cantitatea · ' + p.name;
    const up = 'Mărește cantitatea · ' + p.name;
    const remove = button('−', 'outline', () => changeQuantity(p, -1, down));
    const add = button('+', 'outline', () => changeQuantity(p, 1, up));
    remove.setAttribute('aria-label', down);
    add.setAttribute('aria-label', up);
    add.disabled = p.quantity >= 20;
    controls.append(remove, el('span', String(p.quantity)), add);
    row.append(label, controls);
    list.append(row);
    subtotal += p.price * p.quantity;
  }
  const summary = el('div', undefined, 'summary');
  summary.append(el('span', 'Produse · ' + money(subtotal)), el('span', 'Livrare în România · ' + money(store.shipping)), el('strong', 'Total · ' + money(subtotal + store.shipping), 'price'));
  const demo = store.mode === 'demo';
  const notice = el('p', demo ? 'Comandă de probă. Prețurile sunt orientative.' : store.mode === 'stripe-test' ? 'Sesiune Stripe de test.' : 'Plata se finalizează pe pagina securizată a procesatorului.', 'notice');
  const feedback = el('p', '', 'status');
  feedback.setAttribute('role', 'status');
  const submit = store.signedIn
    ? button(demo ? 'Plasează comanda de probă' : 'Mergi la plată', 'action', () => checkout(rows, submit, feedback))
    : link('Intră în cont pentru a continua', 'action', signIn);
  if (store.mode === 'closed') {
    notice.textContent = 'Comenzile sunt momentan indisponibile.';
    submit.hidden = true;
  }
  show('Coșul tău', list, summary, notice, submit, feedback);
}
async function checkout(rows, submit, feedback) {
  submit.disabled = true;
  $('panelBody').querySelectorAll('.qty button').forEach(btn => { btn.disabled = true; });
  feedback.textContent = 'Se deschide comanda…';
  revision ||= crypto.randomUUID();
  persist();
  try {
    const result = await fetch('/api/checkout', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ attempt: revision, items: rows.map(({ id, quantity }) => ({ id, quantity })) }),
    });
    const response = await result.json();
    if (!result.ok) {
      if (result.status === 409) { revision = ''; persist(); }
      throw new Error(response.error);
    }
    if (response.checkoutUrl) return location.assign(response.checkoutUrl);
    cart.clear();
    revision = '';
    persist();
    show(response.status === 'demo' ? 'Comandă de probă înregistrată' : 'Plată confirmată',
      el('p', 'Referință · ' + response.id.slice(0, 10).toUpperCase()),
      button('Vezi comenzile mele', 'action', () => showAccount(response.id)));
  } catch (error) {
    feedback.textContent = error.message;
    if (feedback.isConnected) {
      submit.disabled = false;
      $('panelBody').querySelectorAll('.qty button').forEach(btn => { btn.disabled = false; });
    }
  }
}
async function showAccount(orderId) {
  show('Contul meu', el('p', 'Se încarcă istoricul comenzilor…'));
  const current = $('panelBody').firstChild;
  try {
    const r = await fetch('/api/account' + (orderId ? '?order=' + encodeURIComponent(orderId) : ''));
    if (current !== $('panelBody').firstChild || !panel.open) return;
    if (r.status === 401) {
      show('Contul meu', el('p', 'Intră în cont pentru a vedea comenzile tale.'), link('Conectează-te cu ChatGPT', 'action', '/signin-with-chatgpt?return_to=%2F%3Faccount%3D1'));
      return;
    }
    if (!r.ok) throw new Error();
    const { orders, email } = await r.json();
    if (orderId && orders.some(o => o.id === orderId && o.status === 'paid')) { cart.clear(); revision = ''; persist(); }
    const history = el('div');
    if (!orders.length) history.append(el('p', 'Nu ai comenzi înregistrate.'));
    for (const order of orders) {
      const row = el('article', undefined, 'account-order');
      const status = { demo: 'Comandă de probă', pending: 'În așteptarea plății', paid: 'Plătită' }[order.status];
      row.append(el('strong', '#' + order.id.slice(0,10).toUpperCase() + ' · ' + status),
        el('p', order.items.map(item => item.quantity + ' × ' + item.name).join(', ')),
        el('p', order.date + ' · ' + money(order.subtotal + order.shipping), 'notice'));
      history.append(row);
    }
    if (current === $('panelBody').firstChild && panel.open) show('Contul meu', el('p', email || 'Conectat', 'notice'), history);
  } catch {
    if (current === $('panelBody').firstChild && panel.open) show('Contul meu', el('p', 'Istoricul este indisponibil momentan.'));
  }
}
async function load() {
  try {
    const response = await fetch('/api/catalog');
    if (!response.ok) throw new Error();
    store = await response.json();
    products = new Map(store.products.map(p => [p.id, p]));
    for (const id of cart.keys()) if (!products.has(id)) cart.delete(id);
    persist();
    for (const cat of [{ id: '', name: 'Toate' }, ...store.categories]) {
      const btn = button(cat.name, '', () => { category = cat.id; limit = 12; render(); });
      btn.dataset.category = cat.id;
      $('categorii').append(btn);
    }
    $('modeLabel').textContent = store.mode === 'demo' || store.mode === 'stripe-test' ? 'Magazin de probă · Prețuri orientative' : '';
    render();
    const params = new URLSearchParams(location.search);
    if (params.has('order') || params.has('account')) showAccount(params.get('order'));
    else if (params.has('cart')) showCart();
    if (params.has('order') || params.has('account') || params.has('cart')) history.replaceState(null, '', location.pathname);
  } catch {
    $('results').textContent = 'Catalogul nu s-a putut încărca. Reîncearcă după reîncărcarea paginii.';
  }
}
$('account').onclick = () => showAccount();
$('basket').onclick = showCart;
$('query').oninput = $('sort').onchange = () => { limit = 12; render(); };
$('more').onclick = () => { limit += 12; render(); };
panel.querySelector('.close').onclick = () => panel.close();
updateCount();
load();
