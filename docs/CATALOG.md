# Structura catalogului · Tekton 3D

Categoriile sunt inspirate din structura **MakerWorld** (platforma de modele 3D a Bambu Lab), cea mai mare
bibliotecă de modele pentru imprimarea 3D, și adaptate pentru un magazin care vinde **obiecte fizice**.
Am adăugat categorii care pe MakerWorld nu există separat, dar se vând bine fizic: piese de schimb, auto și personalizate.

În Etapa 2, categoriile se mută în panoul de administrare, unde se pot adăuga, redenumi sau reordona.

## Corespondența cu MakerWorld

| MakerWorld | Tekton 3D |
|---|---|
| Household | Casă & bucătărie |
| Art | Decor & artă |
| Gadgets | Birou & gadgeturi |
| Tools | Unelte & atelier |
| Hobby & DIY, Education | Hobby, DIY & educație |
| Toys & Games, Miniatures, Props & Cosplay | Jocuri, miniaturi & cosplay |
| Fashion | Cadouri & personalizate (subcategoria Accesorii & bijuterii) |
| (nu există separat) | Piese tehnice & de schimb, Auto & moto |

## Categorii principale și subcategorii

1. **Piese tehnice & de schimb** (`piese-tehnice`)
   Piese de schimb electrocasnice · Clipsuri & capace · Butoane & mânere · Roți dințate & mecanisme · Adaptoare & racorduri · Carcase pentru electronică
2. **Auto & moto** (`auto-moto`)
   Suporturi telefon · Organizare habitaclu · Clipsuri & piese interior · Accesorii moto & bicicletă
3. **Casă & bucătărie** (`casa-bucatarie`)
   Organizare bucătărie · Baie · Depozitare · Grădină & exterior · Animale de companie
4. **Decor & artă** (`decor-arta`)
   Vaze & ghivece · Lămpi & abajururi · Decor de perete · Sculpturi · Decor de sezon (Crăciun, Paște)
5. **Birou & gadgeturi** (`birou-gadgeturi`)
   Suporturi telefon & tabletă · Organizatoare de birou · Management cabluri · Accesorii setup & gaming · Suporturi căști & controllere
6. **Unelte & atelier** (`unelte-atelier`)
   Organizare scule · Suporturi & jig-uri · Unelte de măsură · Accesorii pentru imprimante 3D
7. **Hobby, DIY & educație** (`hobby-diy`)
   Electronică (carcase Raspberry Pi, Arduino) · RC & drone · Robotică · Modele educaționale
8. **Jocuri, miniaturi & cosplay** (`jocuri-miniaturi`)
   Jocuri de societate & organizatoare · Puzzle & fidget · Figurine & miniaturi · Jucării articulate · Cosplay & recuzită
9. **Cadouri & personalizate** (`personalizate`)
   Nume & litere 3D · Logo-uri & firme · Brelocuri · Trofee & plachete · Accesorii & bijuterii · Lithophane (fotografii 3D)

## Reguli pentru produse

- Fiecare produs are **o categorie principală** și poate avea **etichete** (de exemplu „cadou”, „bestseller”, „nou”) pentru filtre.
- Modelele de pe MakerWorld, Printables etc. se vând **numai cu licență comercială** (multe sunt doar pentru uz personal). La fiecare produs se notează sursa, autorul și licența.
- Modelele proprii Tekton 3D se marchează ca „Design Tekton”, ca diferențiere de brand.

## Produse preluate de pe MakerWorld (decizie 2026-11-29)

Clientul vrea să pornească cu cele mai populare 10 modele din fiecare categorie de pe MakerWorld, iar mai târziu să adauge și modele proprii.

Cum se face, legal:
1. Owner-ul (Claude) face lista cu cele mai populare 10 modele pe categorie: link, autor, licență, aprecieri și descărcări.
2. Clientul cere sau cumpără **licența comercială** de la autori (multe modele MakerWorld au licența standard, care interzice vânzarea pieselor imprimate).
3. În admin, produsul se creează ca **ciornă**, cu link, autor și licență (tabul „Sursă și licență”). Site-ul **refuză publicarea** până nu e bifată licența comercială sau până nu e aleasă o licență care permite vânzarea (CC0, CC BY, CC BY-SA).
4. Fișierul 3D se descarcă de clientul însuși din contul lui MakerWorld (descărcarea cere autentificare) și se încarcă la produs.
5. Pozele: se folosesc **poze proprii** ale piesei imprimate. Pozele autorului nu se copiază pe site fără acordul lui.
6. Pe pagina produsului apare automat mențiunea „Model 3D de [autor] · Licență · link”, obligatorie pentru licențele CC BY.

## Redesign Tekton (decizie 2026-12-01)

Clientul reface fiecare model preluat ca **design propriu**, iar produsele se publică pe măsură ce redesignul e gata.

În admin, la fiecare produs, câmpul **„Redesign Tekton”**: *Nu (model preluat)* → *De refăcut* → *În lucru* → *Gata · design propriu*.
- La „Gata”, produsul devine design propriu: se poate publica, pe site apare eticheta „Design Tekton 3D”, iar linkul spre modelul original rămâne doar intern.
- Modelele importate fără licență de vânzare pornesc automat ca „De refăcut”.

Ce înseamnă „design propriu” (de respectat la fiecare redesign):
- **Nu:** editarea fișierului autorului (scalare, găuri, alt logo, mici modificări) e un *remix*, iar licența standard MakerWorld interzice vânzarea lui.
- **Da:** model desenat de la zero în CAD (Fusion 360, Onshape etc.). Ideea și funcția unui obiect util nu sunt protejate; forma concretă desenată de autor este.
- **Atenție la obiectele artistice** (dragon, șarpe, sculpturi, vaze decorative): forma este opera; redesignul trebuie să arate clar diferit.
