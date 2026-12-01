# AGENTS.md · Tekton 3D

> **Citește acest fișier primul, la începutul fiecărei sesiuni.** Este memoria proiectului.
> La finalul fiecărei sesiuni, actualizează secțiunile **Stare curentă** și **Jurnal sesiuni**.

## 1. Ce construim

Magazin online profesionist pentru **Tekton 3D**, o firmă care produce și vinde piese și obiecte
imprimate 3D din plastic, în România. Site bilingv (română principal, engleză secundar).

Fluxul principal (funnel): vizitator → **Catalog piese** / **Calculator de preț** → coș → plată → cont client.

## 2. Roluri

- **Owner de proiect (Claude):** decide arhitectura, designul, textele și marketingul; propune, documentează și implementează.
- **Client (proprietarul firmei):** aprobă direcția, oferă informații de business (produse, prețuri, date firmă) și validează rezultatul.
- Deciziile care țin de bani, date legale sau conturi externe (hosting, domeniu, plăți, firmă) **se confirmă cu clientul** înainte de implementare.

## 3. Documente (citește-le în ordinea asta)

| Fișier | Conține |
|---|---|
| `AGENTS.md` | Contextul, regulile, starea curentă și jurnalul (acest fișier) |
| `docs/PLAN.md` | Planul pe etape, cu bife: ce e gata și ce urmează |
| `docs/BRAND.md` | Nume, origine, sloganuri, culori, ton, verificări de marcă |
| `docs/ARHITECTURA.md` | Stiva tehnică, structura codului, modelul de date, calculatorul de preț |
| `docs/CATALOG.md` | Categoriile și subcategoriile catalogului, regulile pentru produse |
| `docs/MAKERWORLD-LISTA.md` | Lista de completat cu cele mai populare 10 modele MakerWorld pe categorie |
| `docs/PROMPT-CLAUDE-CHROME.md` | Promptul pentru extensia Claude in Chrome care extrage datele modelelor |

## 4. Reguli de lucru

1. Nu pierde contextul: orice decizie nouă se scrie în `docs/` și în jurnalul de mai jos.
2. Textele site-ului stau în `src/content/ro.ts` și `src/content/en.ts`, nu direct în componente.
3. Culorile și spațierile vin din variabilele CSS din `src/app/(frontend)/globals.css`; nu inventa culori noi în componente.
4. Secrete (chei API, parole, date clienți) **niciodată** în repository; doar în `.env` (ignorat de git) sau în setările hostingului.
5. Nu activa plăți reale și nu indexa site-ul în Google până la aprobarea clientului (vezi `docs/PLAN.md`, Etapa 7).
6. Fără recenzii, prețuri sau produse inventate prezentate ca reale. Conținutul demonstrativ se marchează clar ca demonstrativ.
7. Modele 3D luate de pe MakerWorld, Printables etc.: se vând fizic doar cu licență comercială verificată; sursa, autorul și licența se notează la produs.
8. Lucrează pe ramuri (branch), cu commit-uri mici și mesaje clare în română.
9. Înainte de commit: `npm run build` trebuie să treacă.

## 5. Comenzi

```bash
npm install        # instalare dependențe
npm run dev        # server local: http://localhost:3000 (redirecționează la /ro)
npm run build      # build de producție (verificare obligatorie înainte de commit)
npm run start      # rulează build-ul de producție
npm run seed       # încarcă / actualizează categoriile din docs/CATALOG.md în baza de date
npm run seed:makerworld  # importă modelele din src/seed/makerworld-start.json (PUBLISH=1 le și publică)
npm run seed:makerworld-data  # completează autor, licență, descriere etc. din src/seed/makerworld-data.json
```

Prima pornire locală: copiază `.env.example` în `.env`, completează `PAYLOAD_SECRET`, rulează `npm run seed`,
pornește site-ul și creează primul cont de administrator la http://localhost:3000/admin.

## 6. Stare curentă

- **Etapa:** 2 · Back-end și catalog, în lucru (vezi `docs/PLAN.md`).
- **Online (Railway), în TESTARE, cu parolă:** https://tekton-3d-production.up.railway.app (admin: `/admin`). **Publicarea automată la push NU e activă** (contul GitHub al clientului nu e conectat în Railway): după push, owner-ul rulează `scripts/railway-deploy.sh`.
- **Funcționează:** pagina principală în română (`/ro`) și engleză (`/en`), design întunecat, „Cubul Tekton” 3D în hero (`src/lib/tektonScene.ts`), secțiuni de funnel.
- **Categorii:** cele 9 categorii finale din `docs/CATALOG.md` apar pe prima pagină.
- **Produse:** 39 de modele MakerWorld cu date complete (autor, licență, descriere RO/EN, timp, greutate). **Doar 2 se pot vinde** (Ladă pentru baterii · CC0, Triunghiul lui Penrose · CC BY) și sunt publice; celelalte 37 sunt ciorne (licență standard / exclusivă / NC). Prețuri calculate automat din Setări preț. **În modul test toate 39 sunt publice, cu poze preluate** (de înlocuit înainte de lansare).
- **Încă demonstrativ:** exemplul de calculator; produsele demonstrative din `src/content/` apar doar dacă nu există produse recomandate în baza de date.
- **Back-end:** Payload CMS la `/admin` (în română): Produse, Categorii, Poze și clipuri, Modele 3D, Echipa. Paginile `/catalog`, `/catalog/[categorie]`, `/produs/[slug]` citesc din baza de date.
- **Import:** admin → Catalog → Import din linkuri: linkuri MakerWorld/Printables/Thingiverse → produse-ciornă în categoria aleasă.
- **Urmează:** linkurile reale de la client (pagina-listă online, vezi jurnalul), punerea online pe Railway, calculatorul de preț (Etapa 3).
- **De la client:** date firmă (CUI, adresă, telefon, email), localitatea atelierului, imprimantele folosite, primele produse, poze și clipuri proprii, prețurile materialelor și tariful pe oră al imprimantelor.

## 7. Jurnal sesiuni

### 2026-12-01 · Sesiunea 1 (partea 19)
- Clientul a adunat cu Claude in Chrome linkurile pozelor (116, de pe makerworld.bblmw.com) → `src/seed/makerworld-images.json` (GIF-urile puse la final). Serverul Railway le-a descărcat la pornire: **toate cele 39 de produse au poze** (111). CDN-ul trimite unele poze ca `application/octet-stream`; tipul se recunoaște din primii octeți.
- Site-ul de test e complet: catalog cu poze, prețuri, descrieri, autorul original pe fiecare produs, banda „Site în testare”, acces cu parolă.

### 2026-12-01 · Sesiunea 1 (partea 18)
- Modul test e live: fără parolă → 401, cu parolă → site complet, 39 de produse publice, `/health` liber. Parola de test a fost dată clientului în chat (nu se notează aici).
- Publicarea automată la push nu se poate activa: Railway cere ca un membru al workspace-ului să aibă contul GitHub conectat cu acces la repository. Soluție: `scripts/railway-deploy.sh` (API Railway) după fiecare push.
- Poze de test: `src/seed/makerworld-images.ts` rulează la pornire (doar `TEST_MODE=1`) și descarcă pozele din `src/seed/makerworld-images.json`; linkurile se adună cu promptul 2 din `docs/PROMPT-CLAUDE-CHROME.md`. Testat local.

### 2026-12-01 · Sesiunea 1 (partea 17)
- **Decizie client: site-ul e în TESTARE.** Modelele MakerWorld (cu poze și date preluate) sunt doar conținut de test, ca să se vadă și să se testeze site-ul; vor fi înlocuite cu modele proprii / licențiate înainte de lansare. Site-ul nu vinde și nu e public.
- Implementat **modul test**: `TEST_MODE=1` permite publicarea modelelor preluate (cu autorul original menționat pe pagină) și afișează banda „Site în testare”; `src/seed/test-publish.ts` le publică o singură dată (marcaj `.test-published` pe volum).
- **Site protejat cu parolă** (`src/proxy.ts`, HTTP Basic): variabilele `SITE_USER` / `SITE_PASSWORD` pe Railway. `/health` rămâne liber (verificarea Railway).
- **Lansare (checklist):** scoate `TEST_MODE` și `SITE_PASSWORD` de pe Railway, rulează `npm run launch:unpublish` (trece în ciornă tot ce nu se poate vinde), înlocuiește pozele preluate, activează indexarea.

### 2026-12-01 · Sesiunea 1 (partea 16)
- Clientul și-a creat contul de administrator pe site-ul live. (Și-a scris parola în chat; i s-a cerut s-o schimbe. Parolele nu se notează nicăieri.)
- **Decizie client: domeniul `tekton3d.ro`.** Pare liber (niciun site găsit); se cumpără de client la un registrar .ro.
- Domeniile au fost adăugate deja în Railway (serviciul `tekton-3d`). Înregistrări DNS cerute:
  - `tekton3d.ro` (rădăcină): CNAME → `yiwi29b0.up.railway.app` (necesită CNAME la rădăcină → DNS la Cloudflare, gratuit)
  - `www.tekton3d.ro`: CNAME → `5pim3cdl.up.railway.app`
- Plan: registrar .ro → nameserverele Cloudflare → owner-ul pune înregistrările prin API-ul Cloudflare (token de la client, salvat ca secret de rețea).

### 2026-12-01 · Sesiunea 1 (partea 15)
- **Site-ul e online pe Railway:** https://tekton-3d-production.up.railway.app. Configurat de owner prin API-ul Railway (tokenul clientului e salvat ca secret de rețea al mediului cloud `site-proiect`, nu în repository).
- Proiect Railway `tekton-3d` (workspace „Botar Alex's Projects”), mediul `production`: serviciul `Postgres` (imagine postgres-ssl:16, volum `/var/lib/postgresql/data`) și serviciul `tekton-3d` (GitHub `danbotar-prog/site-proiect`, ramura **`tekton-3d`**, volum `/app/uploads`, variabile `DATABASE_URL=${{Postgres.DATABASE_URL}}`, `PAYLOAD_SECRET` generat de Railway, `UPLOADS_DIR`, `NODE_ENV`).
- Prima construcție a luat din greșeală ramura `main`; corectat cu `serviceConnect` pe `tekton-3d`.
- La prima pornire: migrare + 53 categorii + setări preț + 39 produse (2 publice). Verificat: toate paginile 200.
- **De făcut imediat de client:** contul de administrator la `/admin` (primul cont creat devine administrator).

### 2026-12-01 · Sesiunea 1 (partea 14)
- Clientul și-a făcut cont Railway și l-a autorizat pe GitHub. Proiectul a fost pregătit pentru Railway: migrația PostgreSQL inițială (`src/migrations/`), pornire cu migrare automată și încărcare inițială o singură dată (`src/seed/bootstrap.ts`), `railway.json`, fișiere încărcate pe volum (`UPLOADS_DIR`). Detalii în `docs/ARHITECTURA.md`. Testat cu PostgreSQL 16 local.
- Urmează: token Railway de la client → creare proiect, Postgres, volum, variabile, domeniu.

### 2026-12-01 · Sesiunea 1 (partea 13)
- **Decizie client:** tarif imprimare **10 lei/oră** (în loc de 20) și **preț minim 25 lei**. Restul neschimbat (200 lei/kg, profit 15%, TVA 21%). Valorile sunt implicite în `src/globals/PricingSettings.ts` și se scriu la `npm run seed` dacă setările nu au fost încă salvate din admin. Prețuri: 25 … 575 lei.

### 2026-12-01 · Sesiunea 1 (partea 12)
- **Prețuri (decizie client):** filament 200 lei/kg, imprimare 20 lei/oră, profit 15%, TVA 21%. Implementat ca setări în admin (Setări → Setări preț) + câmpul „Preț calculat automat” la produs; salvarea setărilor recalculează toate produsele. Testat. Toate cele 39 de produse au preț (9 … 983 lei).
- Calculatorul demonstrativ de pe prima pagină folosește aceleași tarife.
- Observații pentru client: produsele cu timp lung (sete întregi pe placă: vaze ×3, spinnere ×6) ies scumpe la 20 lei/oră; produsele foarte mici ies sub 15 lei. Propuse: preț minim și tarif orar mai mic pentru imprimările lungi.

### 2026-12-01 · Sesiunea 1 (partea 11)
- **Decizie client:** fiecare model preluat se reface ca design propriu, apoi se publică. Adăugat câmpul `redesign` la produse (*De refăcut / În lucru / Gata · design propriu*), coloană în admin; „Gata” = design propriu → se poate publica, pe site apare „Design Tekton 3D” fără atribuire. Regulile despre ce înseamnă design propriu sunt în `docs/CATALOG.md`.
- Cele 37 de modele fără licență de vânzare pornesc ca „De refăcut”. Testat: „În lucru” blochează publicarea, „Gata” o permite.

### 2026-12-01 · Sesiunea 1 (partea 10)
- Clientul a extras cu Claude in Chrome datele celor 39 de modele. **Licențele reale:** 31 Standard Digital File License, 3 MakerWorld Exclusive, 3 CC BY-NC(-SA/-ND), 1 CC BY, 1 CC0. Declarația anterioară „toate CC0” era greșită.
- Datele (fără textele originale ale autorilor; descrieri scrise de owner în RO și EN) sunt în `src/seed/makerworld-data.json`; licențele reale sunt și în `makerworld-start.json`, iar `seed:makerworld` publică doar modelele vânzabile. Testat de la zero: seed → seed:makerworld (PUBLISH=1) → seed:makerworld-data = 2 produse publice.
- Prima pagină: dacă nu există produse recomandate publicate, arată cele mai noi produse publicate.
- **Decizie de luat de client:** licențe comerciale de la autori pentru modelele dorite, sau alte modele CC0 / CC BY (filtrul de licență din MakerWorld), sau modele proprii.

### 2026-12-01 · Sesiunea 1 (partea 9)
- **Import poze** în admin (`/admin/import-poze`, link în meniu): lista produselor preluate, cu linkul spre model și o zonă în care se trag pozele (`src/components/admin/`).
- **Potrivire automată după nume**: o poză încărcată în „Poze și clipuri” al cărei nume începe cu numărul modelului (`3328998.jpg`, `3328998-2.jpg`) se atașează singură produsului (hook în `src/collections/Media.ts`). Testat.
- **Celelalte date** (autor, licență, descriere, timp, greutate, dimensiuni, aprecieri, descărcări): Claude nu le poate citi (MakerWorld blochează accesul). Le extrage clientul cu extensia Claude in Chrome, cu promptul din `docs/PROMPT-CLAUDE-CHROME.md`; JSON-ul primit se salvează în `src/seed/makerworld-data.json` și se importă cu `npm run seed:makerworld-data` (descrierile în română le scrie owner-ul în câmpul `descriptionRo`). Un model cu licență care nu permite vânzarea trece automat în ciornă. Testat.
- `makerworld-start.json` are acum și `featured: true` pentru cele 4 produse recomandate.

### 2026-12-01 · Sesiunea 1 (partea 8)
- Clientul: globul Death Star scos; „toate sunt free, am făcut filtru”. În istoricul lui apare filtrul MakerWorld `licenses=CC0`, deci modelele sunt marcate **CC0, declarat de client** (notă la fiecare produs; de confirmat înainte de lansare).
- `seed:makerworld` acceptă `PUBLISH=1`, actualizează licența la modelele existente și șterge doar modelele din `_removed` (nu mai șterge nimic altceva).
- Prima pagină: „Selecția atelierului” afișează produsele bifate „Recomandat pe prima pagină” (pagina devine dinamică).
- Cardurile fără poză arată iconița categoriei.
- Lipsesc: poze, prețuri, autorii reali ai modelelor (se completează în admin).

### 2026-12-01 · Sesiunea 1 (partea 7)
- Extensia Claude in Chrome nu a putut transmite filele către această sesiune (sesiunea rulează în cloud). Clientul a copiat adresele din marcajele Chrome și le-a lipit în chat.
- **40 de modele MakerWorld** împărțite de owner pe cele 9 categorii, cu nume în română și engleză: `src/seed/makerworld-start.json`. Import ca ciorne cu `npm run seed:makerworld` (testat: 40 create, a doua rulare nu dublează). Aceleași linkuri sunt și în lista online.
- Probleme de marcă semnalate în note: glob „Death Star” (Star Wars), joc „Don't Break the Ice” (Hasbro), „NASA”. Redenumite; globul Death Star nu se vinde fără licența mărcii.
- Lipsesc licențele: toate pornesc ca „standard MakerWorld” (nu se pot publica) până le verifică clientul.

### 2026-12-01 · Sesiunea 1 (partea 6)
- **Decizie client: hosting pe Railway, planul Hobby (~5 $/lună).** Urmează: clientul își face cont Railway și îl leagă de GitHub; owner-ul configurează PostgreSQL, migrațiile și publicarea.
- Lista MakerWorld e acum o pagină online care se salvează singură: https://claude.ai/artifact/FL136qshQw7cf4WqDyEvdp (colecția `liste`, câte un document pe categorie, cu `items: [{url, license}]`). Owner-ul o citește cu ArtifactData și importă linkurile în admin.

### 2026-11-29 · Sesiunea 1 (partea 5)
- Clientul: „în prima fază, modelele de pe MakerWorld”. Construit **Import din linkuri** (`src/collections/ModelImports.ts`, `src/lib/modelLinks.ts`): numele se deduce din adresă, licența pornește ca „standard MakerWorld” (nu se poate vinde), produsele sunt ciorne.
- Adăugat câmpul calculat `licenseStatus` la produse, vizibil ca coloană în admin.
- Creată lista de completat `docs/MAKERWORLD-LISTA.md` (9 categorii × 10 linkuri).
- Notă tehnică: în producție (`next start`) Payload nu actualizează singur schema bazei de date; pentru PostgreSQL sunt necesare migrații (trecut în PLAN, Etapa 7).

### 2026-11-29 · Sesiunea 1 (partea 4)
- Creat mediul cloud personal `site-proiect` (acces suplimentar doar la makerworld.com), la cererea clientului.
- Rezultat: paginile MakerWorld sunt protejate de Cloudflare (pagină „Just a moment…”, cod 403) și **nu se ocolește** protecția. Lista de modele populare se face manual (clientul sau owner-ul, din browser), iar importul asistat va porni de la linkuri lipite în admin.
- Prezentate clientului variantele de hosting (vezi `docs/PLAN.md`, Etapa 7). Decizie în așteptare.

### 2026-11-29 · Sesiunea 1 (partea 3)
- Etapa 2 pornită: Payload CMS 3.94 integrat (admin în română, temă întunecată), SQLite local / PostgreSQL în producție.
- Colecții: Produse (ciornă/publicat, galerie, fișier 3D, preț, materiale, sursă și licență), Categorii (53, cu subcategorii, din `docs/CATALOG.md`), Poze și clipuri, Modele 3D, Echipa.
- Pagini publice noi: catalog, categorie (cu subcategorii și căutare), produs (galerie, specificații, mențiunea autorului).
- Clientul a cerut 10 modele populare pe categorie de pe MakerWorld, cu poze, fișier 3D și link. **Decizie:** nu se copiază în masă poze și fișiere 3D ale altor autori; se lucrează pe ciorne, cu licență comercială obligatorie înainte de publicare (detalii în `docs/CATALOG.md`). Site-ul blochează publicarea fără licență.
- MakerWorld nu e accesibil din mediul de lucru al lui Claude (rețea blocată); descărcarea fișierelor 3D cere oricum cont MakerWorld.

### 2026-11-29 · Sesiunea 1 (continuare)
- Figura din hero (nodul albastru) a fost înlocuită, la cererea clientului, cu **„Cubul Tekton”**: cubul din logo, imprimat voxel cu voxel, cu umplutură internă vizibilă, colț decupat și „T”-ul luminos pe fața de sus. Codul e comun pentru site și previzualizare (`src/lib/tektonScene.ts`).
- Eliminate din textele site-ului mențiunile despre localitate/țară („România”), la cererea clientului.
- Previzualizarea se regenerează cu scriptul descris în `docs/ARHITECTURA.md` (export static + three r128).
- Următorul subiect: încărcarea produselor pe categorii și automatizarea importului de pe alte site-uri (de discutat, vezi Decizii deschise în `docs/PLAN.md`).

### 2026-11-29 · Sesiunea 1
- S-a ales numele **Tekton 3D** (din grecescul *tekton* = meșter, constructor), după variantele analizate: Stratum, Vertex, Cubix, Stereon, Archetekton, Tecton.
- Verificare preliminară de marcă: nicio firmă „Tekton 3D” găsită; există mărci TEKTON în SUA (scule) și o înregistrare internațională TEKTON (2026) cu acoperire UE neconfirmată; clientul spune că există un „Tekton Lab”. **De verificat de client în TMview, clasele 20, 40, 42** (detalii în `docs/BRAND.md`).
- Sloganuri: „De la idee la realitate” / „From idea to reality” și „Build. Shape. Create.”
- Cerințe stabilite: catalog pe categorii cu căutare, conturi client, plăți, panou de administrare (produse cu poze, clipuri, descrieri), calculator automat de preț din fișier 3D.
- Design cerut: temă închisă, negru, alb strălucitor, albastru; fluid; funnel clar spre comandă.
- Stivă aleasă: Next.js 16 + TypeScript; back-end Payload CMS 3 + PostgreSQL (Etapa 2); plăți Stripe, cu Netopia ca alternativă.
- Realizat: documentația (`AGENTS.md`, `docs/`) și prima pagină.
- Clientul a cerut un proiect complet curat: tot ce ținea de un prototip anterior a fost șters, iar istoricul Git pornește de la zero pe ramura `tekton-3d`. **Nu se unește nimic cu `main`** (acolo e proiectul vechi). Nu se refolosește nimic din proiectul vechi.
- Categorii stabilite de owner, inspirate din MakerWorld (Bambu Lab): 9 categorii principale cu subcategorii (`docs/CATALOG.md`).
- Localitatea atelierului: **nestabilită**; pe site apare doar „România”.
- Previzualizare a primei pagini publicată ca Artifact privat pe claude.ai (https://claude.ai/artifact/AePUBf8YGL7mx59r5FhQch). E o copie statică, generată din export: la schimbări în cod trebuie regenerată. Site-ul real nu are încă hosting (Etapa 7).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
