# Magazin de imprimare 3D

## Scop și stare

Magazin pentru obiecte fizice produse la comandă pe Bambu Lab P1S, cu PLA și PETG la lansare. Pe 28 noiembrie 2026 proprietarul a ales un magazin axat pe produse fizice din catalog. Proiectarea sau imprimarea după fișierele clienților va avea un proiect propriu. Prima pagină este o machetă funcțională cu produse demonstrative. Numele firmei, sigla, harta site-ului și tarifele se decid după evaluarea machetei.

## Design și navigare

- Prima pagină are o colecție cu categorii, filtre, căutare, favorite locale și fișe de produs. Numele de lucru este „Catalog 3D”.
- Propunerea vizuală folosește antracit, teracotă și un fundal deschis pentru catalog. Referințele proprietarului sunt [selecția Pinterest](https://ro.pinterest.com/pin/1002332460838244600/) și [PRINTO X1 pe Dribbble](https://dribbble.com/shots/27832352-PRINTO-X1-3D-Printer-Product-Landing-Page-UI-Design).
- Categoriile demonstrative sunt Casă și decor, Organizare, Birou și Plante. Sunt definite în fișierul de catalog.
- Produsele pot fi prezentate cu imagini sau randări autorizate înainte de prima imprimare. Marchează randările drept imagini de prezentare. Păstrează sursa modelului, permisiunea pentru vânzarea obiectului și drepturile asupra fotografiei inclusiv pentru editare. Pentru materiale de pe MakerWorld verifică termenii modelului și ai imaginilor individual.
- Folosește fotografii și randări optimizate pe frontend. Modelele de producție și originalele rămân în Drive cu acces controlat.

## Produse și administrare

| Tabel | Câmpuri esențiale |
| --- | --- |
| Produse | Cod, nume, descriere, categorie, dimensiuni, termen, galerie foto cu ordine și text alternativ, stare ciornă/publicat/arhivat |
| Variante | Produs, material, culoare, mărime, grame totale, timp estimat, preț calculat, preț aprobat, disponibilitate |
| Materiale | Tip (PLA/PETG), culoare, cost/kg, disponibilitate |
| Licențe | Model, autor, sursă, termenii aplicabili, dovada dreptului de vânzare și creditarea cerută |
| Comenzi | Rezumatul produsului și al prețului la cumpărare, cantități, stare plată, stare producție, referință procesator, livrare |

Administratorul poate adăuga modele, ordona fotografii, ajusta variante și arhiva produse de pe telefon sau desktop. Comenzile deja plasate își păstrează detaliile și prețurile. Publică modele proprii sau modele pentru care dreptul de vânzare a pieselor fizice este confirmat. Păstrează dovezile în Drive. Folosește fotografii proprii sau aprobate.

## Comenzi și plăți — etapă viitoare

1. Catalog: selectare variantă, coș, livrare, plată. Prețul și disponibilitatea se verifică pe server. Datele cardului sunt gestionate de procesator. Starea plătit se stabilește prin confirmarea autentică a procesatorului și se procesează o singură dată.
2. Notificări pe telefon pentru comandă nouă, cu acces direct la administrare. Semnalizează distinct plata confirmată. Păstrează e-mail ca rezervă și evită dublarea notificărilor la reîncercări.
3. Stări de lucru propuse: primită, în așteptarea plății, plătită, în producție, pregătită, expediată, anulată/rambursată. Urmărește timpul disponibil pe singura imprimantă când estimezi termenul.

Shopify este o opțiune de evaluat pentru plăți și notificări mobile. Confirmă costul total al platformei și procesarea plăților înainte de alegere. Ține în README pașii de configurare, testare, publicare și revenire la o versiune anterioară după ce implementarea există.

## Tabelul de cost și preț

| Componentă | Calcul sau date de completat |
| --- | --- |
| Filament | Grame totale din Bambu Studio × lei/kg ÷ 1.000. Include suporturile și pierderile estimate la schimbarea culorilor. |
| Imprimantă | Ore de imprimare × tarif/oră P1S. Tariful poate include energie, mentenanță și amortizare. |
| Manoperă | Minute de pregătire și finisare ÷ 60 × tarif/oră operator. |
| Alte costuri | Ambalaj, licență dacă e cazul și rezervă de rebut. Calculează livrarea separat. |
| Preț orientativ | (Cost total + comision fix) ÷ (1 − marja țintă − comisionul procentual). Formula presupune că marja și comisionul procentual sunt raportate la același preț și tratează taxele separat. Adaptează baza efectivă a comisionului și afișarea TVA la lansare. |

Exemplu strict ilustrativ: 85 g PLA la 90 lei/kg = 7,65 lei, 3 ore P1S × 4 lei = 12 lei, 12 minute manoperă la 40 lei/oră = 8 lei, ambalaj 3 lei și rezervă rebut 3 lei. Cost total 33,65 lei. Cu marjă de 25%, comision procentual de 2% și comision fix de 1 leu, rezultă 47,47 lei înainte de TVA, dacă se aplică, și livrare. Tarifele se calibrează pe câteva imprimări reale și se aprobă înainte de publicare.

## Protecție și verificări de lansare

- HTTPS, autentificare în doi pași pentru administrare, privilegii minime, actualizări și copii de siguranță cu restaurare verificată.
- Verifică în modul de test plata reușită și refuzată, rambursarea, notificarea pe telefon, retragerea unui produs existent în comenzi.
- Păstrează codul, deciziile și procedurile în GitHub. Păstrează originalele, modelele și materialele de lucru în proiectul Google Drive. Datele de autentificare, fișierele clienților și datele comenzilor trebuie păstrate în sisteme cu acces restricționat.
