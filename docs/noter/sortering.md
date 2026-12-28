# Lego: Sortering af dele (rene lister, billeder, "Sortér dele" i appen)

Læses kun, når der skal laves en ny sorteringsliste, eller når der sorteres dele. Hører under Lego (`lego.md`).

## Status og næste
- **Køb 261221:** 23 sæt sorteres i appen, status pr. sæt → `loese-dele.md`.
- **"Færdig – overfør til klargøring" (Sortér dele) er endnu ikke kørt på et rigtigt sæt** – tjek Indkøb (Sorteret/Komplet/Noter) bagefter.
- **Pak i poser ✅ testet hos Thomas 16-12** på 250000-7965 (overført til Indkøb række 894, tjekket). Lære: en figur, der mangler dele, lægges i en pose med note – ellers står hele figuren under "Missing".
  Næste for 7965: Thomas vælger (fotos, evt. køb af manglende dele/mærkater).
- **10262 og 10316 pakkes i poser** → `poser.md`.
- **250000-8036** Separatist Shuttle er startet i "250000 Sortering" (16-12). De 9 Star Wars-sæt (liste nedenfor) er oprettet i Indkøb under 250000 og i DB 16-12.
- Køb **261221**: 10262 og 10316 (begge brugte, i Indkøb, bilag B198/B199). **Mangler for 10316 (spørg Thomas):** følger original æske og vejledning med? Værdi i € (med kilde).
- Køb **261118** (8 sæt, 600 kr): Thomas sorterer i appen. 3845, 8079, 70731, 75135 startet i "261118 Sortering" (`CTS/Lager/261118/Sorteringslister`).
- Ikke bekræftet hos Thomas: navigation (v29), "Efter ✓: Hop til toppen | Bliv her" (v38), farvevalg + fast omskifter (v39).
- Mangler billeder ved et nyt sæt (set 27-12, 42095): de kommer i Drive efter starten af sættet; appen spørger kun én gang pr. app-start → luk appen helt og åbn igen.
- **App v47 (lagt ud 27-12, testet i testtilstand, ikke set hos Thomas endnu):** figurens dele ligger bag figuren i "Sortér dele"
  (knap "Vis dele (5) · 3 fundet"). Kendes på "(figurnr)" sidst i delens navn. Alle dele fundet med ✓ → figuren får selv ✓. "Alle" på figuren sætter alle dens dele.
  Mangler noget, kommer kun delene under "Missing" (en afkrydset figur gemmes aldrig med for lavt antal). Søgning/farve finder delene, også når figuren er lukket. "Pak i poser" er uændret.
- Idé (05-12, ikke aftalt – spørg Thomas): billeder af dele, der ikke kan hentes, står tomme til genindlæsning – appen kunne prøve igen + vise besked.
- Senere (ikke besluttet): SKU-sorteringsark slettes, når sættet er solgt; "Ny sorteringsliste" direkte i appen (indsæt BrickLink-tekst fra telefonen).

## Ren liste pr. sæt (fast, for altid, aldrig udfyldt)
Ét regneark pr. sæt i `CTS/Lego/Sorteringslister` (id `1PsC1QepXfrHJKbfdNQJYR9RGjY77y4IR`), navn "<setnr> <navn>" (sorteres efter nummer).
Fane **Liste**: A Item No (tekst) · B Beskrivelse (BrickLinks navn inkl. farve, uændret engelsk) · C Antal · D Type (Del/Minifigur) · E "BL farve-id" (tal) ·
F "Billede (Rebrickable)" = kort billedadresse, fx `parts/elements/306901.jpg` eller `sets/fig-003064/108485.jpg` (maskinrummet sætter
`https://cdn.rebrickable.com/media/` foran). Maskinrummet læser A–D til sortering og A, D, E, F til billeder.
Med: Regular Items (dele + minifigurer) og – på alle nye lister (Thomas 27-12) – **Counterparts og Extra Items**. **Ikke med:** Alternate Items.
  Counterparts (dele med klistermærke): **på grunddelens plads i listen, under samme farve** (Thomas 27-12; samlede dele står ved hoveddelen, fx hjul ved fælgen). Gælder alle lister i køb 261221 (flyttet 27-12). " (Counterpart)" sidst i beskrivelsen; antallet trækkes fra grunddelen (0 tilbage → linjen udgår), så intet tælles dobbelt.
  Billede af counterparts: med klistermærke, hele adressen i kolonne F: `https://img.bricklink.com/ItemImage/PN/<BL farve-id>/<item no>.png` (tjek hver adresse).
  42095 har numrene med stort PB (2723PB078), fordi appen gemmer billeder på enheden efter navn og ellers viste de gamle. Nye lister: almindeligt lille pb.
  Samlede dele som counterpart (fx vindue + glas 60592c01): trækkes fra begge grunddele, så stk.-summen bliver tilsvarende lavere.
  Extras: egne linjer nederst med " (Extra)" sidst i beskrivelsen (nr. + beskrivelse skal være unikt). Mangler en extra: ✓ uden tal = tæller ikke som mangel. Sum = "xx Parts" + extras.
  **Rækkefølge på nye lister som hos BrickLink (Thomas 27-12, først i 75199):** dele (med counterparts ved grunddelen) → hver minifigur med sine dele lige under → extras.
  Figurlinjen har Type Minifigur; dens dele har Type Del og figurens nr. sidst i beskrivelsen, fx " (sw0889)". Figurens inventory: fra Thomas (BrickLink) eller Rebrickable `minifigs/<fig>/parts/`.
  Mangler en figur dele: ✓ på figurlinjen uden tal, så kun de manglende dele kommer i "Missing" (ellers står både figur og dele der).
  Lister fra før 27-12 ændres ikke (undtagen køb 261221, rettet 27-12). Startet sæt: flyt Fundet/✓ til den nye linje, slet aldrig tællinger (`poser.md` → "Ret et startet sæt").
  "(inv)" fjernes fra numre; mærkatark er dele (farve 0).
- **Fast måde at hente en liste (testet 15-11 på computer):** BrickLink → sættets Inventory → klik **List** → Ctrl+A, Ctrl+C → indsæt i samtalen.
  Claude laver den rene liste og finder billederne. Ikke "Udskriv til PDF" (bliver billeder).
- **Talformat:** item-numre skrives med apostrof (tekst), ellers kan Sheets lave dem om (sket med Playmobil: "30 03 0600" blev en dato).
- **Lært 15-12:** (1) Kopieret BrickLink-tekst kan have et ekstra tal sidst på nogle linjer (fortløbende nr.) – det er IKKE antal; tjek altid summen mod "xx Parts".
  Tekst uden links (7676) går også: farve-id findes fra farvenavnet via `BL_FARVER`. (2) `parts/?bricklink_id=` kan give flere dele – vælg den med elementer
  i den rigtige farve (4623b → Rebrickable 88072, ikke 4623a, ellers sort billede). (3) Figurer matchet på navn kan ramme forkert (AT-AT Driver fik Snowtrooper,
  Stormtrooper fik Scout Trooper) – tjek hver figur mod sættets figurliste. (4) Arket skrives hurtigst med `pasteData` (tab-adskilt) efter kolonne A er sat til tekstformat.

### Lister der findes (id'er)
- **6080 Kings Castle** `1qOf7Ual_TOh5WetzWOK3UAsBGM6EfldnzHqY08p61LU` (99/627 + 6 slags figurer).
- **Køb 18-11 (8 sæt, stk.-tal tjekket mod BrickLink for alle):** 70735 Ronin R.E.X. `1sn_xdz7p9_y81KkvFnAworJ8Pf-XpXH1nXVMwiS4DlA` ·
  8639 Big Bentley Bust Out `1jL_FZEBC06i-T5m9DPAD1VxR8uTqA9iz483403SD20M` · 75135 Obi-Wan's Jedi Interceptor `1FpKUSSuHsPVt22FiHKGkbWT7Lou5nWetm4mtGFYHqYA` ·
  8079 Shadow Snapper `13sMA5n6K20A9XC9FlnwLk5-k6YLnYuIv8Uol0Gn5B2Y` · 70745 Anacondrai Crusher `1NKn-0WWkCHafOxMi67QD9Z5hNiOuHzeeQcpTKv205P0` ·
  3845 Wild Wool / Shave a Sheep `1HSE8LtN762lNHoR7PljWBViwkq2Kn8tD9yEPSnBLNHo` · 70783 Protector of Fire `1AUCc2siYoxLYSu0uleSp4QusVJLib8hbZ5V_c_9x6U8` ·
  70731 Jay Walker One `12Bm1ExD1QlQCfQkylJIU4Cp6yb8Is5wxlnQS9TlqPdk`.
- **7965 Millennium Falcon (06-12):** `1lsQ8J5bAZTLxk_jMoeoJeTAxCXBn8Mqgc-ylJwaiMH0` (228/1.229 + 6; rød 4623b har sort billede).
- **9 Star Wars-sæt (15-12, stk.-tal tjekket mod BrickLink):**
  7667 Imperial Dropship `1MxsJp8YrOJDql2DZ3ue27XTZpIx5M9f-mul3c_pvBEk` (65+4) · 7676 Republic Attack Gunship `1kiZk380Uxwtm23ubEut2PAqVgZTnPiX3L8D2hVhR6TI` (1.004+7) ·
  7749 Echo Base `1UZCOZuIbrNZMQAB9T6-YMvjWC-rZl90FdY8Tjke3fRY` (131+5) · 7914 Mandalorian Battle Pack `12IKEQOBPRLupk9PMyvCnxy_DG35Qe47_bZaxhbQjB9Y` (48+4) ·
  7957 Sith Nightspeeder `1z1eQktsvhGlHdwrEcdJnyjRizJA3BcnmCvtDFEei6uo` (202+3) · 8036 Separatist Shuttle `1vDVKOyOhmd2w3Vrx47xNWlsquiDSIIG5i0R7eIQSoZY` (237+5) ·
  8083 Rebel Trooper Battle Pack `1l3Ax_u-7zKInmzRMo0rMzNrqayLEoOzUoP3PAyCTTuQ` (57+4) · 8084 Snowtrooper Battle Pack `1etE5D6qNNRunbHl5JI4HLoll9vEpEOqULn1ZcOJG1kY` (58+4) ·
  9489 Endor Rebel Trooper & Imperial Trooper Battle Pack `1HomOqmD8PALqWiiqCHg2nMk5uYfqW97ZconOaaK1FwY` (61+4).
- **10262 James Bond Aston Martin DB5 (køb 261221, 21-12):** `1e5Ni2aM6-0aTNnPvx4tI9AMDlmDTuEYIk4RXFHGfOJU` (fra 27-12 med counterparts/extras: 354/1.328, ingen figurer). Lysegrå 4623b (række 170) peger på et foto af 4623a.
- **Køb 261221, løse dele (stk.-tal tjekket mod BrickLink; sum = BrickLinks antal − samlede dele + extras + figurdele):** 75217 Imperial Conveyex Transport `1oAe8TzsnCZ5ZCc1UqAGIJ71D8GWMQx3ErOUq0W37_8U` (+ 4 slags figurer; Han Solo uden billede) ·
  31093 Riverside Houseboat `1n4mvNV1-UfD5ayMrH5gFGrp-8zP5i6f85laan3lkw6c` (163 dele-linjer/395, + 2 figurer) ·
  75281 Anakin's Jedi Interceptor `1dVh2kxc-R7e3_YicxBJncNu-s7SrsItgNGj8ENCYAms` · 75150 Vader's TIE vs. A-Wing `1rX2OSIl8XB57eLaIPCy-LCTi6XPqczOunpmrx_Jwf3A` ·
  75038 Jedi Interceptor `1LaDByNkCFmEKBB-nqe36OZ4Ml5TTvLSYShWE8pdexfw` (80/215 + 2; ikke i brug, beholdt efter ønske).
  75199 General Grievous' Combat Speeder `1jnsaTDkI7-Avqu3RU8qpSl71M5J43LlAuJscC5anEOk` (85 dele-linjer/164, + 2 figurer) ·
  10745 Florida 500 Final Race `1mP5pjmijPT0CiUq92yZQdRICyUoQjd9uTFluWbbiuVE` (141 dele-linjer/248, + 5 figurer; hjul og dæk står kun som samlede hjul under counterparts;
  figurdele har Rebrickables navne, fordi BrickLink er spærret for Claude; Macks trailer = dele, der står i sættet hos Rebrickable, men ikke i BrickLinks liste) ·
  70601 Sky Shark `1zRtCTaj7ZvHmQgvQztx4rttTCly3CDtK_30q1aS7j4g` (140 dele-linjer/234, + 2 figurer) ·
  60177 Airshow Jet `1hasiRMgWhparVFlgXB5C6hf6J2p5cikNqIBwLyPHScA` (63 dele-linjer/89, + 1 figur) ·
  42046 Getaway Racer `14ex1Ta2YT1GGXPz7LnEa77hutzGezUN-uHUnlFKV_jY` (57 linjer/172, ingen figurer) ·
  60107 Fire Ladder Truck `10AM8kS-3xHcecPm6ZU-2E9gqQ4u9lBgKg41BVjWe85Q` (112 dele-linjer/215, + 2 figurer; spillet står kun som 4209c09 med snor, 4209c01 uden snor er udeladt) ·
  60179 Ambulance Helicopter `18a-ILBhlxtRT5tnip5PPjeHCP5x3kcWFRqGKusTLE90` (116 dele-linjer/196, + 3 figurer) ·
  42095 Remote-Controlled Stunt Racer `1W4mVQnc_ngPi5gah5Q8PrMgeAU6K7SAtwcGT4Mv_JQs` (91 linjer/332, ingen figurer). **Uden poser** (Thomas 27-12): manualen har ingen posenumre.
  42057 Ultralight Helicopter `1jgt7GE3mnSg_UqVXqf5POKQuV1OYQ4z-F54poWuynzw` (86 linjer/202, ingen figurer) ·
  70652 Stormbringer `1vTcjTK7GAOElmGL4NLHamWwCkQscWG7l0wJosSlSTcs` (204 dele-linjer/512, + 4 figurer) ·
  60139 Mobile Command Center `1BCGyWMUZiSD1rbLONcjr3gVZ6luHiKMHCI1-Y1qZF24` (204 dele-linjer/375, + 4 figurer) ·
  60172 Dirt Road Pursuit `1RgAvdSHJ5F8FOP_G9vZq1wNyoQrlvzMFPgVXaIJF6QI` (154 dele-linjer/302, + 3 figurer) ·
  60178 Speed Record Car `1vRucLjK7hgeTaC-0Gcwtp1QAIt_O1ZdSlTv9x-YLD5U` (50 dele-linjer/78, + 1 figur) ·
  70685 Spinjitzu Burst Cole `16xoh138D9_eiZ69pflisDJH9y4KBMiQ57bH0zX2AJQs` (34 dele-linjer/50, + 1 figur) ·
  75239 Action Battle Hoth Generator Attack `1rcMsOZV37lfjim1bZ_Q4HGI8VltZQv4Zg0ihyyJ0_g0` (110 dele-linjer/244, + 2 figurer) ·
  10715 Bricks on a Roll `1AujLZ7Oj6YBJT9HQvo_tOhQeOufnqXGLrk7ZdxuaqqA` (160 linjer/430, ingen figurer) ·
  71382 Piranha Plant Puzzling Challenge `1CM1UWJkPI4GdDZ5uCdJ-DEHkI0FNu97waEMah4kRHEM` (83 dele-linjer/274, + 3 figurer på 2 linjer) ·
  60242 Police Highway Arrest `1hV-2ZJeRf04ZpkOMh0lRKdWUvMJSpk8rcGw4RW7YEjk` (108 dele-linjer/186, + 2 figurer) ·
  71360 Adventures with Mario `16zfgg_mReYyxGk459-LJpaId1cP8N30sUDyzJN4bP4Y` (129 dele-linjer/246, + 3 figurer).
  Super Mario-figurer er bygget af klodser og står ikke i sættets BrickLink-liste: delene er fra Rebrickable (71382: fig-012257 × 2, fig-012255; 71360: fig-012200, fig-012239, fig-012208; passer med forskellen mellem sættets dele hos Rebrickable og BrickLink). Billede: `https://img.bricklink.com/ItemImage/MN/0/<nr>.png`.
  Motorcykler (60139, 60172): den samlede motorcykel (18895c02pb03 / 50860c11) er udeladt; skærm med mærkat, stel, styr og samlede hjul står hver for sig, så en manglende del kan ses.
  **Hurtig metode:** Rebrickable `sets/<nr>-1/parts/?page_size=1000` giver BL-numre, farver og billeder i ét kald → xlsx → Drive `create_file` (bliver til Google-ark).
- **Test (15-11):** `CTS/Lego/Sorteringslister/Test sortering` (`187NNroSbDSO3h_Bar5j3bEoGBEthKG1HzWGZiLuE__o`, fane Dele, række 14–118, SKU TEST-6080)
  + testside https://claude.ai/artifact/2fqHt1ppFSatTcd8XpMwKy (rød). Ikke testet mod arket af Thomas. Når testen er færdig, slettes testarket og testsiden.

## Billeder af dele (aftalt med Thomas 20-11; ✅ vises hos Thomas på iPad 20-11; mappen komplet: 674 billeder)
- Én fælles mappe `CTS/Lego/Sorteringslister/Billeder af dele/` (oprettes af maskinrummet), ét billede pr. del og farve: `<item no>-<BL farve-id>.jpg/png`,
  minifigurer `<nr>-MN.jpg`. Samme del i flere sæt = ét billede (ingen dubletter). Thomas tager ikke selv fotos af dele.
  Thomas vil IKKE have billeder inde i masterarkene (fylder) – mappen er nok. Ingen billeder hentes direkte fra BrickLink.
- **Claude finder billederne, når en ny sorteringsliste lægges ind** (Thomas' krav) og skriver adressen i kolonne F. Kilde = **Rebrickable**
  (img.bricklink.com afviser/omdirigerer). Rebrickable-API-nøglen ligger som netværkshemmelighed – bruges automatisk.
- **Fremgangsmåde** (scripts i scratchpad forsvinder – gør sådan igen): BL farve-id → Rebrickable farve via API `colors/` (external_ids BrickLink).
  BL item no → Rebrickable del via API `parts/?bricklink_id=<nr>`; billede: 1) `parts/elements/<element_id>.jpg` (element_id fra
  `cdn.rebrickable.com/media/downloads/elements.csv.gz`), 2) `parts/ldraw/<rb-farve>/<del>.png`, 3) API `parts/<del>/colors/<farve>/`,
  4) samme del i anden farve (API `parts/<del>/`). Minifigurer: API `sets/<setnr>-1/minifigs/` og navnematch. Tjek hver adresse: HTTP 200 **og at indholdet
  er et billede** (cdn giver nogle gange en "Not Found"-side med status 200 – fx 300551.jpg og 4274194.jpg 20-11). Rebrickable tillader ca. 1 API-kald/sek.
- Maskinrummet henter manglende billeder til mappen: hver nat sammen med noterne (`synkNoter`), når et sæt startes i "Sortér dele" (højst 40 sek.)
  og via menuen **CTS → Hent billeder af Lego-dele**. Kun én kørsel ad gangen; hver kørsel rydder dubletter og filer, der ikke er billeder;
  viser små beskeder nederst til højre. API-handlingen `lgBilleder` sender billederne til appen.
- Appen: "Sortér dele" viser billedet fra mappen (navn = item no + farve-id via `BL_FARVER`), gemmer det på enheden (virker uden net).
- **Farvenumre (BrickLink):** kilde = BrickLinks Color Guide, kopieret af Thomas 18-11 (176 farver, Modulex udeladt). Tabellen ligger i appen
  (`BL_FARVER` i js/app.js). Nye sæt kræver kun BrickLink-listen.

## Poser
"Pak i poser", posetal fra manualen og "ret et startet sæt" → **`poser.md`**.

## "Sortér dele" i appen
- Nyt køb / Lager → **Klargør** → blå knap **"Sortér dele i sættet →"** (status: ikke startet / x af y / sorteret ✓ / ingen liste).
  Første tryk kopierer sættets rene liste ind i købets ark **"<købsdato> Sortering"** i `CTS/Lager/<købsdato>/Sorteringslister/`
  (fane Dele: A SKU · B Item No · C Del · D Skal være · E Fundet · F ✓ · G Type · H Note). Sæt, der tilføjes købet senere, kommer med, når der trykkes
  "Sortér dele" på dem. Kræver net første gang (lgStart); derefter udbakke (lgGem). Kun nye sæt sorteres.
  Ingen ren liste → besked "kopiér listen fra BrickLink og sæt den ind i samtalen".
- +/−/talfelt, søg, note, kamera-ikon → `<SKU>-<ITEMNO>-<DEL>.NN.jpg` i Sorteringslister-mappen. Samme item no i flere farver holdes adskilt
  (nøgle = SKU + item no + beskrivelse). "Alle sæt"/"Alle SKU" er kun visning; sortering og noter kun under ét valgt sæt/SKU.
- **✓-regel (Thomas 15-11):** + sætter ikke kryds selv. Når Fundet = Skal være, lyser fluebenet grønt omrids ("klar"). Først når Thomas trykker ✓,
  bliver det grønt = færdig. ✓ kan også trykkes, når der mangler dele: så er delen færdig, og manglen (Skal−Fundet) er selve noten.
  Efter ✓ ryddes søgefeltet, og markøren springer op i det.
- **Hurtig-knapper (✅ Thomas 22-11, til sæt i nye/uåbnede poser):** "Alt i orden – kryds resten af (N)" over listen: alle dele uden kryds får
  Fundet = Skal være + ✓ (API `lgGemAlle`, kolonne E:F; afkrydsede dele og noter røres ikke; virker offline). Gælder HELE sættet, også når en farve er valgt.
  "Alle" ved hver del: Fundet = Skal være og ✓ i ét tryk.
- **Navigation:** stor knap "← Tilbage til klargøring – <SKU>" over søgefeltet og nederst. Omskifter **"Efter ✓: Hop til toppen | Bliv her"**
  (fast øverst ved rulning; huskes på enheden `cts.lgHop`). **Farvevalg** (rullemenu "Alle farver / <farve> (antal)", via `BL_NAVNE`;
  Minifigurer og "Uden farve" sidst; nulstilles ved skift af sæt).
- **"Færdig – overfør til klargøring"** (når alle ✓): viser først teksten → Overfør: Indkøb **Sorteret ✓**, **Komplet** ✓ hvis intet mangler,
  og tilføjer til **Noter** (eksisterende noter bevares): `Missing: 1 x Black Brick 1 x 2 (3004)` + linje med del-noter. Tomt Fundet = ikke talt.
- Noter på sættet: Klargør → rul ned til **Noter** (Indkøb kolonne Q); Ret (sætnr./OVP/værdi) via "Ret" ved SKU øverst på Klargør.
- Tests: `tests/sortering.test.js`, `tests/lgs-e2e.js`, `tests/lgs-alle-e2e.js`, `tests/lgs-figur-e2e.js`.
