# Prompt pentru Claude in Chrome · datele modelelor MakerWorld

Se lipește în panoul extensiei Claude din Chrome. Rezultatul (blocul JSON) se trimite lui Claude în sesiunea de proiect, care îl salvează în `src/seed/makerworld-data.json` și rulează `npm run seed:makerworld-data`.

```
Deschide pe rând fiecare link de mai jos (pagini de modele MakerWorld). De pe fiecare pagină citește:
- numărul modelului (din link), numele modelului și numele autorului;
- licența (scrisă jos pe pagină, de ex. „CC0”, „CC BY”, „Standard Digital File License”);
- descrierea modelului (primele 2–4 propoziții, în limba originală);
- timpul de imprimare și cantitatea de filament (grame) din profilul de imprimare afișat;
- dimensiunile piesei, dacă apar;
- numărul de aprecieri (likes) și de descărcări.

Nu descărca fișiere, nu apăsa butoane de cumpărare și nu te autentifica nicăieri.
La final scrie DOAR un bloc JSON, o listă cu câte un obiect pe model, exact cu aceste câmpuri:
{"id": "3328998", "name": "", "author": "", "license": "", "description": "", "printTime": "", "filamentGrams": 0, "dimensions": "", "likes": 0, "downloads": 0}
Dacă o informație lipsește, lasă textul gol sau 0.

Linkuri:
https://makerworld.com/en/models/3704573-leveltech-heavy-duty-adjustable-furniture-feet
https://makerworld.com/en/models/3434883-access-panel-customizable-wall-cabinet-door
https://makerworld.com/en/models/1357994-door-catch
https://makerworld.com/en/models/1096935-mountain-bike-vertical-wall-mount
https://makerworld.com/en/models/3046625-universal-motorcycle-fairing-u-clip
https://makerworld.com/en/models/3522484-egg-dispenser
https://makerworld.com/en/models/1636314-compartment-toilet-paper-holder
https://makerworld.com/en/models/1971172-auto-locking-hanger-gravity-towel-hook-ribbed
https://makerworld.com/en/models/189281-cat-ring-toy-donut-inifinty-ball-loop
https://makerworld.com/en/models/2508983-stackable-large-square-storage-basket
https://makerworld.com/en/models/1161151-the-crazy-crocodile-clip
https://makerworld.com/en/models/2281924-toothpick-dispenser-fully-printed-v2
https://makerworld.com/en/models/379430-wall-mounted-practical-toothbrush-holder
https://makerworld.com/en/models/1783622-modern-japandi-vase
https://makerworld.com/en/models/3461316-stairway-to-the-mind-surreal-head-sculpture
https://makerworld.com/en/models/110424-christmas-tree-realistic-different-sizes
https://makerworld.com/en/models/1658359-penrosetriangle
https://makerworld.com/en/models/3338545-christmas-tree-minimalistic-decor-no-supports-art
https://makerworld.com/en/models/1574312-design-headphone-stand-swing-quickprint
https://makerworld.com/en/models/2538763-print-in-place-cable-holder-fast-print
https://makerworld.com/en/models/2520574-laptop-riser-laptop-riser-ergonomic-stand-with-tra
https://makerworld.com/en/models/2268549-usb-cable-organizer-box-tray-iphone-samsung
https://makerworld.com/en/models/1524258-usb-cable-organizer
https://makerworld.com/en/models/3292271-racing-bucket-seat-phone-stand
https://makerworld.com/en/models/1209640-beer-battery-crate
https://makerworld.com/en/models/1897334-package-opener-100-filling
https://makerworld.com/en/models/3421758-port-cleaning-tool
https://makerworld.com/en/models/3169085-7-segment-mechanical-display
https://makerworld.com/en/models/2090262-anatomically-correct-18-piece-magnetic-skull-edu
https://makerworld.com/en/models/3026590-nyxfalcon-just-6g-high-speed-canard-glider
https://makerworld.com/en/models/2397308-zephyra-articulated-snake
https://makerworld.com/en/models/3328998-articulated-crystal-dragon-fast-cool-looking-flexy
https://makerworld.com/en/models/1755208-my-10-star-fidget-design
https://makerworld.com/en/models/2559326-don-t-break-the-ice-inspired-game
https://makerworld.com/en/models/3516625-ultra-flexible-fidget-fabric-nasa-hexagon-shape
https://makerworld.com/en/models/2247117-magic-illusion-spinner
https://makerworld.com/en/models/654785-planetary-gears-finger-fidget-spinners
https://makerworld.com/en/models/3496097-shopping-cart-token
https://makerworld.com/en/models/89566-beercounter-v5-bottle-opener
```


# Prompt 2 · pozele modelelor (pentru site-ul de test)

Rezultatul se salvează în `src/seed/makerworld-images.json`; serverul descarcă pozele la următoarea pornire (doar cu `TEST_MODE=1`).

```
Deschide pe rând fiecare link de mai jos (pagini de modele MakerWorld). Pe fiecare pagină, în galeria de poze a modelului, ia adresele (URL) primelor 3 poze în rezoluție mare (atributul src al imaginilor din galerie, de pe domeniul de imagini al MakerWorld). Nu descărca nimic, nu apăsa pe butoane de descărcare sau cumpărare și nu te autentifica nicăieri.

La final scrie DOAR un bloc JSON, cu numărul modelului (din link) ca cheie și lista de adrese ca valoare, de exemplu:
{"3328998": ["https://.../poza1.jpg", "https://.../poza2.jpg", "https://.../poza3.jpg"]}

Linkuri:
https://makerworld.com/en/models/3704573-leveltech-heavy-duty-adjustable-furniture-feet
https://makerworld.com/en/models/3434883-access-panel-customizable-wall-cabinet-door
https://makerworld.com/en/models/1357994-door-catch
https://makerworld.com/en/models/1096935-mountain-bike-vertical-wall-mount
https://makerworld.com/en/models/3046625-universal-motorcycle-fairing-u-clip
https://makerworld.com/en/models/3522484-egg-dispenser
https://makerworld.com/en/models/1636314-compartment-toilet-paper-holder
https://makerworld.com/en/models/1971172-auto-locking-hanger-gravity-towel-hook-ribbed
https://makerworld.com/en/models/189281-cat-ring-toy-donut-inifinty-ball-loop
https://makerworld.com/en/models/2508983-stackable-large-square-storage-basket
https://makerworld.com/en/models/1161151-the-crazy-crocodile-clip
https://makerworld.com/en/models/2281924-toothpick-dispenser-fully-printed-v2
https://makerworld.com/en/models/379430-wall-mounted-practical-toothbrush-holder
https://makerworld.com/en/models/1783622-modern-japandi-vase
https://makerworld.com/en/models/3461316-stairway-to-the-mind-surreal-head-sculpture
https://makerworld.com/en/models/110424-christmas-tree-realistic-different-sizes
https://makerworld.com/en/models/1658359-penrosetriangle
https://makerworld.com/en/models/3338545-christmas-tree-minimalistic-decor-no-supports-art
https://makerworld.com/en/models/1574312-design-headphone-stand-swing-quickprint
https://makerworld.com/en/models/2538763-print-in-place-cable-holder-fast-print
https://makerworld.com/en/models/2520574-laptop-riser-laptop-riser-ergonomic-stand-with-tra
https://makerworld.com/en/models/2268549-usb-cable-organizer-box-tray-iphone-samsung
https://makerworld.com/en/models/1524258-usb-cable-organizer
https://makerworld.com/en/models/3292271-racing-bucket-seat-phone-stand
https://makerworld.com/en/models/1209640-beer-battery-crate
https://makerworld.com/en/models/1897334-package-opener-100-filling
https://makerworld.com/en/models/3421758-port-cleaning-tool
https://makerworld.com/en/models/3169085-7-segment-mechanical-display
https://makerworld.com/en/models/2090262-anatomically-correct-18-piece-magnetic-skull-edu
https://makerworld.com/en/models/3026590-nyxfalcon-just-6g-high-speed-canard-glider
https://makerworld.com/en/models/2397308-zephyra-articulated-snake
https://makerworld.com/en/models/3328998-articulated-crystal-dragon-fast-cool-looking-flexy
https://makerworld.com/en/models/1755208-my-10-star-fidget-design
https://makerworld.com/en/models/2559326-don-t-break-the-ice-inspired-game
https://makerworld.com/en/models/3516625-ultra-flexible-fidget-fabric-nasa-hexagon-shape
https://makerworld.com/en/models/2247117-magic-illusion-spinner
https://makerworld.com/en/models/654785-planetary-gears-finger-fidget-spinners
https://makerworld.com/en/models/3496097-shopping-cart-token
https://makerworld.com/en/models/89566-beercounter-v5-bottle-opener
```
