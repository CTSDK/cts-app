# Lego: Løse dele (lager over dele og figurer)

Aftalt med Thomas 25-12-2026. Status: fanerne er oprettet i arket. App **v46** + maskinrum **2.12.0** er lagt ud 25-12 (testet simuleret). ✅ Maskinrum indkopieret; Thomas lagde de første 5 slags sandfarvede plader ind 25-12, tjekket i arket. "Brug fra lager" er ikke prøvet på et rigtigt sæt.

## Aftalen
- **Alle** dele fra købet på 200 kr (261221, B201, to kasser blandede dele) tælles. Formål: 1) finde ud af, hvilke sæt der var i kasserne, 2) dele på lager til at supplere mangler i andre sæt.
- Stand er **8** som standard; rettes kun, når noget afviger. Placering udfyldes senere.
- Findes et sæt i kasserne, flyttes delene fra lageret over i sættet (så intet tælles to gange).

## Arket (cts-app, data fra række 3)
- **Løse dele:** A Køb · B Delnr. (BrickLink) · C Navn (uden farve) · D Farve (BrickLinks engelske navn, fx Black) · E Type (Del/Minifigur) · F Antal · G Stand · H Placering · I Note ·
  J Farve-id (BrickLink, `BL_FARVER` i js/app.js) · K Billede (kort Rebrickable-adresse, fx `parts/ldraw/0/3666.png`). Én linje pr. køb + del + farve + type + stand.
- **Løse dele log:** A Dato · B Køb · C Delnr. · D Navn · E Farve · F Antal · G Til sæt (SKU) · H Note · I Id (gør, at et gentaget kald ikke tæller to gange).

## Når Thomas skriver dele ("sort: 10 plate 1x6, 4 plate 2x4")
1. Find BrickLink-nr. (Rebrickable `parts/?search=`, `external_ids.BrickLink`) – tvivl om del/farve: spørg. Vis listen, vent på ja.
2. Læs fanen først: findes linjen (samme køb/nr/farve/type/stand), lægges antallet til. Ellers ny linje. Læs tilbage bagefter.
3. **Figurer:** skriv BrickLink-nr. (fx sw0011a), hvis det kan findes – kun så passer de til sorteringslisterne. Ellers Rebrickables fig-nr.

- **Thomas 25-12: ja til, at figurer og dele, han sender fra køb 261221, skrives direkte ind og vises bagefter** (kun nummeret, fx "sw0951, mangler hjelm"). Tvivl om nummer/farve: spørg først.

## Mulige sæt i køb 261221 (spor pr. 25-12)
- **75217 Imperial Conveyex Transport** – sw0951 findes kun i det sæt. Kig efter: 77 bælteled 15379, 6 hjul 13971, 2 skiver 18675, Range Troopers, Chewbacca, Han Solo.
- **70621 The Vermillion Attack** eller **70625 Samurai VXL** – njo0276 Rivett (også i en bog). Tidsklinge: lysegrøn = 70621, mørkeblå = 70625.
- Begge figurer mangler hjelm (24586 / 15310pb02).
- **21168 The Warped Forest** (Minecraft 2021) – hoved 19729pb037 (Huntress) + torso 973pb4247c01 (Piglin; også i 21185). Kig efter: øjenklods 3004 med tryk (sandfarvet), Piglin-hoveder 73232pb01, mørk turkis plader 6x6, guldsværd.
- **Loki-ben 970c00pb0172** (6867, 6868, 6869 eller 10721) – hører ikke til Minecraft-figuren. De tre dele er lagt ind som dele, ikke som én figur.

- Kun ét sæt pr. figur (Brickset): **60177** Airshow Jet (cty0841) · **31093** Riverside Houseboat (twn362; passer også med sandfarvet 3710 og 3460) · **60151** Dragster Transporter (cty0750).
- Flere muligheder: Snowtrooper sw1009 = 75239/75241/75268 · flagermus elf045 = 41190/41192 · Grievous-krop 87566pb02 = 75040/75199/75286 · panda 16674pb01 = 41038/41049.
- Ingen sæt: hol209 Ice King + hol210 Penguin Boy (Build-A-Minifigure fra LEGO-butik).
- Brandmand (hoved 3626pb2147 + krop 973pb4114c01 + ben 970c00pb0160): alle tre dele findes kun samlet i 30585, 60292 eller 60308. Politi (hoved 3626pb0857 + krop 973pb2600c01 + ben 970c00 mørkeblå): 40175, 60136, 60139, 60241, 60277 eller 952016.

## Find sæt
Figurens BrickLink-nr.: `brickset.com/minifigs/<nr>` (curl med Mozilla/5.0) viser navn, år og "Appears in".
Rebrickable: `parts/<del>/colors/<farve>/sets/` og `minifigs/<fig>/sets/` (testet 25-12). Almindelige dele siger intet (sort 3666 er i over 1.700 sæt) –
brug figurer, dele med tryk og sjældne farver, og tæl hvor mange af delene hvert sæt har til fælles.

## Appen (v46)
- Lager → fanen **Løse dele**: vælg køb og farve, søg (kataloget har ca. 58.800 dele + 17.450 figurer), skriv antal → "Læg på lager". −/+, stand, placering, note. Offline via udbakken.
- Katalog: `katalog/dele-v1.json` (Rebrickable 25-12, ca. 2 MB overført, hentes én gang pr. enhed). Nyt katalog: `tools/lav-katalog.py` + ny fil + `KATALOG` i js/data.js.
- **Sortér dele:** mangler en del (Fundet tastet og under Skal være), og er den på lager i samme nummer og farve → "Du har 3 på lager · Brug 3 fra lager" (bedste stand først).
  Virker ikke i "Pak i poser". Er sættet allerede overført, skal gammel "Missing" i Noter rettes i hånden (appen siger det).
- Begrænsning: figurer lagt ind via appen får Rebrickables nummer (fig-…) og matcher derfor ikke sorteringslisternes BrickLink-numre. Varianter af samme del (fx 4623a/4623b) matcher heller ikke.
- Maskinrum: `ldHent`, `ldGem` (antal = nyt antal, `nyStand`), `ldBrug`. Billeder hentes om natten til "Billeder af dele".
- Tests: `tests/loesedele-gs.test.js` (Code.gs), `tests/loesedele-e2e.js`.

## Næste
1. Første rigtige "Brug fra lager" i Sortér dele → Claude tjekker Løse dele, loggen og sorteringsarket.
2. Thomas sender dele – helst figurer og dele med tryk først. Claude leder efter sæt.
