# Magazin de imprimare 3D

## Scop și stare

Magazin pentru obiecte fizice produse la comandă pe Bambu Lab P1S, cu PLA și PETG la lansare. Include proiectare după imagini și imprimare după fișierele clientului. Cerințele sunt consemnate. Designul, platforma, tarifele și furnizorii rămân de ales.

## Design și navigare

- Pagini propuse: Acasă, Catalog, Produs, Proiect personalizat, Coș și Finalizare comandă.
- Categorii de explorat: Organizare, Casă și decor, Cadouri personalizate, Piese funcționale. Categorii editabile din administrare.
- Design original, stabilit după compararea reperelor. Fotografii mari ale pieselor reale, variante clare și două acțiuni pe pagina principală: Vezi produsele și Cere o ofertă.
- Repere: [Lime Layers](https://lime-layers.com/shop/vases) pentru catalog și culori, [Gantri](https://www.gantri.com/gantri) pentru fotografii și prezentare, [Craftcloud](https://craftcloud3d.com/en/upload) pentru încărcarea fișierelor, [Sculpteo](https://pro.sculpteo.com/en/) pentru pașii unei comenzi personalizate.
- Înainte de implementare, aprobă machetele principalelor pagini pe telefon și desktop. Verifică navigarea, selectorul de variante, coșul și formularul pe ambele dimensiuni.

## Produse și administrare

| Tabel | Câmpuri esențiale |
| --- | --- |
| Produse | Cod, nume, descriere, categorie, dimensiuni, termen, galerie foto cu ordine și text alternativ, stare ciornă/publicat/arhivat |
| Variante | Produs, material, culoare, mărime, grame totale, timp estimat, preț calculat, preț aprobat, disponibilitate |
| Materiale | Tip (PLA/PETG), culoare, cost/kg, disponibilitate |
| Licențe | Model, autor, sursă, termenii aplicabili, dovada dreptului de vânzare și creditarea cerută |
| Comenzi | Rezumatul produsului și al prețului la cumpărare, cantități, stare plată, stare producție, referință procesator, livrare |
| Cereri de ofertă | Date contact, descriere, dimensiuni, cantitate, material preferat, fișiere private și ofertă aprobată |

Administratorul poate adăuga modele, ordona fotografii, ajusta variante și arhiva produse de pe telefon sau desktop. Comenzile deja plasate își păstrează detaliile și prețurile. Publică modele proprii sau modele pentru care dreptul de vânzare a pieselor fizice este confirmat. Păstrează dovezile în Drive. Folosește fotografii proprii sau aprobate.

## Comenzi, oferte și plăți

1. Catalog: selectare variantă, coș, livrare, plată. Prețul și disponibilitatea se verifică pe server. Datele cardului sunt gestionate de procesator. Starea plătit se stabilește prin confirmarea autentică a procesatorului și se procesează o singură dată.
2. Proiect personalizat: clientul trimite descriere, dimensiuni, cantitate, poze (JPG/PNG) sau fișiere (STL/3MF/STEP). Verificăm fișierele, fezabilitatea pe P1S și costul de proiectare. Clientul primește oferta și poate plăti după ce o acceptă.
3. Notificări pe telefon pentru comandă nouă și cerere de ofertă, cu acces direct la administrare. Semnalizează distinct plata confirmată. Păstrează e-mail ca rezervă și evită dublarea notificărilor la reîncercări.
4. Stări de lucru propuse: primită, în așteptarea plății, plătită, în producție, pregătită, expediată, anulată/rambursată. Urmărește timpul disponibil pe singura imprimantă când estimezi termenul.

Shopify este o opțiune de evaluat pentru plăți și notificări mobile. Confirmă costul total și cum implementăm formularele, stocarea privată și ofertele înainte de alegere. Ține în README pașii de configurare, testare, publicare și revenire la o versiune anterioară după ce implementarea există.

## Tabelul de cost și preț

| Componentă | Calcul sau date de completat |
| --- | --- |
| Filament | Grame totale din Bambu Studio × lei/kg ÷ 1.000. Include suporturile și pierderile estimate la schimbarea culorilor. |
| Imprimantă | Ore de imprimare × tarif/oră P1S. Tariful poate include energie, mentenanță și amortizare. |
| Manoperă | Minute de pregătire și finisare ÷ 60 × tarif/oră operator. |
| Proiectare | Ore de proiectare × tarif/oră de proiectare, pentru comenzi personalizate. |
| Alte costuri | Ambalaj, licență dacă e cazul și rezervă de rebut. Calculează livrarea separat. |
| Preț orientativ | (Cost total + comision fix) ÷ (1 − marja țintă − comisionul procentual). Formula presupune că marja și comisionul procentual sunt raportate la același preț și tratează taxele separat. Adaptează baza efectivă a comisionului și afișarea TVA la lansare. |

Exemplu strict ilustrativ: 85 g PLA la 90 lei/kg = 7,65 lei, 3 ore P1S × 4 lei = 12 lei, 12 minute manoperă la 40 lei/oră = 8 lei, ambalaj 3 lei și rezervă rebut 3 lei. Cost total 33,65 lei. Cu marjă de 25%, comision procentual de 2% și comision fix de 1 leu, rezultă 47,47 lei înainte de TVA, dacă se aplică, și livrare. Tarifele se calibrează pe câteva imprimări reale și se aprobă înainte de publicare.

## Protecție și verificări de lansare

- HTTPS, autentificare în doi pași pentru administrare, privilegii minime, actualizări și copii de siguranță cu restaurare verificată.
- Fișierele clienților rămân în stocare privată, cu acces autorizat și termen de păstrare definit. Limitează formatele, dimensiunea și frecvența încărcărilor. Validează și scanează fișierele înainte de procesare. Nu porni imprimarea automat după încărcare.
- Verifică în modul de test plata reușită și refuzată, rambursarea, notificarea pe telefon, retragerea unui produs existent în comenzi și restricționarea accesului la fișiere.
- Păstrează codul, deciziile și procedurile în GitHub. Păstrează originalele, modelele și materialele de lucru în proiectul Google Drive. Datele de autentificare, fișierele clienților și datele comenzilor trebuie păstrate în sisteme cu acces restricționat.
