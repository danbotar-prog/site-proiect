# Magazin 3D

Magazin de obiecte fizice imprimate pe Bambu Lab P1S. Prima versiune comercială de probă include catalogul, coșul, autentificarea și istoricul comenzilor. Consultă AGENTS.md, PROIECT.md și istoricul Git înainte de următoarea modificare.

## Catalog

Editează `catalog/produse.json`. Fiecărui produs îi atribui un ID stabil, categorie, material, culoare, descriere, imagine WebP din `store/assets/` și preț în bani. Exemplu: 7900 înseamnă 79 lei. Stările `draft` și `archived` exclud produsul din catalog. `demo` este pentru exemple. `published` permite afișarea în modul comercial după ce verifici modelul, licența și prețul. Păstrează modelele de fabricație și dovezile drepturilor în proiectul Google Drive.

## Verificare și publicare

1. Rulează `python3 scripts/build-store.py`.
2. Verifică sintaxa cu `node --check store/magazin.js` și `node --input-type=module --check < dist/server/index.js`.
3. Publică workerul cu manifestul `.openai/hosting.json` și migrațiile `drizzle/` în același proiect Sites. Păstrează ID-ul site-ului. Migrațiile aplicate rămân în istoric. Adaugă migrații pentru schimbări de schemă.
4. În previzualizarea privată, testează o categorie, căutarea, prețul, coșul, cantitatea și o comandă de probă. Verifică aceeași comandă în cont și confirmă că reîncercarea nu o dublează.

Revino la o versiune funcțională a aplicației din istoricul de publicare sau prin revert Git și republicare. Verifică întâi compatibilitatea cu schema bazei de date deja aplicată.

## Configurarea plății

Implicit magazinul salvează comenzi de probă fără fonduri sau adrese reale. Contul folosește autentificarea ChatGPT oferită de Sites. Comenzile sunt vizibile doar în contul care le-a plasat. Coșul este stocat pe dispozitiv.

Workerul include crearea Stripe Checkout și actualizarea plății prin webhook semnat. Pentru testarea Stripe, setează în configurația privată a găzduirii `SHOP_MODE=stripe-test`, `STRIPE_SECRET_KEY` și `STRIPE_WEBHOOK_SECRET`. Configurează `/api/stripe-webhook` cu evenimentele `checkout.session.completed` și `checkout.session.async_payment_succeeded`. Stripe trebuie să poată accesa endpointul fără login. Previzualizarea privată este pentru comenzi de probă în aplicație. O integrare Stripe cu webhook extern se verifică în mediul comercial autorizat. Configurează livrarea în bani cu `SHIPPING_BANI`. Valoarea demonstrativă este 1900.

Activează `SHOP_MODE=live` doar după configurarea contului comerciantului, checkoutului și webhookului live, aprobarea prețurilor și livrării și afișarea documentelor comerciale ale firmei. În live sunt listate doar produsele `published`. Verifică checkoutul, rambursarea, confirmarea și notificarea comerciantului înainte de lansare. Cheile se configurează prin setările găzduirii și rămân în afara Git.

## Administrare și volum

Catalogul are o singură sursă de date. Workerul validează coșul și recalculează prețurile. Frontendul încarcă imaginile la nevoie și afișează cardurile în loturi de 12. Când catalogul crește, mută căutarea și paginarea în server și imaginile în stocare de obiecte. Păstrează ID-urile pentru legătura cu comenzile istorice. Panoul de administrare, alertarea la comenzi și livrarea rămân de configurat înainte de lansare.
