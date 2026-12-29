# Lego: Løse dele (lager over dele og figurer)

Aftalt med Thomas 25-12-2026. Status: app **v47** + maskinrum **2.12.0** er på plads hos Thomas. ✅ Testet hos Thomas: "Læg på lager" og **"Brug fra lager"** (26-12: Chewbacca og 3710; lager, log og sorteringsark passede).
**Ikke prøvet på rigtige data:** ændring af stand, offline.

På lager pr. 29-12: række 3–49 (linjer med antal 0 er brugt i sæt). Fanen er facit.

## Aftalen
- **Alle** dele fra købet på 200 kr (261221, B201, to kasser blandede dele) tælles. Formål: 1) finde ud af, hvilke sæt der var i kasserne, 2) dele på lager til at supplere mangler i andre sæt.
- Stand er **8** som standard; rettes kun, når noget afviger. Placering udfyldes senere.
- Findes et sæt i kasserne, flyttes delene fra lageret over i sættet (så intet tælles to gange).

## Arket (cts-app, data fra række 3)
- **Løse dele:** A Køb · B Delnr. (BrickLink) · C Navn (uden farve) · D Farve (BrickLinks engelske navn, fx Black) · E Type (Del/Minifigur) · F Antal · G Stand · H Placering · I Note ·
  J Farve-id (BrickLink, `BL_FARVER` i js/app.js) · K Billede (kort Rebrickable-adresse, fx `parts/ldraw/0/3666.png`). Én linje pr. køb + del + farve + type + stand.
- **Løse dele log:** A Dato · B Køb · C Delnr. · D Navn · E Farve · F Antal · G Til sæt (SKU) · H Note · I Id (gør, at et gentaget kald ikke tæller to gange).

## Når Thomas sender dele eller figurer
- **Køb 261221: Thomas har sagt ja (25-12) til, at det skrives direkte ind og vises bagefter.** Nummeret er nok ("sw0951, mangler hjelm"). Tvivl om nummer/farve: spørg først. Andre køb: vis listen, vent på ja.
1. Slå op: BrickLink-nr. `parts/?bricklink_id=`, LEGO element-nr. `elements/<nr>/`, navn `parts/?search=`. Farve = BrickLinks navn + id. Find også nr. på det, der mangler på figuren, og skriv det i Note.
2. Læs fanen først: samme køb/nr/farve/type/stand → læg antallet til. Ellers ny linje nederst (`appendCells`, sheetId 777000301). Læs tilbage bagefter.
3. Figurer skrives med BrickLink-nr. (kun så passer de til sorteringslisterne). Løse figurdele, der ikke hører sammen, skrives som dele.
- **Foto direkte i samtalen virker (prøvet 25-12 med to paneler):** find delen hos Rebrickable og sammenlign fotoet med delens billede (venstre/højre-udgave!), før den skrives ind.
4. **Vær hurtig (Thomas 26-12):** skriv det sikre ind med det samme, spørg om resten, led ikke længe. Forslag fra Google tjekkes mod fotoet.
   Dele med mærkat skrives under grundnummeret med note om mærkaten. Svar med: hvilke sæt delen findes i, og 3–5 kendetegn at lede efter (sjældneste dele i sættet: `sets/<nr>-1/parts/`, lavest `num_sets`).

## Fundne sæt i køb 261221 (oprettet i Indkøb, sorteres i appen under "Sortér dele")
De 200 kr. fordeles automatisk efter værdi og ændrer sig, når et nyt sæt oprettes. Alle uden æske og vejledning. Sorteringsarket er facit for antal.
- **75217 Imperial Conveyex Transport:** de fleste dele fundet 26-12. Mangler bl.a. næsten alle 77 bælteled 3873, Han Solo og Imperial Gunner (ligger på lager uden hjelm 15310pb02; findes hjelmen → "Brug fra lager" + ret noten). Vejledning (PDF, 5 poser): assets.prod.dbix.i.lego.com/pdf/75217/6241993.pdf. Poser i appen: aftalt at vente.
- **75281 Anakin's Jedi Interceptor (2020):** næsten komplet 26-12. Mangler: Anakin sw1095, mærkatark, 4085d ×4, 15303 grøn ×3, 24201 gul ×2, 1 af hver: 32828, 64567 sort, 64567 sølv, 30374 lysegrå, 30374 lyseblå, 48183, 4740, x1435.
- **75150 Vader's TIE Advanced vs. A-Wing:** i gang 26-12; ingen af de 4 figurer fundet. Mangler 2 af 4 affyringsramper 15301c01 (samme del som i 75281, der har sine 2).
- **Status 27-12 (linjer med ✓ / alle; alle de nye er oprettet 27-12, værdi fra BrickLink står i Indkøb):** 75217 141/191 · 75281 90/107 · 75150 59/256 · 42095 79/91 · 31093 84/165 · 75199 59/87 ·
  10745 11/146 · 60179 64/119 · 60107 48/114 · 42046 43/57 · 60177 36/64 · 70601 74/142. Ingen er overført til klargøring.
- **42095 Remote-Controlled Stunt Racer (2019):** uden poser. 75038 er ikke i købet (listen og DB-linjen er beholdt).
- **31093 Riverside Houseboat (2019):** begge figurer talt; twn362 er taget fra lageret (antal 0 + log).
- **75199 General Grievous' Combat Speeder (2018):** Grievous-krop 87566pb02 og hoved 87567pb02 er taget fra lageret (antal 0 + log).
- **10745 Florida 500 Final Race (Cars 3, 2017):** på lager til sættet: 60581pb088R, 60581pb089R, 60581pb090R (Mack), 3004pb159, 3678bpb103 (Guido) → "Brug fra lager".
- **60177 Airshow Jet (2018):** på lager: figuren cty0841 (uden hjelm og visir) og 2 mørkeblå haler 6239 med mærkat. I listen hedder halerne 6239pb090 og 6239pb086L/R, så "Brug fra lager" virker ikke for dem: tæller Thomas dem i sættet, trækker Claude dem fra lageret.
- **60179 Ambulance Helicopter (2018):** den gule hale ligger på lager som 6239, men hedder 6239pb077 i listen → samme fremgangsmåde.
- **60107 Fire Ladder Truck (2016):** benene 970c00pb0160 på lager passer til begge figurer ("Brug fra lager").
- **42046 Getaway Racer (2016)** og **70601 Sky Shark (Ninjago, 2016):** intet på lager til sættene.
- **42057 Ultralight Helicopter (2017)** – oprettet 28-12, ikke startet. Intet på lager til sættet.
- **70652 Stormbringer (Ninjago, 2018)** – oprettet 28-12, ikke startet. På lager til sættet: 3010pb241R, 3010pb241L, hoved 3626pb2210, krop 973pb3257c01 (samme krop i Daddy No Legs og Muzzle), maske 15619 → "Brug fra lager".
  37341 (sølvvåben) står som 1 pose med 10 våben, som hos BrickLink.
- **60139 Mobile Command Center (City, 2017)** – oprettet 28-12, ikke startet. På lager til politimanden cty0743: hoved 3626pb0857, krop 973pb2600c01, mørkeblå ben 970c00 → "Brug fra lager". Hovedet passer også til cty0855 i 60172 (kun 1 på lager).
- **60172 Dirt Road Pursuit (City, 2018)**, **60178 Speed Record Car (City, 2018)**, **70685 Spinjitzu Burst Cole (Ninjago, 2020)** – oprettet 28-12, ikke startet. Intet andet på lager til dem.
- **75239 Action Battle Hoth Generator Attack (Star Wars, 2019)** – oprettet 28-12, ikke startet. Begge figurer ligger på lager (sw1008, sw1009) → "Brug fra lager".
- **10715 Bricks on a Roll (Classic, 2018)** – oprettet 28-12, ikke startet. På lager: 2 sandfarvede 3021.
- **71382 Piranha Plant Puzzling Challenge (Super Mario, 2021)** – oprettet 28-12, ikke startet. Intet på lager.
- **60242 Police Highway Arrest (City, 2020)** og **71360 Adventures with Mario (Super Mario, 2020)** – oprettet 28-12, ikke startet. Intet på lager til dem.
- **30422 Kai's Mini Dragon (Ninjago, 2016)**, **30533 Sam-X (Ninjago, 2019)** – poser, oprettet 29-12, ikke startet. Intet på lager til dem.
- **70669 Cole's Earth Driller (Ninjago, 2019)** – oprettet 29-12, ikke startet. På lager til sættet: figuren njo0508 (mangler hjelm 98128, horn 11437 og hagebeskytter 98129) → "Brug fra lager".
- **Counterparts og extras er med i alle sæt i 261221** (rettet 27-12 i lister og sorteringsark, læst tilbage uden afvigelser, tællinger bevaret).
  Antagelse: 75150, 15068 (4 af 7 talt) – 1 af de 4 er regnet som den med mærke (15068pb255). 75217: 4624c06 (4624 + dæk 87414) er IKKE samlet; hjul er talt 4/4, dæk 0/4, så de står hver for sig.
  10262: Diverse-pose slået til (extras + adskiller, 41 stk.+1); mærkedele ligger i den pose, vejledningen bruger dem i (3010pb341 pose 2, 15068pb447 pose 3, 6541pb01 pose 4, 14716pb004 pose 3+4).
- **Regel (Thomas 27-12):** counterparts og extras skal med i alle nye sæt fra start (se `sortering.md`). Startede sæt: slet aldrig talte rækker uden at flytte Fundet/✓ til den nye linje.

## Mulige sæt (spor pr. 26-12 – ingen af disse er bekræftet)
| Sæt | Spor | Kig efter |
|---|---|---|
| **76113** Spider-Man Bike Rescue | rød 47753 med net-mærkat + Carnage-ben 970c00pb0938 (også 76163/76173/76178/242216) | rød 98835, rød 18395, 2 stk. 35039, spindelvæv 36083 |
| **21168** The Warped Forest | hoved 19729pb037 + krop 973pb4247c01 | sandfarvet 3004 med øjne, 2 hoveder 73232pb01, 4 mørk turkise plader 6x6, 2 guldsværd 18787 |
| **75951** Grindelwald's Escape (2018) | hp167 + hp168 (begge kun i dette sæt) – 27-12 | sort Thestral 39652 med 2 vinger 38547, vognhjul 33212 ×2 og 4489b ×2, rødbrun 11301, sorte togdøre 4181/4182 |
| **60151** Dragster Transporter | cty0750 (kun dette sæt) | mørkeblå 50745, lysorange 13731 |
| 70621 / 70625 | njo0276 Rivett | tidsklinge: lysegrøn = 70621, mørkeblå = 70625 |
| 30585 / 60292 / 60308 | brandmand: 3626pb2147 + 973pb4114c01 + 970c00pb0160 | |
| 41190 / 41192 | elf045 flagermus | |
| 41038 / 41049 | 16674pb01 panda | |
| 6867 / 6868 / 6869 / 10721 | 970c00pb0172 Loki-ben | Lokis krop/hoved, Iron Man, Hawkeye, Thor, Black Widow |

min017 Alex er i 24 sæt (ikke 21168) og hjælper derfor ikke alene.
Uden sæt: hol209 Ice King (mangler hår) og hol210 Penguin Boy (Build-A-Minifigure fra LEGO-butik).
Hold øje med manglende hjelme: 24586 (Rivett), 15310pb02 (Imperial Gunner), 2446 hvid + visir 2447 (pilot); hår 87990 i Reddish Brown (cty0750).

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
1. Thomas sorterer videre på de 26 sæt i appen og sender flere figurer/dele med tryk.
2. Claude laver en samlet liste over de mest sandsynlige resterende sæt – ét sæt ad gangen.
3. Findes et sæt: Thomas sender BrickLink-teksten + værdi i € og æske/vejledning → sorteringsliste (sortering.md), linje i Indkøb under 261221, DB hvis det mangler. Spørg til versionen, hvis sættet findes i flere udgaver.
4. Hører dele på lageret til sættet: "Brug fra lager" i appen.
