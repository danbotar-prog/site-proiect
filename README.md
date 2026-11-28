# site-proiect
proiect site imprimare 3D

## Prima pagină a catalogului

Pentru reluarea lucrului, citește AGENTS.md și PROIECT.md. Prima pagină propune șase obiecte ilustrative cu randări originale. Numele firmei, sigla, prețurile comerciale și harta finală se stabilesc după aprobarea direcției vizuale.

### Editarea colecției

În `catalog/produse.json` sunt categoriile și produsele. Pentru un produs nou copiază o înregistrare, atribuie un ID unic și completează numele, descrierea, categoria, materialul, culoarea, imaginea și textul alternativ. Depune randarea web în `dist/assets/`. Marchează produsul drept `demo` pentru prezentare, `published` pentru afișarea unui produs aprobat sau `archived` pentru retragere. Produsele în starea `draft` rămân în lucru. Păstrează fișierele de fabricație, costurile interne și documentele privind licențele în Drive.

### Generare și verificare

Rulează din rădăcina proiectului:

```sh
python3 scripts/catalog.py
node --check dist/catalog.js
python3 -m http.server 8080 --directory dist
```

Deschide pagina la http://localhost:8080. Verifică filtrele, favoritele, fișa produsului și navigarea pe telefon. Generatorul validează identificatorii, categoria și existența imaginii. Produce un index public compact și o fișă JSON pe produs. Interfața afișează produsele în loturi de 12, încarcă fotografiile la nevoie și descarcă descrierea la deschiderea fișei. Pentru un catalog care depășește capacitatea indexului măsurată pe mobil, interfața poate folosi o căutare și o paginare pe server pe baza acelorași ID-uri.

### Publicare

Publică directorul static `dist/` după regenerarea catalogului. Versiunea de evaluare folosește găzduire privată ChatGPT Sites. Salvează modificările în Git și republică versiunea verificată. O revenire se face din istoricul Git printr-un revert al modificării și republicarea directorului static rezultat.
