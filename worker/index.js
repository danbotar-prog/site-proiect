const security = {
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
};

function json(value, status = 200) {
  return Response.json(value, { status, headers: { ...security, 'Cache-Control': 'no-store' } });
}

function fail(message, status = 400) {
  return json({ error: message }, status);
}

function shop(env) {
  const mode = env.SHOP_MODE;
  const shipping = Number(env.SHIPPING_BANI ?? 1900);
  const isLive = mode === 'live';
  const active = (isLive && /^sk_live_/.test(env.STRIPE_SECRET_KEY || '') ||
    mode === 'stripe-test' && /^sk_test_/.test(env.STRIPE_SECRET_KEY || '')) &&
    /^whsec_/.test(env.STRIPE_WEBHOOK_SECRET || '') &&
    Number.isSafeInteger(shipping) && shipping >= 0 && shipping <= 100000;
  return {
    mode: active ? mode : isLive ? 'closed' : 'demo',
    shipping: Number.isSafeInteger(shipping) && shipping >= 0 && shipping <= 100000 ? shipping : 1900,
    products: catalog.products.filter(p => !isLive || p.status === 'published'),
  };
}

async function readBody(request, limit) {
  const buffer = new Uint8Array(limit);
  let offset = 0;
  const reader = request.body?.getReader();
  if (!reader) return '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) return new TextDecoder().decode(buffer.subarray(0, offset));
    if (offset + value.length > limit) {
      await reader.cancel();
      throw new RangeError('payload');
    }
    buffer.set(value, offset);
    offset += value.length;
  }
}

function evaluateCart(items, shopState) {
  if (!Array.isArray(items) || !items.length || items.length > 24) return null;
  const catalogById = new Map(shopState.products.map(p => [p.id, p]));
  const seen = new Set();
  const rows = [];
  for (const item of items) {
    const p = catalogById.get(item?.id);
    const quantity = item?.quantity;
    if (!p || seen.has(p.id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) return null;
    seen.add(p.id);
    rows.push({ id: p.id, name: p.name, price: p.price, quantity });
  }
  return rows;
}

async function stripe(env, path, params, idempotencyKey) {
  const headers = { Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY };
  if (params) {
    headers['Idempotency-Key'] = idempotencyKey;
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
  }
  const response = await fetch('https://api.stripe.com/v1' + path, {
    method: params ? 'POST' : 'GET', headers, body: params,
  });
  if (!response.ok) throw new Error('stripe:' + response.status);
  return response.json();
}

async function fulfill(env, session) {
  if (session.payment_status !== 'paid' || session.currency !== 'ron' ||
      typeof session.id !== 'string' || typeof session.client_reference_id !== 'string') return;
  await env.DB.prepare(`UPDATE orders SET status = 'paid', stripe_session = ?
    WHERE id = ? AND status = 'pending' AND (stripe_session IS NULL OR stripe_session = ?)
      AND subtotal + shipping = ?`)
    .bind(session.id, session.client_reference_id, session.id, session.amount_total).run();
}

async function stripeWebhook(request, env) {
  if (!env.STRIPE_WEBHOOK_SECRET || !env.DB) return fail('Indisponibil.', 503);
  const header = request.headers.get('stripe-signature') || '';
  const parts = header.split(',');
  const timestamp = parts.find(part => part.startsWith('t='))?.slice(2);
  const signatures = parts.filter(part => part.startsWith('v1=')).map(part => part.slice(3));
  if (!timestamp || !/^\d+$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) {
    return fail('Semnătură invalidă.');
  }
  const raw = await readBody(request, 262144);
  const encode = text => new TextEncoder().encode(text);
  const key = await crypto.subtle.importKey('raw', encode(env.STRIPE_WEBHOOK_SECRET), {
    name: 'HMAC', hash: 'SHA-256',
  }, false, ['verify']);
  const bytes = encode(timestamp + '.' + raw);
  let verified = false;
  for (const sig of signatures) {
    if (/^[0-9a-f]{64}$/i.test(sig) && await crypto.subtle.verify(
      'HMAC', key, Uint8Array.from(sig.match(/../g), x => parseInt(x, 16)), bytes)) {
      verified = true;
      break;
    }
  }
  if (!verified) return fail('Semnătură invalidă.');
  const event = JSON.parse(raw);
  if (event.livemode !== (shop(env).mode === 'live')) return fail('Mod de plată invalid.');
  if (['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type)) {
    await fulfill(env, event.data.object);
  }
  return json({ received: true });
}

async function checkout(request, env, user, shopState) {
  if (!user) return fail('Conectează-te pentru a deschide comanda.', 401);
  const origin = new URL(request.url).origin;
  if (request.headers.get('origin') !== origin ||
      !/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) {
    return fail('Cerere invalidă.', 403);
  }
  if (!env.DB || shopState.mode === 'closed') return fail('Comenzile sunt momentan indisponibile.', 503);
  const { items, attempt } = JSON.parse(await readBody(request, 4096));
  if (typeof attempt !== 'string' || !/^[0-9a-f-]{36}$/i.test(attempt)) return fail('Referință invalidă.');
  const rows = evaluateCart(items, shopState);
  if (!rows) return fail('Verifică produsele și cantitățile din coș.');
  const subtotal = rows.reduce((sum, p) => sum + p.price * p.quantity, 0);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(user + '|' + attempt));
  const id = [...new Uint8Array(hash)].map(n => n.toString(16).padStart(2, '0')).join('').slice(0, 32);
  const demo = shopState.mode === 'demo';
  const serialized = JSON.stringify(rows);
  await env.DB.prepare(`INSERT INTO orders (id, user_id, status, items, subtotal, shipping)
    VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING`)
    .bind(id, user, demo ? 'demo' : 'pending', serialized, subtotal, shopState.shipping).run();
  const existing = await env.DB.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').bind(id, user).first();
  if (!existing || existing.items !== serialized || existing.shipping !== shopState.shipping ||
      (existing.status === 'demo') !== demo) return fail('Coșul s-a schimbat. Revino la coș.', 409);
  if (demo || existing.status === 'paid') return json({ id, status: existing.status });

  let session;
  if (existing.stripe_session) {
    session = await stripe(env, '/checkout/sessions/' + encodeURIComponent(existing.stripe_session));
  } else {
    const params = new URLSearchParams({
      mode: 'payment',
      client_reference_id: id,
      success_url: origin + '/?order=' + id,
      cancel_url: origin + '/?cart=1',
      'payment_method_types[0]': 'card',
      'shipping_address_collection[allowed_countries][0]': 'RO',
      'shipping_options[0][shipping_rate_data][type]': 'fixed_amount',
      'shipping_options[0][shipping_rate_data][display_name]': 'Curier în România',
      'shipping_options[0][shipping_rate_data][fixed_amount][amount]': String(shopState.shipping),
      'shipping_options[0][shipping_rate_data][fixed_amount][currency]': 'ron',
    });
    rows.forEach((row, i) => {
      params.set(`line_items[${i}][quantity]`, row.quantity);
      params.set(`line_items[${i}][price_data][currency]`, 'ron');
      params.set(`line_items[${i}][price_data][unit_amount]`, row.price);
      params.set(`line_items[${i}][price_data][product_data][name]`, row.name);
    });
    session = await stripe(env, '/checkout/sessions', params, id);
    await env.DB.prepare('UPDATE orders SET stripe_session = ? WHERE id = ? AND stripe_session IS NULL')
      .bind(session.id, id).run();
  }
  if (session.payment_status === 'paid') {
    await fulfill(env, session);
    return json({ id, status: 'paid' });
  }
  if (!session.url || new URL(session.url).origin !== 'https://checkout.stripe.com') {
    return fail('Sesiunea de plată a expirat. Deschide din nou coșul.', 409);
  }
  return json({ id, checkoutUrl: session.url });
}

async function account(env, user, request) {
  if (!user) return fail('Autentificare necesară.', 401);
  if (!env.DB) return fail('Istoricul este indisponibil momentan.', 503);
  const orderId = new URL(request.url).searchParams.get('order');
  const row = orderId && await env.DB.prepare('SELECT stripe_session, status FROM orders WHERE id = ? AND user_id = ?')
    .bind(orderId, user).first();
  if (row?.stripe_session && row.status === 'pending' && env.STRIPE_SECRET_KEY) {
    try { await fulfill(env, await stripe(env, '/checkout/sessions/' + encodeURIComponent(row.stripe_session))); }
    catch { console.warn('Sincronizarea plății va fi reluată prin webhook.'); }
  }
  const { results } = await env.DB.prepare(`SELECT id, date(created_at) AS date, status, items, subtotal, shipping
    FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 30`).bind(user).all();
  return json({
    email: request.headers.get('oai-authenticated-user-email'),
    orders: results.map(order => ({ ...order, items: JSON.parse(order.items) })),
  });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const user = request.headers.get('oai-authenticated-user-id');
    try {
      if (request.method === 'GET') {
        if (pathname === '/api/catalog') {
          const state = shop(env);
          return json({ ...state, categories: catalog.categories, signedIn: Boolean(user) });
        }
        if (pathname === '/api/account') return await account(env, user, request);
        const asset = Object.hasOwn(assets, pathname) && assets[pathname];
        if (!asset) return fail('Pagina nu există.', 404);
        const [type, content] = asset;
        const media = pathname.startsWith('/media/');
        return new Response(media ? Uint8Array.from(atob(content), c => c.charCodeAt(0)) : content, {
          headers: { ...security, 'Content-Type': type, 'Cache-Control': media ? 'public, max-age=3600' : 'no-cache' },
        });
      }
      if (request.method === 'POST' && pathname === '/api/checkout') return await checkout(request, env, user, shop(env));
      if (request.method === 'POST' && pathname === '/api/stripe-webhook') return await stripeWebhook(request, env);
      return fail('Pagina nu există.', 404);
    } catch (error) {
      if (error instanceof SyntaxError || error instanceof RangeError) return fail('Cerere invalidă.');
      console.error(error.message);
      return fail('Serviciul este momentan indisponibil. Încearcă din nou.', 503);
    }
  },
};
