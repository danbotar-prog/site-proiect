# Arhitectură · Tekton 3D

## Stivă tehnică

| Strat | Alegere | De ce |
|---|---|---|
| Front-end | **Next.js 16** (App Router) + **TypeScript** + React 19 | Rapid, SEO bun (randare pe server), standard în industrie |
| 3D în browser | **Three.js** | Animația din hero („Cubul Tekton”, `src/lib/tektonScene.ts`), vizualizarea produselor, previzualizarea din calculator |
| Back-end / admin | **Payload CMS 3** (Etapa 2) | Rulează în aceeași aplicație Next.js; panou admin gata făcut pentru produse, categorii și media; plugin oficial de e-commerce (coș, comenzi, Stripe) |
| Bază de date | **PostgreSQL** (Neon sau Supabase) | Robustă, standard, copii de siguranță ușoare |
| Media | Stocare S3-compatibilă (**Cloudflare R2**) | Poze, clipuri, fișiere 3D, fără să încarce serverul |
| Plăți | **Stripe** (+ Netopia opțional) | RON, carduri, Apple/Google Pay |
| Emailuri | **Resend** | Emailuri tranzacționale simple |
| Stil | CSS simplu cu variabile (fără framework) | Control total asupra designului, fără dependențe în plus |

De ce Payload și nu Shopify/WooCommerce: calculatorul de preț din fișier 3D și fluxul de comenzi personalizate necesită cod propriu. Payload oferă un admin complet fără costuri lunare de platformă și fără blocare la un furnizor.

## Structura codului

```
src/
  app/
    (frontend)/              # site-ul public
      [locale]/              # /ro și /en
        layout.tsx           # <html>, fonturi, header, footer
        page.tsx             # prima pagină
      globals.css            # variabile de design + stiluri
    (payload)/               # (Etapa 2) panoul /admin și API-ul Payload
  components/                # componente reutilizabile (Header, Hero, Footer…)
  content/                   # textele site-ului: ro.ts, en.ts, types.ts
  lib/                       # utilitare (i18n, calculator de preț…)
public/                      # fișiere statice (favicon etc.)
docs/                        # documentația proiectului
```

## Rute

| Rută | Etapă | Conținut |
|---|---|---|
| `/` | 1 | Redirecționare la `/ro` |
| `/ro`, `/en` | 1 | Prima pagină |
| `/[locale]/catalog` | 2 | Toate produsele, filtre, căutare |
| `/[locale]/catalog/[categorie]` | 2 | Produsele unei categorii |
| `/[locale]/produs/[slug]` | 2 | Pagina de produs |
| `/[locale]/calculator` | 3 | Calculator de preț pentru clienți |
| `/[locale]/cont` | 4 | Contul clientului |
| `/[locale]/cos`, `/checkout` | 5 | Coș și plată |
| `/admin` | 2 | Panoul de administrare |

## Model de date (Etapa 2)

- **Categorii:** nume (RO/EN), slug, descriere, imagine, părinte (subcategorii), ordine.
- **Produse:** nume, slug, descriere (RO/EN, text formatat), categorie(i), galerie (imagini), clipuri (MP4), fișier 3D, SKU, preț, preț redus, stoc / termen de producție, variante, greutate, dimensiuni, material(e), recomandat (da/nu), status, SEO, licență și sursă model.
- **Materiale:** nume (PLA, PETG, ABS, ASA, TPU…), densitate (g/cm³), preț (lei/kg), culori disponibile, proprietăți.
- **Media:** imagini (redimensionate automat în mai multe mărimi), video, fișiere 3D.
- **Clienți** (Etapa 4), **Comenzi**, **Coșuri**, **Coduri de reducere** (Etapa 5).
- **Setări calculator** (Etapa 3, global): tarife și parametri.

## Prețul produselor (activ din 2026-12-01)

Admin → Setări → **Setări preț** (`src/globals/PricingSettings.ts`). Valorile clientului: filament 200 lei/kg, 10 lei/oră, profit 15%, TVA 21%, preț minim 25 lei.

```
preț = ceil((grame × lei/kg ÷ 1000 + ore × lei/oră + cost fix) × (1 + profit%) × (1 + TVA%)), cel puțin prețul minim
```

Se aplică produselor cu „Preț calculat automat” bifat (implicit) care au greutate și timp de imprimare. Salvarea setărilor recalculează toate produsele.

## Calculator de preț (Etapa 3)

```
greutate (g)      = volum (cm³) × densitate (g/cm³) × factor umplere
factor umplere    = pereți + (1 − pereți) × infill%        (aprox., parametru setabil)
timp (ore)        = volum / viteză volumetrică material (cm³/oră) × factor calitate

cost material     = greutate × preț material (lei/g)
cost imprimantă   = timp × tarif oră imprimantă (lei/oră)
cost energie      = timp × consum (kW) × preț kWh
cost manoperă     = post-procesare setabilă (suporturi, șlefuire, vopsire)

preț fără TVA     = max(preț minim, (material + imprimantă + energie + manoperă + taxă pornire) × (1 + marjă))
reducere cantitate (de ex. 10+ buc = −10%)
preț final        = preț fără TVA × (1 + TVA)       TVA România: 21% (de verificat la implementare)
```

Calculul se face în browser, ca să fie instant; serverul îl recalculează la plasarea comenzii, ca prețul să nu poată fi modificat de client.

## Securitate și date

- Secrete doar în variabile de mediu (`.env` local, setările hostingului în producție).
- Datele de card nu ating niciodată serverul nostru (le procesează Stripe).
- În perioada de dezvoltare: `noindex` activ (setat în `layout.tsx`, câmpul `robots`).

## Previzualizare statică (până la hosting)

Până la Etapa 7, clientul vede site-ul printr-o previzualizare publicată ca Artifact privat pe claude.ai
(linkul e în `AGENTS.md`). Ea se obține astfel:
1. build temporar cu `output: 'export'` în `next.config.ts` (apoi se revine la configurația normală);
2. din `out/ro.html` și `out/en.html` se ia conținutul paginii, fără scripturile Next.js; CSS-ul se include în pagină;
3. interactivitatea se refac în JavaScript simplu (meniu, limbă, calculator), iar scena 3D folosește același
   `src/lib/tektonScene.ts`, transpilat cu TypeScript și rulat cu three.js r128 de pe cdnjs.

## Publicare pe Railway (decis 2026-12-01)

- `railway.json`: build `npm run build`, pornire `npm run start:railway` = `payload migrate` → `bootstrap` → `next start`.
- **Migrații:** `src/migrations/` (PostgreSQL). La orice schimbare de câmpuri sau colecții se generează o migrație nouă
  cu un PostgreSQL local: `DATABASE_URL=postgres://… npx payload migrate:create nume` și se adaugă în commit.
- **Prima pornire** (`src/seed/bootstrap.ts`): dacă baza nu are categorii, încarcă categoriile, setările de preț și modelele MakerWorld.
  La pornirile următoare nu face nimic, ca să nu suprascrie modificările din admin.
- **Fișiere încărcate:** pe volumul Railway montat la `/app/uploads` (variabila `UPLOADS_DIR=/app/uploads`).
- **Variabile pe Railway:** `DATABASE_URL` (din serviciul Postgres), `PAYLOAD_SECRET` (aleatoriu), `UPLOADS_DIR`, `NODE_ENV=production`.
- Testat local cu PostgreSQL 16 în mod producție: migrare, încărcare inițială, pagini, admin, a doua pornire fără reîncărcare.
