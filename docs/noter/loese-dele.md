# Lego: Løse dele (lager over dele og figurer)

Aftalt med Thomas 25-12-2026. Status: app **v46** + maskinrum **2.12.0** er på plads hos Thomas. ✅ Testet hos Thomas: "Læg på lager" og **"Brug fra lager"** (26-12: Chewbacca og 3710; lager, log og sorteringsark passede).
**Ikke prøvet på rigtige data:** ændring af stand, offline.

På lager pr. 27-12: række 3–49 (linjer med antal 0 er brugt i sæt). Fanen er facit.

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
- **42095 Remote-Controlled Stunt Racer (2019):** oprettet 27-12 (€53, uden æske og vejledning); sorteringsliste klar, sortering ikke startet.
- 75038 blev oprettet ved en fejl og er slettet igen i Indkøb og sorteringsarket; listen og DB-linjen er beholdt.

- **31093 Riverside Houseboat (2019):** sorteringsliste lavet 27-12. Mangler i Indkøb/DB: venter på Thomas (værdi i €, æske, vejledning, køb 261221?). twn362 ligger på lager uden hår ("Brug fra lager").
- **75281, counterparts:** BrickLink-tekst modtaget 27-12: 85984pb269 ×1, 22385pb196 ×2, 98138pb171 ×1, x1435pb025 ×4 (BL-billeder findes; 10 extras). Alle fire grunddele er talt fulde; venter på svar om, hvor mange der har klistermærke.
- **75217, counterparts:** BrickLink-tekst modtaget 27-12: 15403c01 ×2 (15403+15392), 13971c01 ×6 (13971+61254), 4624c06 ×4 (4624+87414), 26603pb360a ×2, 26603pb360b ×2 (grunddel 5), 10202pb044L ×1, 10202pb044R ×1, 6205pb013 ×2, 3678bpb125 ×2.
  Extras (17): 48729b, 53585, 3873 ×3, 2780 sort, 4274 blå, 15392, 54200 mørkegrå, 4073 flat silver, 18654 lysegrå, 4624, 4073 rød, 54200 trans-brun, 3024 trans-rød, 4073 trans-rød, 64567 hvid.
- **75150, counterparts (17, alle ×1):** BrickLink-tekst modtaget 27-12: 85984pb327 (mørkegrå), 47753pb114 (mørkegrøn), lysegrå: 95188pb33L/R, 15068pb255, 93606pb141L/R, 93606pb140L/R, 23930pb009L/R, 6636pb288L/R, 3068pb1811, 6179pb177, 50955pb051, 50956pb051.
  Extras (22): 19917, 2780 sort ×2, 3070 sort, 4274 blå, 4073 bright pink, 3024 mørkegrå, 54200 mørkegrøn, 54200 dark tan, 3024 lysegrå, 54200 lysegrå, 4265c lysegrå, 3070 lysegrå, 64567 metallic silver, 3713 rød, 4073 trans-rød, 54200 trans-rød, 98138 trans-rød, 3024 trans-gul, 98138 trans-gul, 85861 gul, 4265c gul. (Hele teksterne står i samtalen 27-12.)
- **10262, counterparts:** BrickLink-tekst modtaget 27-12: 14716pb004 ×2, 3937c14 ×4 (3937+3938), 11203pb090, 56145c05 ×4 (56145+15413), 3010pb341, 85984pb385, 15068pb447, 6541pb01 (lysegrå), 87552pb095L/R, 6267pb04 (trans-brun; begge talt – spørg om mærke). Extras 39 linjer/41 stk. (se samtalen).
  **Pakkes i 4 poser:** nr. + beskrivelse er nøgle i "Poser" og "Poser plan", så begge faner skal rettes samtidig med "Dele".
- **10316, counterparts:** BrickLink-tekst modtaget 27-12, stemmer med listen (893 slags/6.074 + 21 figurer, 0 afvigelser). Kun figurerne er talt, så intet at spørge om. Extras 92 linjer/120 stk. Counterparts (17/22, alle billeder findes):
  30292pb066, 1751pb008, 1751pb009, 66857pb052, 65066pb11, 60474c01 (60474+61485), 3937c05 ×4 (3937+3938), 3830c01 ×2 (3830+3831), 4738ac01 (4738a+4739a), 24093pb066 (rødbrun), 59349pb329, 3069pb1192, 3068pb2293, 3068pb2295, 26603pb356 (alle tan), 3068pb2294 (hvid), 87079pb1315 ×2 (gulgrøn). Beskrivelser: samtalen 27-12.
  Pose for grunddelene slås op i "Poser plan"; 60474 (pose 40) og 61485 (pose 31+32) ligger i hver sin pose – 60474c01 kan ikke samles i én pose.
- **Counterparts (Thomas 27-12):** skal også ind i alle startede sæt i købet: 75217, 75281, 75150, 10262 og 10316 (alle har mærkatark; 42095 er lavet). Thomas indsætter BrickLink-teksten for hvert sæt. De er talt delvist: rækkerne må IKKE slettes; linjer lægges til,
  grunddelens Skal sættes ned, og Fundet/✓ bevares (er grunddelen talt, spørg hvor mange der har mærke). Nye rækker til 75217/75281/75150 kan stå nederst i "Dele". Gælder også 10262 og 10316 (mærkatark 10262stk01, 10316stk01/02; begge er startet, 10262 er langt) – de har poseplan, så tjek "Poser plan"/"Poser" først.

## Mulige sæt (spor pr. 26-12 – ingen af disse er bekræftet)
| Sæt | Spor | Kig efter |
|---|---|---|
| **10745** Florida 500 Race Final (Cars) | røde paneler 60581pb088R/089R/090R + Guido (3004pb159, 3678bpb103; også i 10732) | samme paneler spejlvendt (L), Piston Cup-/Rust-eze-paneler, rødt flag 6x4 med 95, rød trailerbund 30836 |
| **60177** Airshow Jet | cty0841 (kun dette sæt) + 2 af 3 mørkeblå haler 6239 | den sidste hale, brun rude 23448, røde vinger 50304/50305 |
| **70652** Stormbringer | drageøjne 3010pb241R/L, hoved 3626pb2210 (kun her og i 891950), krop 973pb3257c01, maske 15619 | 4 mørkeblå 24204, 2 lysorange 43713 |
| **76113** Spider-Man Bike Rescue | rød 47753 med net-mærkat + Carnage-ben 970c00pb0938 (også 76163/76173/76178/242216) | rød 98835, rød 18395, 2 stk. 35039, spindelvæv 36083 |
| **70669** Cole's Earth Driller | njo0508 (kun dette sæt) | guld borespids 64713, 24593pb05, 98137 |
| **60179** (mærkat på gul hale 6239) | gul hale | gul 87613, 87612, limegrønt snowboard 18746 |
| **21168** The Warped Forest | hoved 19729pb037 + krop 973pb4247c01 | sandfarvet 3004 med øjne, 2 hoveder 73232pb01, 4 mørk turkise plader 6x6, 2 guldsværd 18787 |
| **75951** Grindelwald's Escape (2018) | hp167 + hp168 (begge kun i dette sæt) – 27-12 | sort Thestral 39652 med 2 vinger 38547, vognhjul 33212 ×2 og 4489b ×2, rødbrun 11301, sorte togdøre 4181/4182 |
| **75239** Action Battle Hoth Generator Attack (2019) | sw1008 (kun dette sæt) + sw1009 – 27-12 | hvide runde fliser 14769 med blåt oprørs- og rødt imperielogo, hvid 24593, 2 affyringsramper 57796, 4 pile 57028c01 |
| **60151** Dragster Transporter | cty0750 (kun dette sæt) | mørkeblå 50745, lysorange 13731 |
| 70621 / 70625 | njo0276 Rivett | tidsklinge: lysegrøn = 70621, mørkeblå = 70625 |
| 75040 / 75199 / 75286 | Grievous-krop 87566pb02 + hoved 87567pb02 | |
| 30585 / 60292 / 60308 | brandmand: 3626pb2147 + 973pb4114c01 + 970c00pb0160 | |
| 40175 / 60136 / 60139 / 60241 / 60277 / 952016 | politi: 3626pb0857 + 973pb2600c01 + mørkeblå 970c00 | |
| 41190 / 41192 | elf045 flagermus | |
| 41038 / 41049 | 16674pb01 panda | |
| 6867 / 6868 / 6869 / 10721 | 970c00pb0172 Loki-ben | Lokis krop/hoved, Iron Man, Hawkeye, Thor, Black Widow |

min017 Alex er i 24 sæt (ikke 21168) og hjælper derfor ikke alene.
Uden sæt: hol209 Ice King (mangler hår) og hol210 Penguin Boy (Build-A-Minifigure fra LEGO-butik).
Hold øje med manglende hjelme: 24586 (Rivett), 15310pb02 (Imperial Gunner), 2446 hvid + visir 2447 (pilot); hår 87990 i Medium Nougat (twn362) og Reddish Brown (cty0750).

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
1. Thomas sorterer videre på 75217, 75281 og 75150 i appen og sender flere figurer/dele med tryk.
2. Claude laver en samlet liste over de mest sandsynlige resterende sæt – ét sæt ad gangen.
3. Findes et sæt: Thomas sender BrickLink-teksten + værdi i € og æske/vejledning → sorteringsliste (sortering.md), linje i Indkøb under 261221, DB hvis det mangler. Spørg til versionen, hvis sættet findes i flere udgaver.
4. Hører dele på lageret til sættet: "Brug fra lager" i appen.
