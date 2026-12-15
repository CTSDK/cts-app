# Område: Lego (CTS-appen + regnearket cts-app)

Status pr. 08-12-2026: app **v42** (fotos "ikke sendt" + Redigér alle + Send alle; v41 ✅ Thomas 08-12, v42 ikke set endnu) + maskinrum **2.7.0**. Tidligere: app v37 (v35 fotos ✅ Thomas "det virker"; v36 = Playmobil fjernet; v37 = rettelse i beskæring, lagt ud 04-12 – ikke set hos Thomas endnu). v28/v29 (Lego-sortering) ✅. v25 (købsdato-vælger i Lager) ikke testet hos Thomas. Beskriver hvordan det ER nu. Brugervejledning: `docs/GUIDE.md`.

## Arkitektur
- **App:** statisk webapp i roden (`index.html`, `css/`, `js/`) på GitHub Pages: https://ctsdk.github.io/cts-app/ (testtilstand `?mock=1`).
  Hjemmeskærms-app på iPhone (iOS 27.2). ✅ Også installeret og testet 20-11 på **iPad** (Safari → Føj til hjemmeskærm) og **computer**
  (ASUS, Chrome/Edge → Installér): virker uden ny kode; første åbning på ny enhed skal hente alt, før Lager virker. Bredt layout ikke nødvendigt
  (Thomas 20-11). Find computer-appen igen (ikke tjekket – Googles hjælpeside kunne ikke åbnes): Windows-knap → skriv CTS, eller chrome://apps; højreklik på ikonet → Fastgør til proceslinjen. Fotos tages kun med telefonen; computeren bruges til almindeligt arbejde. Offline: service worker (`sw.js`), lokal kopi + udbakke i IndexedDB (`js/lokal.js`, `js/data.js`).
  Cache-version i `sw.js` (CACHE + listen FILER) og `?v=` i index.html hæves ved hver app-ændring (nu **v37**, lagt ud 04-12; versionen står nederst under Mere). Efter udlægning kan GitHub Pages' cache give gammel version i ca. 10 min (ikke tjekket). v25 (Lager: vælger "Alle købsdatoer") ikke testet hos Thomas.
- **Maskinrum:** Google Apps Script bundet til regnearket **cts-app** (Drive-mappen `CTS`). Kode: `apps-script/Code.gs`, version i `VERSION` (nu **2.7.0** ✅ hos Thomas 04-12; **2.7.1** (Bilag-kontrol) ✅ indkopieret og testet 15-12 (kode på grenen `claude/happy-fermi-ruq1v2`, ikke main endnu); Udgifter/Skat/Kontoplan/Bilagsplan ligger i økonomi-arket – se okonomi.md).
  Webapp "Udfør som: Mig", adgang "Alle"; alle kald kræver API-nøgle (Script Properties).
- **Faste kodetrin (altid sådan):** (1) åbn https://raw.githubusercontent.com/CTSDK/cts-app/main/apps-script/Code.gs, (2) Ctrl+Shift+R og tjek versionen,
  (3) Ctrl+A → Ctrl+C → Apps Script → Ctrl+A → Ctrl+V → Ctrl+S, (4) Implementer → Administrer implementeringer → blyanten → Ny version → Implementer,
  (5) evt. test. Menuændringer kræver kun gem. Send ikke filer i stedet.
- **App-opdatering hos Thomas:** luk appen helt og åbn igen, to gange.
- **Sletning af hjemmeskærms-appen sletter appens lager** (adresse/nøgle + udbakke). Tjek "Alt er sendt" under Mere først.
  Adresse: Implementer → Administrer implementeringer (webapp-URL, slutter på /exec). Nøgle: CTS → Vis API-nøgle.
- **Drive:** `CTS/Lager/<købsdato>/<SKU>.NN.jpg` (én mappe pr. køb). Maskinrummet finder `Lager` ved siden af regnearket
  → **flyt ikke regnearket** uden kodeændring. `CTS/Import-fotos/_Ikke matchet` (id `10hAXFRmL3Jr6PgoJzOMXHB5j2fSTi6LR`) = 575 gamle fotos, Thomas sorterer selv.
  Logo: Drive-mappe `Logo` (zip med 4 SVG). Noter-kopi: `CTS/Noter`.
- **Formler i Sheets** ligger i overskriftsrækken som `LET(... INDIRECT("'Fane'!X3:X") ...)` (tåler rækkeindsættelse).
  Skriv formler mens arket er `en_US` (`medEngelsk_`); SUMIFS udvider ikke i ARRAYFORMULA (brug MAP+SUMIFS); LET-navne må ikke ligne celler;
  tekst som "7236-2" skrives med apostrof (`tekst_`).
- **Tests:** `node tests/version.test.js` (versionsnumre), `node tests/beregn.test.js`, `tests/listing.test.js`, `tests/sortering.test.js`, `tests/fragtbilag.test.js`; Playwright (server: `python3 -m http.server 8765`):
  `tests/e2e.js`, `tests/stortkoeb.js`, `tests/forbindelse.js`, `tests/tilfoejdb.js`, `tests/retro-e2e.js`, `tests/beskaer-e2e.js` (beskæring, v37), `tests/lgs-e2e.js`, `tests/lgs-alle-e2e.js` (v28/v29-knapperne), `tests/nyt-e2e.js` (Nyt LEGO, mock), `tests/fotos-e2e.js` (fotos v35, mock).
  **Maskinrum direkte:** `node tests/nytkoeb-gs.test.js` (kører `nytKoeb_` fra Code.gs med opdigtede data), `node tests/fotos-gs.test.js` (fotofunktionerne 2.7.0). Lært 01-12: mock-tests afprøver IKKE Code.gs – en ændring i maskinrummet skal testes sådan.
  ✅ 04-12: alle tests grønne. Rettet: retro.test (versionstjek), e2e/tilfoejdb (Nyt køb-valget fra v34) og en ægte fejl i beskæringen
  (fladen kunne måles som 0×0 → "canvas … width or height of 0"; v37 venter og bruger ellers hele billedet). e2e kørt 30 gange i træk uden fejl.

## Regnearket cts-app
- **Indkøb:** A SKU, B Købsdato, C Set nr., D Navn, E Værdi €, F Købspris, G Salg for, H OVP, I Sorteret, J Fotos, K Klar, L Stand, M Platform,
  N Lagerstatus, O Salgsdato, P Salgspris, Q Noter, R Værdikilde, S Vejledning, T Komplet, U Fast købspris, V Foto-SKU, W Listet. Data fra række 3.
  A, D, F, N er formler. SKU = ÅÅMMDD-setnr (+ -a/-b ved ens sæt i samme køb).
- **Indkøbslog:** A dato, B pris, C skattepligt, D noter, E–L formler, M mappe-id.
- **Salg 2025/2026:** data fra række 4. **DB:** A Lego number, B navn, C tema, D undertema, E år, F "Tilføjet i appen <dato>". Header række 2.
- **Nyt LEGO køb** og **Nyt LEGO lager** (fra 27-11) – se afsnittet "Nyt LEGO".
- Også: Lager, DB Salgspriser, eBay-afstemning, Kontrol, Foto-import, Ikke matchet. (Udgifter, Skat, Kontoplan → CTS Økonomi 08-11.)

## App-struktur
Hjem = områdevalg (Lego · Retro Design · Økonomi) – testet på iPhone 07-11. Lego-forsiden (`#v-forside`): Nyt køb, Lager, Registrér salg, Databaser (senere).
Menubjælken: Hjem (områdevalg) · Nyt køb · Lager · Salg · Mere.

## Funktioner – testet hos Thomas
Nyt køb (3 sider) + købsprisfordeling · klargøring med live-kamera + fri beskæring · Lager med søgning, tema-felt, filtre, nummerorden,
solgte sæt skjult · store køb (>12 sæt) med søgefelt · offline + udbakke · import fra Excel (5232/5232) · listings (Google Doc pr. køb + Kopiér) ·
Registrér salg (rigtigt salg 251009-6041) · Tilføj sæt og Ret i et køb · Tilføj sæt til DB (10367) · menubjælke · logo og app-ikon.

**Ikke testet hos Thomas endnu:** **Fjern** et sæt fra et køb · **Lager: købsdato-vælger** (app v25, 20-11: vælg de 6 cifre fra SKU, fx 261028 → kun det køb vises; nyeste øverst, 250000 nederst).

## Regler og beslutninger (Thomas)
- **Købspriser er dynamiske** – ingen låsning, heller ikke ved salg. Tages op igen, når CTS får CVR-nummer.
- **Åbent/lukket køb:** åbent indtil alle sæt er klar eller solgt; åbent køb kan tilføjes/rettes/fjernes; lukket kan genåbnes med bekræftelse.
- **Batch 250000** (privat/familiens LEGO, pris 0, Skattepligt Nej) er altid åben; ingen værdi kræves.
- **Nummerorden** efter sætnummer i køb og Lager. **Solgte sæt vises ikke i Lager.**
- **Fotos:** 3000 px / JPG 92 % (v16, 07-11); live-kameraet beder om 4032×3024 og viser den faktiske opløsning under billedet. ✅ Testet 07-11: Thomas synes kvaliteten er fin (opløsningstallet ikke noteret).
- **DB:** ukendte sæt tilføjes fra appen ("Tilføj til DB"; "-1" fjernes; tema-forslag). Rettelse af eksisterende DB-rækker: senere opgave.
- **Ingen opslag hos BrickLink/eBay** – al data fra egne databaser (Rebrickable-skærmbilleder fra Thomas er ok som kilde).
- **Pause fra eBay**, indtil alt er rigtigt.

## Listings (Google Doc "<købsdato> Listings" i købsmappen)
Kun fakta, ingen AI. Noter oversættes med Google Oversæt; "Sort: …" og [tekst i firkantede parenteser] udelades; antal dele/figurer udelades.
- **Titel:** `LEGO {Tema} {Setnr} {Navn} ({År}) [Vintage hvis ≥20 år] [OVP hvis æske] [komplett hvis komplet]` – aldrig "ohne OVP"/"unvollständig".
- **Zustand:** "🇩🇪 {betegnelse}, siehe Fotos und Beschreibung. [Komplett.] [Original-Verpackung (OVP) vorhanden (æske-note).] [Anleitung vorhanden.] [Hinweis: …]"
  + tom linje + "🇬🇧 …". Betegnelser: 10 Neuwertig/Like new, 8–9 Sehr gut (SG)/Very good (SG), 6–7 Gut (G)/Good (G), 4–5 Akzeptabel/Acceptable,
  1–3 Stark gebraucht/Heavily used. Kun det positive. "Æske: …" i Noter → parentes efter OVP.
- **Beskrivelse:** ">>> English description below <<<", DE-tekst, "---", EN-tekst. Stand-vendinger: 10 neuwertig, 9 sehr gut, 8 sehr guter gebrauchter Zustand,
  7 guter, altersgerechter Zustand, 6 gebrauchter Zustand mit leichten Spuren, 5 deutliche Gebrauchsspuren, 1–4 starke Gebrauchsspuren.
  "manual" → "building instructions". Thomas' eksempel er test i `tests/listing.test.js`.
- Vejledning/Komplet er false for alle importerede sæt – Thomas krydser af ved gennemgang.

## Sortering af dele (i appen siden v23 ✅ 15-11; billeder af dele v27 ✅ 20-11)
Samme måde som Playmobil (antal, −/+, ✓, note pr. del) – til sidst **inde i CTS-appen**.
- **Ren liste pr. sæt (fast, for altid, aldrig udfyldt):** ét regneark pr. sæt i `CTS/Lego/Sorteringslister` (id `1PsC1QepXfrHJKbfdNQJYR9RGjY77y4IR`),
  navn "<setnr> <navn>" (sorteres efter nummer). Fane **Liste**: A Item No (tekst) · B Beskrivelse (BrickLinks navn inkl. farve, uændret engelsk) · C Antal · D Type (Del/Minifigur).
  Med: Regular Items (dele + minifigurer som hele figurer). **Ikke med:** Counterparts og Alternate Items.
  - **6080 Kings Castle** `1qOf7Ual_TOh5WetzWOK3UAsBGM6EfldnzHqY08p61LU`: 99 dele (627 stk.) + 6 minifigurer (12). Tjekket mod BrickLinks Summary og mod Thomas' kopierede tekst (105/105 ens).
  - **Køb 18-11 (8 sæt, lavet 18-11, stk.-tal tjekket mod BrickLink for alle):** 70735 Ronin R.E.X. `1sn_xdz7p9_y81KkvFnAworJ8Pf-XpXH1nXVMwiS4DlA` ·
    8639 Big Bentley Bust Out `1jL_FZEBC06i-T5m9DPAD1VxR8uTqA9iz483403SD20M` · 75135 Obi-Wan's Jedi Interceptor `1FpKUSSuHsPVt22FiHKGkbWT7Lou5nWetm4mtGFYHqYA` ·
    8079 Shadow Snapper `13sMA5n6K20A9XC9FlnwLk5-k6YLnYuIv8Uol0Gn5B2Y` · 70745 Anacondrai Crusher `1NKn-0WWkCHafOxMi67QD9Z5hNiOuHzeeQcpTKv205P0` ·
    3845 Wild Wool / Shave a Sheep `1HSE8LtN762lNHoR7PljWBViwkq2Kn8tD9yEPSnBLNHo` · 70783 Protector of Fire `1AUCc2siYoxLYSu0uleSp4QusVJLib8hbZ5V_c_9x6U8` ·
    70731 Jay Walker One `12Bm1ExD1QlQCfQkylJIU4Cp6yb8Is5wxlnQS9TlqPdk`.
  - **Kolonner E og F (fra 20-11):** E "BL farve-id" (tal) · F "Billede (Rebrickable)" = kort billedadresse, fx `parts/elements/306901.jpg`
    eller `sets/fig-003064/108485.jpg` (maskinrummet sætter `https://cdn.rebrickable.com/media/` foran). Maskinrummet læser A–D til sortering og A, D, E, F til billeder.
    "(inv)" fjernes fra numre; mærkatark er dele (farve 0). (IMAGE-formlen fra 18-11 er fjernet.)
- **Billeder af dele (aftalt med Thomas 20-11; app v27 + maskinrum 2.5.x, ✅ vises hos Thomas på iPad 20-11; mappen komplet: 674 billeder):**
  - Én fælles mappe `CTS/Lego/Sorteringslister/Billeder af dele/` (oprettes af maskinrummet), ét billede pr. del og farve: `<item no>-<BL farve-id>.jpg/png`,
    minifigurer `<nr>-MN.jpg`. Samme del i flere sæt = ét billede (ingen dubletter). Thomas tager ikke selv fotos af dele.
  - **Claude finder billederne, når en ny sorteringsliste lægges ind** (Thomas' krav) og skriver adressen i kolonne F. Kilde = **Rebrickable**
    (BrickLink var nede 20-11; img.bricklink.com afviser/omdirigerer). Netværk: rebrickable.com, cdn.rebrickable.com, img.bricklink.com er tilladt i
    miljøet "Default" (20-11), og Rebrickable-API-nøglen ligger som netværkshemmelighed (Thomas, 20-11) – bruges automatisk.
  - Fremgangsmåde (scripts i scratchpad forsvinder – gør sådan igen): BL farve-id → Rebrickable farve via API `colors/` (external_ids BrickLink);
    BL item no → Rebrickable del via API `parts/?bricklink_id=<nr>`; billede: 1) `parts/elements/<element_id>.jpg` (element_id fra
    `cdn.rebrickable.com/media/downloads/elements.csv.gz`), 2) `parts/ldraw/<rb-farve>/<del>.png`, 3) API `parts/<del>/colors/<farve>/`,
    4) samme del i anden farve (API `parts/<del>/`). Minifigurer: API `sets/<setnr>-1/minifigs/` og navnematch. Tjek hver adresse: HTTP 200 **og at indholdet er et billede** (Rebrickable sender
    nogle gange en "Not Found"-side med status 200 – fx 300551.jpg og 4274194.jpg 20-11).
    Rebrickable tillader ca. 1 API-kald/sek.
  - 20-11 resultat for de 8 sæt: 711 af 720 dele med billede i rigtig farve, 3 i anden farve (58176 Trans-Bright Green/Trans-Red, 75135-mærkatark),
    tomme: 6 mærkatark + 44567u. Minifigurer: 13 af 20 (de 7 Cars-figurer i 8639 har intet billede hos Rebrickable).
  - Maskinrummet henter manglende billeder til mappen: hver nat sammen med noterne (`synkNoter`), når et sæt startes i "Sortér dele" (højst 40 sek.)
    og via menuen **CTS → Hent billeder af Lego-dele**. Kun én kørsel ad gangen; hver kørsel rydder dubletter og filer, der ikke er billeder (2.5.1),
    og viser små beskeder nederst til højre i stedet for OK-boks (2.5.2). API-handlingen `lgBilleder` sender billederne til appen.
  - App v27: "Sortér dele" viser billedet fra mappen (navn = item no + farve-id via `BL_FARVER`), gemmer det på enheden (virker uden net).
    Ingen billeder hentes direkte fra BrickLink. Thomas vil IKKE have billeder inde i masterarkene (fylder) – mappen er nok.
- **Farvenumre (BrickLink):** kilde = BrickLinks Color Guide, kopieret af Thomas 18-11 (176 farver, Modulex udeladt). Tabellen ligger i appen
  (`BL_FARVER` i js/app.js) og bruges til billednavnet. Nye sæt kræver kun BrickLink-listen (List → kopiér ind i samtalen).
- **Fast måde at hente en liste (testet 15-11 på computer):** BrickLink → sættets Inventory → klik **List** → Ctrl+A, Ctrl+C → indsæt i samtalen.
  Claude laver den rene liste og finder billederne (se ovenfor). Ikke "Udskriv til PDF" (bliver billeder).
- **Talformat:** item-numre skrives med apostrof (tekst), ellers kan Sheets lave dem om (sket med Playmobil: "30 03 0600" blev en dato).
- **I appen (v23 + maskinrum 2.4.0, bygget 15-11):** Nyt køb / Lager → **Klargør** → knap **"Sortér dele"** (viser status: ikke startet /
  x af y / sorteret ✓ / ingen liste). Første tryk kopierer sættets rene liste ind i købets ark **"<købsdato> Sortering"** i
  `CTS/Lager/<købsdato>/Sorteringslister/` (fane Dele: A SKU · B Item No · C Del · D Skal være · E Fundet · F ✓ · G Type · H Note). Sæt, der
  tilføjes købet senere, kommer med, når der trykkes "Sortér dele" på dem. Kræver net første gang (lgStart); derefter udbakke (lgGem).
  Samme regler som Playmobil (+/−/talfelt, ✓-regel, søg, note, kamera-ikon → `<SKU>-<ITEMNO>-<DEL>.NN.jpg` i Sorteringslister-mappen).
  Samme item no i flere farver holdes adskilt (nøgle = SKU + item no + beskrivelse).
  **"Færdig – overfør til klargøring"** (når alle ✓): viser først teksten → Overfør: Indkøb **Sorteret ✓**, **Komplet** ✓ hvis intet mangler,
  og tilføjer til **Noter** (eksisterende noter bevares): `Missing: 1 x Black Brick 1 x 2 (3004)` + linje med del-noter. Tomt Fundet = ikke talt.
  Ingen ren liste → besked "kopiér listen fra BrickLink og sæt den ind i samtalen". Kun nye sæt sorteres.
  Testet i browser (`tests/lgs-e2e.js`) og ✅ hos Thomas 15-11. **"Færdig – overfør" er endnu ikke bekræftet kørt på et rigtigt sæt** (tjek Indkøb bagefter).
  **Hurtig-knapper (app v28 + maskinrum 2.5.3, ✅ virker hos Thomas 22-11):** til sæt i nye/uåbnede poser.
  - **"Alt i orden – kryds resten af (N)"** over listen (kun når noget mangler kryds): bekræftelse → alle dele uden kryds får Fundet = Skal være og ✓
    i én omgang (API `lgGemAlle`, skriver kolonne E:F). Allerede afkrydsede dele og noter røres ikke. Virker offline (udbakke).
  - **"Alle"** ved hver del (efter −/+): Fundet = Skal være **og** ✓ i ét tryk; søgefeltet ryddes og får fokus (som ✓).
  - Ikke i Playmobil (Thomas 22-11: Playmobil fjernes fra appen, når den er færdig).
  **Navigation (app v29, lagt ud 22-11, testet i browser – ikke bekræftet hos Thomas):** stor knap "← Tilbage til klargøring – <SKU>" over søgefeltet
  og nederst under listen (den lille pil øverst findes stadig). På Klargør er knappen blå: "Sortér dele i sættet →" med "Tæl og kryds delene af · x af y afkrydset".
  Noter på sættet: Klargør → rul ned til **Noter** (Indkøb kolonne Q); Ret (sætnr./OVP/værdi) via "Ret" ved SKU øverst på Klargør.
  Købet **261118** (8 sæt, 600 kr): 3845, 8079, 70731, 75135 startet i "261118 Sortering" (`CTS/Lager/261118/Sorteringslister`). Testkøbet 261110 er slettet helt 20-11.
- **Senere (ikke besluttet):** SKU-sorteringsark slettes, når sættet er solgt; "Ny sorteringsliste" i appen (indsæt BrickLink-tekst fra telefonen).
- **Test (15-11):** `CTS/Lego/Sorteringslister/Test sortering` (`187NNroSbDSO3h_Bar5j3bEoGBEthKG1HzWGZiLuE__o`, fane Dele, række 14–118, SKU TEST-6080)
  + testside https://claude.ai/artifact/2fqHt1ppFSatTcd8XpMwKy (rød). Testet i browser med falske data; **ikke testet mod arket af Thomas endnu.**
  **✓-regel (Thomas 15-11, begge sider):** + sætter ikke kryds selv. Når Fundet = Skal være, lyser fluebenet grønt omrids ("klar").
  Først når Thomas trykker ✓, bliver det grønt = færdig. ✓ kan også trykkes, når der mangler dele: så er delen færdig, og manglen (Skal−Fundet)
  er selve noten – tom note = intet andet at notere. Efter ✓ ryddes søgefeltet, og markøren springer op i det, så næste nummer kan tastes.
  "Alle sæt"/"Alle SKU" er kun visning; sortering og noter kun under ét valgt sæt/SKU.
  Når testen er færdig, slettes testarket og testsiden.
- **Senere idé (ikke bygget):** "Ny sorteringsliste" direkte i appen (indsæt BrickLink-tekst fra telefonen); i dag kopieres listen ind i samtalen.

## Nyt LEGO – nye, forseglede sæt til videresalg (fra 27-11-2026)
Thomas køber sæt, der er ved at udgå (LEGO.com, BR, Proshop, ToySpace, tulli …) for at sælge dem, når butikkerne er tømt. Mål: mindst 30 % over vejl. pris.
- **Model (Thomas' ønske 27-11): ét lagernummer pr. sætnummer, `N-<sætnr>`** (fx N-21348), med antal på lager. Brugte sæt i Indkøb røres ikke.
- **Fane "Nyt LEGO køb"** (én række pr. ordrelinje): A Linje (K001…), B Købsdato ÅÅMMDD, C Butik, D Ordrenr., E Fakturanr., F Lagernr., G Sæt nr., H Navn, I Antal,
  J Stykpris og K Linjebeløb (**kun betalt i kroner**), L Fragt (andel), M Cashback, N Købspris i alt (=K+L−M+N(W)), O Købspris pr. stk (=N/I),
  P Insiderpoint **optjent**, Q Pointværdi optjent (=P×5/100), R Pris pr. stk efter optjente point (=(N−Q)/I), S Gave, T Bilagsnr, U Noter,
  **V Point brugt, W Betalt med point (DKK, =V×5/100)** (V/W fra 28-11, Thomas' ønske: to betalingsformer i hver sin kolonne). Række 1 har totaler.
  Maskinrummet (2.6.6, `nytKoeb_`) skriver A–W for køb fra appen, **mens arket står på en_US** (`medEngelsk_`, fra 2.6.5 – før gav W `#ERROR!` på det danske ark).
  ✅ Testet mod det rigtige ark 01-12 (K098–K104): N, O og W har formler, ingen fejl.
- **Fane "Nyt LEGO lager"** (én række pr. lagernummer, sorteret tema → sæt nr.): A Lagernr., B Sæt nr., C Navn, D Tema, E Undertema, F År, G Købt (SUMIF),
  H Solgt (COUNTIF i Salg 2026 på "N-xxx.*"), I På lager, J/K laveste/højeste købspris pr. stk, L Vejl. pris DKK, M Vejl. pris € (Brickset), N/O mål-salgspris (+30 %),
  P Anslået salgspris € (tom – Thomas), Q Udgår (Brickset), R Fotos (antal), S Noter/kilde. Formlerne skrives med `;` (arket er da_DK).
- **Regler (Thomas 27-11/28-11):** købspris = betalt i kroner + betalt med point − cashback (Visa Cashback 5 % på LEGO.com, beløbet fra mailen).
  Almindelige købsgaver (GWP, fx 40914/40918/40916/40912) = 0 kr. **Point-gaver og pointrabat (28-11):** værdien af de brugte point (V/W) er købsprisen
  (fx 2.400 point = 120 kr; Great Deku Tree 1.599,95 kr + 15.000 point = 2.349,95). Pointpriser fra Thomas' skærmbilleder af lego.com/pointhistorik.
  Proshop-faktura er ekskl. moms pr. linje → ×1,25. tulli-fragt 50 kr fordelt efter beløb. Insiderpoint = 1 point pr. kr × faktor (insider weekend 20.–22.11:
  4x på D&D/juletræ/Herredet, ellers 2x; Black Friday 26.–27.11: 1x + rabat). **100 point = 5 kr (Thomas' tal, ikke tjekket)**. Optjent pointværdi er kun oplysning.
  Skattemæssig behandling af point **ikke tjekket** – venter (Thomas 28-11); spørg revisor ved CVR. Thomas: point har værdi og er en del af økonomien. Mailtider er 1 time bagud → LEGO-ordrer kl. 23:xx hører til næste dag.
- **Salg (først købt, først solgt):** appen sælger lagernummeret; maskinrummet vælger ældste købslinje med sæt tilbage og skriver SKU `N-21348.K015` i Salg.
  Salg 2026 E (indkøbspris) slår op i "Nyt LEGO køb" via linje-id; N (skattepligtigt) = "Ja" for N-. (Formlerne rettet direkte i arket 27-11 + i Code.gs formlerSalg_.)
- **Indhold pr. 15-12:** 132 linjer (K001–K132), **204 sæt** (række 1: 86.331,12 kr), 77 lagernumre.
  **Rettet 15-12 (Thomas' ja):** K064 ToySpace 10367 = 0 stk (sendt retur, skadet under fragt; kreditnota −692 = B190; O66 `=IF(I66=0;"";N66/I66)` så MIN i lager ignorerer den);
  K001/K002 tulli: 20 % rabat for skadede kasser trukket fra (kreditnota DK26_00448 −248 = B191; K001 887,80, K002 739,20; gamle tal i U);
  K126 76470 ×2: faktura 1247668586 (979,92, B189) – restordren er leveret/faktureret 10-12.
  **Tilføjet 04-12 af Claude (mails videresendt af Thomas):** K105–K130 køb 261130 – LEGO.com 5 ordrer: T525003578, T525440589, T525539507, T525539956
  (hver 11387 Holiday House 949,95, cashback 47,49 – **restordre, ikke leveret/faktureret**) + T525542258 (76470 ×2 489,96, cashback 48,99 – faktureret 10-12, B189);
  gaver 30718/30719/40902 (0 kr) på alle 5 ordrer; T525539956 også 40795 Luke Skywalker 83,96 (faktura 1246960917, B184).
  Point-gaver: T525003578 6550800 Barracuda Seas 2.400 p, 6605178 Fish Tank 2.400 p (nr. fra kassen; Brickset 5009044/5009626), 40911 Mini Pokémon Center 2.500 p; T525440589 40786 2.250 p.
  Fakturaer modtaget: 1246960917 (B184), 1246960915 (T525542258, gaver 0 kr, B185), 1246960916 (T525539507, gaver 0 kr, B186).
  K130 Amazon.de 303-5407710-1063503: 40809 Festive Gingerbread House ×3 – €88,20 i alt, **ikke trukket → kronebeløb mangler** (levering 13-01–01-02).
  K131–K132 køb 261204 føtex: 76450 Book Nook: Hogwarts Express 518,54 kr hver (ordre 42116084/faktura 0913482765 = B187; 42116015/0913482772 = B188).
  Nye lagernumre: N-11387, N-30718 (nyt tema Creator), N-30719, N-40902, N-40911 (nyt tema Pokémon), N-6550800 Barracuda Seas,
  N-6605178 Fish Tank (lagernr. = nr. fra kassen, rettet 04-12; fotos kopieret til nye Drive-mapper, gamle mapper slettet af Thomas), N-40795, N-76470, N-40809, N-76450. Navn/år fra Rebrickable, tema/undertema/vejl. €/udgår fra Brickset (kilde i S). "Ikke meldt" = Brickset t.b.a.
  Pr. 01-12 var der 104 linjer, 171 sæt, 66 lagernumre; K098–K100 betalt med BR-mærker (76451, 76424 0 kr; 30724 9,60 kr) og K101–K104 **egen samling**
  (Købsdato 250000, ingen butik, 0 kr): 76934 ×3, 76920, 76935 ×2, 76917 ×2.
  Før 01-12: 97 linjer, 160 sæt, 59 lagernumre. Tilføjet 28-11 (til videresalg, Thomas): K093–K095 køb 260311 (T499812804, faktura 1242396252, B182:
  77092 Great Deku Tree, point-gave 40789 Flying Moon Car 2.500 point, GWP 40916; +1.600 point optjent) og K096–K097 køb 260707 (T501880732, faktura 1244279515,
  B183: 21350 Jaws ×2, GWP 40912; +2.080 point). Ingen cashback på dem. Nye lagernumre N-40916 (nyt tema Botanicals), N-21350, N-40789, N-40912, N-77092.
  Første indhold 27-11 (20.–27.11): LEGO.com 14 ordrer (35.689,31 kr, cashback 1.784,26 afventer – op til 12 uger; med køb 30-11 i alt 2.027,40 i arket),
  Proshop 70650451 (14.476), ToySpace ×4 (7.860), tulli DK12489117 (4.703 inkl. fragt), BR ×2 (11.900,80 + 3.101,80). I alt netto 75.946,65 kr.
  Point-gaver (nr. fra kassen): 6607198 Retro Space Explorer (Rebrickable 5009806) 2.400 p, 40786 2.250 p, 40910 2.500 p, 6671142 M-Tron (faktura: 5010880) 2.400 p,
  6671145 Mini Santa's Workshop (faktura: 5010881) 2.400 p.
  **Fakturaer modtaget** (5 af 14 LEGO.com-ordrer 20.–27.11): T522734486, T522729146, T524151800, T524241833, T524254323. **Mangler 9:** T521830819, T522732263,
  T522735353, T522736079, T523197322 + T523317188 (restordrer Arkham Asylum), T524109835, T524149664, T524151417.
  **Mangler også (køb 30-11):** fakturaer for restordrerne 11387 i T525003578 (K105) og T525539507 (K117) – T525440589 (K112, 1247342458 = B196) og T525539956 (K121, 1247342456 = B197) kom 04-12. Tidligere: 4 × 11387 (76470 ×2 kom 10-12) og for gaverne/point-gaverne i T525003578 og T525440589.
  Vejl. pris DKK kun for 11377/10333/10354 (Thomas' skærmbilleder lego.com). Tema = Brickset (fx 40786 under Ideas, 40910 BrickHeadz, 6671145 Seasonal – Thomas: fint).
  Alt til salg. DB: 50 sæt tilføjet 27-11 (F = "Tilføjet af Claude 27-11-2026 (Rebrickable navn/år, Brickset tema)").
- **App v30:** Lego-forsiden → **"Nyt LEGO – køb"** (dato, butik, ordre-/fakturanr., cashback %, point-faktor; linjer med sæt nr., antal, stykpris, gave) og
  **"Nyt LEGO – lager"** (antal på lager pr. lagernummer → tryk → fotos af kassen, gemmes i `CTS/Lager/Nyt LEGO/<lagernr>/<lagernr>.NN.jpg`).
  Registrér salg: skriv `N-21348` (samme lagernr må stå flere gange, højst antal på lager). Maskinrum-kald: `nytKoeb`, `nytFoto`, `nytLager`; hentAlt giver `nyt`.
  Test: `tests/nyt-e2e.js` (mock) ✅.
- **App v31–v33 (01-12, Thomas' ønsker):** stykpris **0** er tilladt (tomt felt = fejl); **notefelt pr. sæt** ved siden af Gave-knappen → skrives forrest i U Noter;
  knap **"Eget LEGO – ingen købsdato (250000)"** → Købsdato 250000 (samme nummer som brugt eget LEGO), dato og butik låses, **ingen butik**.
  Maskinrum 2.6.3–2.6.6 tilsvarende (2.6.3 havde en fejl – kommentar slugte en `throw` → "Cannot read properties of undefined (reading 'fundet')"; rettet i 2.6.4).
  ✅ Alt testet hos Thomas mod rigtigt ark 01-12.
- **App v34 (02-12, Thomas' ønsker; testet i testtilstand `?mock=1`, ikke mod rigtigt ark):**
  **Menubjælken:** "Nyt køb" åbner et valg: **Nyt brugt køb** (koeb1) / **Nyt LEGO-køb** (nyt). "Lager" åbner én side med fanerne **Brugt | Nyt LEGO**
  (husker sidst brugte fane). Senere evt. fane "Alle" – kræver aftale om, hvad kortene viser (brugt: stand/eBay; nyt: antal/fotos).
  **Nyt LEGO-lager:** linje "**X sæt mangler fotos** · tryk for at se dem" (sæt på lager uden fotos) → viser kun dem; tryk igen = alle.
- **App v38 (06-12, testet i testtilstand, alle tests grønne; **lagt ud 06-12** – ikke set hos Thomas endnu):**
  Menubjælken "Nyt køb" → **"Nyt sæt"**; valg: Nyt brugt sæt · Nyt ubrugt sæt · **Tilføj sæt til et køb** (vælg købsdato, 250000 nederst →
  klargøring med "+ Tilføj sæt" åben). Ingen ændring i maskinrummet (bruger `tilfoejSaet`).
  **Sortér dele:** omskifter **"Efter ✓: Hop til toppen | Bliv her"** (gælder også "Alle"); Bliv her = søgning og placering bevares. Huskes på enheden (`cts.lgHop`), standard = Hop til toppen. Test i `tests/lgs-e2e.js`.
- **App v42 (08-12, testet i testtilstand, alle tests grønne; **lagt ud 08-12** – ikke set hos Thomas endnu):** **"Redigér alle (X fotos)"** under fotos der ikke er sendt (og "Beskær / drej" i
  foto-menuen starter samme serie på det valgte foto): beskæringsvinduet med **◀ Forrige / Slet / Næste ▶** + Drej / Hele billedet / **Færdig**; skift gemmer
  ændringen på telefonen (kun hvis ændret). Kun fotos der ikke er sendt (Thomas valgte 08-12). Kode: `redigerAlle` (app.js), `Beskaer` valg.serie.
- **App v41 (08-12, lagt ud; ✅ Thomas 08-12 "ser ud til at virke"):** Fotos (Nyt LEGO, brugt, Retro) tages
  **uden beskæringsvindue** og bliver på telefonen som **"ikke sendt"** (status `kladde` i udbakken – sendes aldrig af sig selv). Tryk på foto →
  beskær/drej (husker ramme), flyt, slet – uden net/ventetid. **"Send alle X fotos"** → udbakken. Lagerkort/klargøring viser "X fotos ikke sendt".
  "Gør til nr. 1" skjult, hvis sættet har fotos i Drive. Lego-sortering (fotos af dele) uændret. Thomas' ønske 08-12: drej/beskær mens man fotograferer var for langsomt
  (drej fandtes kun efter upload → hent fra Drive). Kode: `Data.kladder/kladde.*` (data.js), `gemIkkeSendt`, `sendKladder`, `aabnKladdeMenu` (app.js), `Foto.kladde`, `Beskaer` valg.ramme.
- **App v40 (06-12, rettelse, **lagt ud 06-12**):** v36–v39 havde stadig `?v=35` på js/css, så telefonen kunne bruge GAMMEL kode
  fra sin gemte kopi med ny side (Thomas så farvemenuen med kun "Alle farver"). **Regel ved hver ny version: hæv tallet 3 steder – `CACHE` i sw.js,
  `?v=` i index.html + sw.js, "App-version" i index.html.** `node tests/version.test.js` tjekker det. Opdatering fra gammel til ny version testet i browser.
- **App v39 (06-12, testet i testtilstand, alle tests grønne; **lagt ud 06-12** – ikke set hos Thomas endnu):** Sortér dele: **farvevalg** (rullemenu "Alle farver /
  <farve> (antal)", farve = BrickLink-navnets start via `BL_NAVNE`; Minifigurer og "Uden farve" sidst; nulstilles ved skift af sæt) · omskifteren
  "Efter ✓" er **fast øverst ved rulning** (sticky). Klargør i stort køb: søgning med **ét træf** (eller præcis sætnummer) vælger sættet med det samme.
  Bemærk: "Alt i orden – kryds resten af" gælder stadig HELE sættet, ikke kun den valgte farve.
- **7965 Millennium Falcon (06-12):** ren liste `1lsQ8J5bAZTLxk_jMoeoJeTAxCXBn8Mqgc-ylJwaiMH0` (228 dele/1.229 stk. + 6 figurer; billeder: alle undtagen mærkatark;
  rød 4623b har sort billede). DB række 2534. **250000-7965 oprettes af Thomas i appen.**
- **9 Star Wars-sæt (15-12, lister fra Thomas' BrickLink-tekst, stk.-tal tjekket mod BrickLinks Parts/Minifigures for alle og læst tilbage fra arkene):**
  7667 Imperial Dropship `1MxsJp8YrOJDql2DZ3ue27XTZpIx5M9f-mul3c_pvBEk` (65+4) · 7676 Republic Attack Gunship `1kiZk380Uxwtm23ubEut2PAqVgZTnPiX3L8D2hVhR6TI` (1.004+7) ·
  7749 Echo Base `1UZCOZuIbrNZMQAB9T6-YMvjWC-rZl90FdY8Tjke3fRY` (131+5) · 7914 Mandalorian Battle Pack `12IKEQOBPRLupk9PMyvCnxy_DG35Qe47_bZaxhbQjB9Y` (48+4) ·
  7957 Sith Nightspeeder `1z1eQktsvhGlHdwrEcdJnyjRizJA3BcnmCvtDFEei6uo` (202+3) · 8036 Separatist Shuttle `1vDVKOyOhmd2w3Vrx47xNWlsquiDSIIG5i0R7eIQSoZY` (237+5) ·
  8083 Rebel Trooper Battle Pack `1l3Ax_u-7zKInmzRMo0rMzNrqayLEoOzUoP3PAyCTTuQ` (57+4) · 8084 Snowtrooper Battle Pack `1etE5D6qNNRunbHl5JI4HLoll9vEpEOqULn1ZcOJG1kY` (58+4) ·
  9489 Endor Rebel Trooper & Imperial Trooper Battle Pack `1HomOqmD8PALqWiiqCHg2nMk5uYfqW97ZconOaaK1FwY` (61+4).
  Billeder: 502 af 505 dele (også mærkatark) + alle 29 figurer. Uden billede: 4623u, 44301u, 48729u ("Undetermined Type").
  **Lært 15-12:** (1) Kopieret BrickLink-tekst kan have et ekstra tal sidst på nogle linjer (fortløbende nr.) – det er IKKE antal; tjek altid summen mod "xx Parts".
  Tekst uden links (7676) går også: farve-id findes fra farvenavnet via `BL_FARVER`. (2) `parts/?bricklink_id=` kan give flere dele – vælg den med elementer
  i den rigtige farve (4623b → Rebrickable 88072, ikke 4623a, ellers sort billede). (3) Figurer matchet på navn kan ramme forkert (AT-AT Driver fik Snowtrooper,
  Stormtrooper fik Scout Trooper) – tjek hver figur mod sættets figurliste. (4) Arket skrives hurtigst med `pasteData` (tab-adskilt) efter kolonne A er sat til tekstformat.
- **Fotos i appen – app v35 + maskinrum 2.7.0 (04-12; testet i testtilstand + `tests/fotos-gs.test.js`; ✅ Thomas 04-12 "det virker"):**
  Gælder **Nyt LEGO (kassefotos), Brugt LEGO (klargøring) og Retro**. Appen viser fotoene i Drive (01, 02 …; Drives egne miniaturer, ellers telefonens).
  Tryk på et foto → **Flyt til venstre/højre**, **Gør til nr. 1 (forside)**, **Beskær / drej** (drej-knap kun ved redigering; erstatter fotoet),
  **Slet foto** (Drives papirkurv, 30 dage). Efter slet/flyt nummereres fotoene igen 01, 02, 03 … Foto der venter i udbakken kan slettes før det sendes.
  Kræver net (kaldes direkte, ikke via udbakken). Maskinrum-kald: `fotoListe`, `fotoHent`, `fotoSlet`, `fotoErstat`, `fotoRaekkefoelge` (type brugt/nyt/retro).
  Arkets foto-kolonne opdateres (Indkøb J / Nyt LEGO lager R antal / Retro Fotos). **Ikke med:** Lego-sortering (fotos af dele) – aftalt "senere".
  **Hjemmesiden opdateres ikke af sig selv**, når fotos slettes/flyttes i appen – se web.md.
- **Hjemmeside:** nye sæt i arket → websiden laves i samme opgave; ved hver samtale tjekkes arket mod web. Se web.md → "Rutine".
- **Bilag:** konto 2020 "Varekøb – nye sæt fra butikker". Claude henter selv faktura-PDF'er fra CTS-Gmailen (Thomas videresender). Se okonomi.md.

## Udgår 2027 og priser (bygget og kontrolleret 04-12)
- **Fane "Udgår 2027 (Brickset)"** (sheetId 1923490427, rækker 3–405, 403 sæt der forventes at udgå i 2027; juli = 115 sæt inkl. feb., december = 288).
  A Sæt nr., B Navn, C Rating (Brickset; tom hvis ingen/0), D Antal stemmer, E Tema, F Undertema, G År, H Klodser, I Vejl. pris € (DE), J Forventet udgår (API = skøn),
  K På vores lager, L Bekræftet (kun 42697 er bekræftet på Brickset-siden; resten "t.b.a."), M Link til Brickset,
  N Vejl. pris DKK (LEGO.com DK via Brickset; 296 af 403), O LEGO.com DK nu, P rabat %, Q Toyspace (305 sæt), R %, S Legekæden (245 sæt), T %,
  U Bedste butik, V Bedste pris, W Bedste rabat %, X Priser tjekket (dato). Filter på A2:X405.
  **Thomas sorterer selv fanen (fx efter Tema) → læs altid kolonne A og skriv efter sætnummer, aldrig efter rækkenummer.**
- **Fane "Prislog"** (sheetId 1870323187): én linje pr. sæt pr. butik pr. tjek: A Dato, B Sæt nr., C Navn (opslag), D Butik, E Pris, F Vejl. pris DKK, G Rabat %, H Udgår (opslag).
  04-12: 846 linjer. Nye tjek tilføjes nederst → statistik/udsving senere.
- **Sådan hentes priserne:** Brickset `https://brickset.com/buy/vendor-lego/availability-In-Stock/order-dateadded/page-N` (19 sider) med cookie
  `PreferredCountry2=CountryCode=DK&CountryName=Denmark` → pris, `originalprice` (= vejl. pris DK, når nedsat), rabat. Butikker: `Cts-tilbud/hent.py`
  (`pris_toyspace`, `pris_shopify` for Legekæden). Rating/stemmer/udgår: Brickset API getSets.
- **Aftalt med Thomas 04-12:** alle 2027-sæt, prioritet juli; pris vises som % rabat; følg kampagner (LEGO x4/x2 point + GWP, BR's store rabatter,
  Proshops begrænsede rabatter). BR og Proshop kan ikke læses herfra; Thomas vil **ikke** have nyhedsbreve og **ikke** Coolshop (endnu).
- Største rabatter 04-12 (Toyspace): 77237 46 %, 76461 45 %, 77239 45 %, 77119 44 %, 11221 44 %, 11209 42 %.
- **Næste:** købsliste (rating + rabat + udgår), kampagne-overvågning (LEGO via Brickset-nyheder og /buy …/order-percentdiscount), nyt pristjek → Prislog.
- **Point-gaver:** pointprisen fra Thomas' skærmbilleder (100 point = 5 kr) er vejl. pris; ikke gæt.

## Kendte forhold / næste i Lego
- Tom række 12 i Salg 2026 (var række 5; sandsynligvis fra importen) – ikke rørt; spørg før sletning.
- Køb 261028: fotos slettet 07-11 (for lav opløsning) – Thomas tager dem om med v16.
- DB-fejl: årstal står i undertema-kolonnen for bl.a. 41711/41714.
- **DB 18-11:** 7 sæt tilføjet af Claude (række 2465–2471, F = "Tilføjet af Claude 18-11-2026 (BrickLink)", kilde = BrickLink-sider Thomas kopierede):
  8639 (nyt tema **Cars**/Cars 2), 75135, 8079, 70745, 3845 (nyt tema **Games**), 70783, 70731. 70735 fandtes i forvejen (række 2249).
  DB-fanen havde ingen tomme rækker – nye rækker tilføjes nederst.
- **Statustælling** (senere): optælling i appen → liste over afvigelser (gamle salg med forkert SKU) → Claude retter Salg-fanen efter Thomas' ja.
- **Hjemmeside:** besluttet 20-11 – hele CTS (LEGO-afdeling = katalog over hele brugte sæt, data fra arket). Se `docs/noter/web.md`.
- **Hjemmeside 20-11:** 261118-75135 (Obi-Wan's Jedi Interceptor) vises til salg på https://ctsdk.github.io/cts-web/lego/75135/ til **€60** (Thomas' pris; "Sættes til salg for" i Indkøb er tomt, "Listet" FALSE). Ingen købsknap endnu. Sælges det på eBay → fjern det fra siden.
  Også **261118-3845** (Wild Wool / Shave a Sheep) til **€15** på https://ctsdk.github.io/cts-web/lego/3845/ (lagt ud 20-11; Indkøb "Sættes til salg for" tomt, "Listet" FALSE).
  Sælges et af dem → fjern det fra hjemmesiden.
- **Idé (diskuteres):** salg registreres automatisk ud fra eBay-mails/fakturaer – se okonomi.md.
