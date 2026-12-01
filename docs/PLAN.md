# Plan pe etape · Tekton 3D

Legendă: `[x]` gata · `[ ]` de făcut · **(client)** = necesită informații sau decizii de la client.

Ordinea etapelor e gândită astfel încât fiecare să se sprijine pe cea anterioară, fără refaceri.

---

## Etapa 0 · Fundație și documentație
- [x] Nume, sloganuri și identitate vizuală (`docs/BRAND.md`)
- [x] Repository curat, pe ramura `tekton-3d`, fără nimic din proiectul vechi
- [x] Structura catalogului: 9 categorii cu subcategorii (`docs/CATALOG.md`)
- [x] `AGENTS.md`, care păstrează contextul între sesiuni
- [x] Alegerea stivei tehnice (`docs/ARHITECTURA.md`)

## Etapa 1 · Prima pagină (front-end)
- [x] Proiect Next.js 16 + TypeScript
- [x] Design întunecat de studio (negru, alb strălucitor, albastru), responsive
- [x] Bilingv: `/ro` și `/en`, cu texte în `src/content/`
- [x] Hero cu obiect 3D animat (Three.js) și sloganul „De la idee la realitate”
- [x] Secțiuni de funnel: categorii, produse recomandate, cum funcționează, calculator (previzualizare), materiale, de ce Tekton, întrebări frecvente, apel final la acțiune
- [x] Meniu, subsol cu linkuri legale, animații la derulare, mișcare redusă respectată
- [ ] Logo final de la un designer (client)
- [ ] Poze și clipuri proprii cu produse și atelier (client)

## Etapa 2 · Back-end: catalog și administrare
- [x] Payload CMS 3 integrat în aceeași aplicație Next.js (panou admin la `/admin`, în limba română)
- [x] Bază de date: SQLite local (`tekton.db`), PostgreSQL în producție (prin `DATABASE_URL`)
- [ ] Stocare media în cloud (poze, clipuri MP4, fișiere 3D), cu redimensionare automată a imaginilor
- [x] Colecții: Produse, Categorii (cu subcategorii), Poze și clipuri, Modele 3D, Echipa
- [ ] Colecții: Materiale (pentru calculator), Pagini
- [x] Produs: nume și descriere RO/EN, galerie foto și clipuri, fișier 3D, SKU, preț, preț redus, termen de producție, materiale, culori, dimensiuni, ciornă / publicat, sursă și licență
- [x] Blocarea publicării pentru modele preluate fără licență comercială
- [x] Categoriile din `docs/CATALOG.md` încărcate automat (`npm run seed`)
- [x] Pagini: `/catalog`, `/catalog/[categorie]`, `/produs/[slug]`, cu filtre pe categorii, subcategorii și căutare
- [ ] Sortare (preț, noutăți) și filtre după material
- [ ] SEO pe produs (titlu, descriere personalizate)
- [ ] Prima pagină citește categoriile și produsele recomandate din admin
- [ ] Vizualizare 3D a produsului (rotire 360°)
- [ ] Import rapid de produse (CSV) **(client: lista de produse)**
- [x] Import în masă din linkuri (MakerWorld, Printables, Thingiverse): admin → Catalog → Import din linkuri; creează ciorne în categoria aleasă, fără duplicate
- [x] Coloana „Licență” în lista de produse (design propriu / OK pentru vânzare / lipsește licența comercială)
- [ ] Listă de 10 modele populare pe categorie, cu licența fiecăruia (`docs/MAKERWORLD-LISTA.md`) **(client, din browser: MakerWorld blochează accesul automat)**

## Etapa 3 · Calculator automat de preț
- [ ] Citire STL, OBJ, 3MF în browser: volum, dimensiuni, suprafață
- [ ] Estimare greutate (densitate material × volum × infill) și timp de imprimare
- [ ] Verificare că piesa încape pe platformă
- [ ] Formula de preț (vezi `docs/ARHITECTURA.md`), cu toți parametrii editabili în admin
- [ ] Versiunea admin: defalcarea costurilor + „Creează produs din acest calcul”
- [ ] Versiunea client: prețul final + „Adaugă în coș” / „Cere ofertă”
- [ ] **(client)** Prețuri materiale (lei/kg), tarif oră imprimantă, consum (kW), preț kWh, manoperă, marjă, preț minim, dimensiunile imprimantelor

## Etapa 4 · Conturi client
- [ ] Înregistrare, autentificare, resetare parolă (email); opțional Google
- [ ] Profil: date personale, adrese, date firmă (CUI) pentru persoane juridice
- [ ] Istoric comenzi cu status, facturi descărcabile, favorite, fișiere 3D încărcate
- [ ] Comandă fără cont

## Etapa 5 · Coș, plăți, livrare, facturare
- [ ] Coș persistent, coduri de reducere, calcul transport
- [ ] Plăți: Stripe (card, Apple Pay, Google Pay, în RON); alternativ Netopia; ramburs; transfer bancar **(client: firmă înregistrată + cont de plăți)**
- [ ] Livrare: Sameday (easybox), Fan Courier, Cargus, ridicare personală, cu generare AWB **(client: contracte curierat)**
- [ ] Emailuri automate (confirmare, status comandă) prin Resend sau un serviciu similar
- [ ] Facturare automată SmartBill sau Oblio, cu transmitere e-Factura (ANAF) **(client: alegere program facturare)**
- [ ] Notificare comandă nouă pe telefonul clientului

## Etapa 6 · Legal și conformitate
- [ ] Termeni și condiții, Politica de confidențialitate (GDPR), Politica de cookie-uri, Politica de retur (14 zile, cu excepția produselor personalizate)
- [ ] Banner cookie-uri cu consimțământ real
- [ ] Linkuri ANPC (SAL) și SOL (soluționarea online a litigiilor)
- [ ] Datele firmei în subsol **(client)**
- [ ] Licențe comerciale pentru modelele 3D care nu sunt proprii

## Etapa 7 · Hosting, domeniu, lansare
- [ ] **(client)** Domeniu: `tekton3d.ro` (prin ROTLD / registrar) și, opțional, `tekton3d.com`
- [ ] **(client)** Hosting. Variante (prețuri verificate noiembrie 2026, orientative):
  - A. **Vercel Pro** (20 $/lună, planul gratuit Hobby nu permite uz comercial) + **Neon** PostgreSQL (gratuit la început) + **Cloudflare R2** pentru poze (gratuit până la 10 GB): cel mai simplu, fără administrare de server
  - B. **Railway** (Hobby 5 $/lună sau Pro 20 $/lună, plătești ce consumi): site + bază de date + spațiu pentru poze într-un singur loc
  - C. **VPS Hetzner CX23** (~5,5–6 €/lună) + Coolify: cel mai ieftin, control total, necesită puțină administrare
  - Găzduirea clasică românească (cPanel) nu e potrivită pentru Next.js + Payload
- [ ] Email profesional (contact@tekton3d.ro)
- [ ] Migrații Payload pentru PostgreSQL (`payload migrate:create` / `migrate`) înainte de prima publicare
- [ ] Copii de siguranță automate pentru bază de date și media
- [ ] Monitorizare erori și disponibilitate
- [ ] Testare completă (telefon, desktop, plăți de test)
- [ ] Ieșire din modul test: scoate `TEST_MODE` și `SITE_PASSWORD` de pe Railway, rulează `npm run launch:unpublish`, înlocuiește pozele preluate de pe MakerWorld
- [ ] Indexare activă, sitemap, Google Search Console, Google Business Profile
- [ ] Lansare

## Etapa 8 · Marketing (owner: Claude)
- [ ] Profiluri sociale (Instagram, TikTok, Facebook) cu identitatea Tekton 3D
- [ ] Calendar de conținut pentru primele 30 de zile (clipuri cu imprimarea, înainte / după, piese de schimb)
- [ ] SEO pe categorii și produse, articole de blog („cum comanzi o piesă de schimb imprimată 3D”)
- [ ] Campanie Google Ads și Meta Ads de lansare, cu buget mic de test
- [ ] Ofertă de lansare (cod de reducere) și colectare de recenzii reale
- [ ] Analytics (GA4 sau Plausible) și măsurarea funnel-ului: vizită → catalog → coș → plată

## Etapa 9 · Mentenanță
- [ ] Actualizări lunare de securitate
- [ ] Revizuirea trimestrială a prețurilor din calculator
- [ ] Raport lunar: vânzări, trafic, conversii

---

## Decizii deschise (pentru client)

| # | Decizie | Recomandarea owner-ului |
|---|---|---|
| 1 | Hosting | **Decis și făcut: Railway Hobby (~5 $/lună), online la tekton-3d-production.up.railway.app** |
| 2 | Procesator plăți | Stripe (integrare simplă, RON); Netopia dacă vrei procesator românesc |
| 3 | Program facturare | SmartBill (cel mai răspândit, API bun) |
| 4 | Curieri | Sameday (easybox) + Fan Courier |
| 5 | Culoarea de accent | Albastru electric `#2F7BFF` (ales) |
| 6 | Localitatea atelierului afișată pe site | De stabilit (deocamdată apare doar „România”) |
| 7 | Ramura principală pe GitHub | Setează `tekton-3d` ca ramură implicită (Settings → Branches) sau creează un repository nou; `main` conține proiectul vechi |
