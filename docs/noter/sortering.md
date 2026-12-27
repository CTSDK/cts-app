# Lego: Sortering af dele (rene lister, billeder, "Sortér dele" i appen)

Læses kun, når der skal laves en ny sorteringsliste, eller når der sorteres dele. Hører under Lego (`lego.md`).

## Status og næste
- **Køb 261221:** 75217, 75281 og 75150 sorteres nu i appen → `loese-dele.md`.
- **"Færdig – overfør til klargøring" (Sortér dele) er endnu ikke kørt på et rigtigt sæt** – tjek Indkøb (Sorteret/Komplet/Noter) bagefter.
- **Pak i poser ✅ testet hos Thomas 16-12** på 250000-7965 (6 poser + Diverse): alle poser talt, Overfør kørt → Indkøb række 894 fik Sorteret ✓,
  Komplet ikke sat (dele mangler), Noter = "Missing: …" (3069ps2, 1× 6190, x164, 2570, 78c19) + Thomas' noter pr. del + "Packed in numbered bags 1–6 … (+ misc bag)". Tjekket af Claude.
  Lære: en figur, der mangler dele, lægges i en pose med note – ellers står hele figuren under "Missing".
  Næste for 7965: Thomas vælger (fotos, evt. køb af manglende dele/mærkater).
- **Posetal fra manualen: v45 + maskinrum 2.11.0 er på plads hos Thomas (23-12).** 10262: prøvet ("det virker"), testdelene taget ud igen. 10316: 49 poser → 37 set i appen.
  **Næste (Thomas):** 10262 pakkes som **løse dele** (pose 1 først); 10316 må nu startes (alle 19 figurbilleder ligger i billedmappen, tjekket 23-12). Selve pakningen er ikke bekræftet for nogen af dem.
- **250000-8036** Separatist Shuttle er startet i "250000 Sortering" (16-12). De 9 Star Wars-sæt (liste nedenfor) er oprettet i Indkøb under 250000 og i DB 16-12.
- Køb **261221**: 10262 og 10316 (begge brugte, i Indkøb, bilag B198/B199). **Mangler for 10316 (spørg Thomas):** følger original æske og vejledning med? Værdi i € (med kilde).
- Køb **261118** (8 sæt, 600 kr): Thomas sorterer i appen. 3845, 8079, 70731, 75135 startet i "261118 Sortering" (`CTS/Lager/261118/Sorteringslister`).
- Ikke bekræftet hos Thomas: navigation (v29), "Efter ✓: Hop til toppen | Bliv her" (v38), farvevalg + fast omskifter (v39).
- Set igen 27-12 (42095): billederne kom i Drive efter starten af sættet; appen spørger kun én gang pr. app-start → luk appen helt og åbn igen.
- Idé (05-12, ikke aftalt – spørg Thomas): billeder af dele, der ikke kan hentes, står tomme til genindlæsning – appen kunne prøve igen + vise besked.
- Senere (ikke besluttet): SKU-sorteringsark slettes, når sættet er solgt; "Ny sorteringsliste" direkte i appen (indsæt BrickLink-tekst fra telefonen).

## Ren liste pr. sæt (fast, for altid, aldrig udfyldt)
Ét regneark pr. sæt i `CTS/Lego/Sorteringslister` (id `1PsC1QepXfrHJKbfdNQJYR9RGjY77y4IR`), navn "<setnr> <navn>" (sorteres efter nummer).
Fane **Liste**: A Item No (tekst) · B Beskrivelse (BrickLinks navn inkl. farve, uændret engelsk) · C Antal · D Type (Del/Minifigur) · E "BL farve-id" (tal) ·
F "Billede (Rebrickable)" = kort billedadresse, fx `parts/elements/306901.jpg` eller `sets/fig-003064/108485.jpg` (maskinrummet sætter
`https://cdn.rebrickable.com/media/` foran). Maskinrummet læser A–D til sortering og A, D, E, F til billeder.
Med: Regular Items (dele + minifigurer som hele figurer) og – på nye lister fra 27-12 (Thomas) – **Counterparts og Extra Items**. **Ikke med:** Alternate Items.
  Counterparts (dele med klistermærke): **samlet nederst efter extras** med " (Counterpart)" sidst i beskrivelsen (Thomas 27-12: spredt i listen var ikke godt nok); antallet trækkes fra grunddelen (0 tilbage → linjen udgår), så intet tælles dobbelt.
  Billede af counterparts: med klistermærke, hele adressen i kolonne F: `https://img.bricklink.com/ItemImage/PN/<BL farve-id>/<item no>.png` (tjek hver adresse; alle 16 til 42095 fandtes 27-12).
  42095 har numrene med stort PB (2723PB078), fordi appen gemmer billeder på enheden efter navn og ellers viste de gamle. Nye lister: almindeligt lille pb.
  Samlede dele som counterpart (fx vindue + glas 60592c01): trækkes fra begge grunddele, så stk.-summen bliver tilsvarende lavere.
  Extras: egne linjer nederst med " (Extra)" sidst i beskrivelsen (nr. + beskrivelse skal være unikt). Mangler en extra: ✓ uden tal = tæller ikke som mangel. Sum = "xx Parts" + extras.
  Lister fra før 27-12 ændres ikke. Er et sæt allerede startet i appen, skal dets rækker i købets ark "Dele" slettes (kun hvis intet er talt), og sættet startes igen.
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
- **Køb 261221, løse dele (26-12, stk.-tal tjekket mod BrickLink):** 75217 Imperial Conveyex Transport `1oAe8TzsnCZ5ZCc1UqAGIJ71D8GWMQx3ErOUq0W37_8U` (171 dele/600 stk. + 5 figurer; Han Solo uden billede) ·
  31093 Riverside Houseboat `1n4mvNV1-UfD5ayMrH5gFGrp-8zP5i6f85laan3lkw6c` (27-12; 163 dele-linjer/395 = 388 − 8 samlede + 15 extras, + 2 figurer) ·
  75281 Anakin's Jedi Interceptor `1dVh2kxc-R7e3_YicxBJncNu-s7SrsItgNGj8ENCYAms` (94/240 + 2) · 75150 Vader's TIE vs. A-Wing `1rX2OSIl8XB57eLaIPCy-LCTi6XPqczOunpmrx_Jwf3A` (222/684 + 4) ·
  75038 Jedi Interceptor `1LaDByNkCFmEKBB-nqe36OZ4Ml5TTvLSYShWE8pdexfw` (80/215 + 2; ikke i brug, beholdt efter ønske).
  75199 General Grievous' Combat Speeder `1jnsaTDkI7-Avqu3RU8qpSl71M5J43LlAuJscC5anEOk` (27-12; 77 dele-linjer/153 = 146 + 7 extras, + 2 figurer) ·
  42095 Remote-Controlled Stunt Racer `1W4mVQnc_ngPi5gah5Q8PrMgeAU6K7SAtwcGT4Mv_JQs` (27-12; 91 linjer/332 = 324 + 8 extras, ingen figurer; første liste med counterparts og extras). **Uden poser** (Thomas 27-12): manualen har ingen posenumre.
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

## "Pak i poser" (v43 + maskinrum 2.9.0, lagt ud og testet hos Thomas 16-12)
- Til byggede sæt, der skilles ad baglæns og pakkes i nummererede poser som vejledningen. Klargør → **"Pak i poser →"** (under "Sortér dele").
- Første gang: "Hvor mange poser?" (+ evt. Diverse-pose) → **Start pakning**. Det nulstiller en tidligere optælling af sættet (listen og noter bevares).
  "Ret antal poser" og "+ Diverse-pose" kan bruges senere (færre poser/ingen Diverse kun hvis de er tomme).
- Poseknapper øverst (sidste pose først, fast ved rulning). Ved hver del: antal i den valgte pose (−/+/tal), **Alle** = resten i posen;
  "lagt i poser x · mangler y" + fordeling ("Pose 6: 20 · Pose 5: 30"). Højst Skal være i alt. Helt fordelte dele flytter nederst.
  Figurer krydses af under den nummererede pose (Thomas lægger dem i en pose for sig). Mærkatark: kun knappen **Monteret** (ingen pose).
- "Vis indholdet af pose N" (virker uden net). **"Færdig – tjek mod listen"**: ikke lagt i nogen pose + indhold pr. pose + tekst til Noter →
  **Overfør**: alle dele ✓, Fundet = summen, Indkøb Sorteret ✓, Komplet ✓ hvis intet mangler, Noter + `Packed in numbered bags 1–N matching the instructions` (+ " (+ misc bag)").
- Ark: købets sorteringsark får fanerne **Poser** (A SKU · B Item No · C Del · D Pose · E Antal; Pose = 1..N / Diverse / Monteret) og
  **Poser opsætning** (A SKU · B Antal poser · C Diverse-pose). Fundet/✓ i "Dele" skrives af maskinrummet ud fra poserne; et sæt i poser kan ikke tælles i "Sortér dele"
  (knappen skjules på klargøringen). API: `lgPoseOpsaet`, `lgPose` (absolut antal pr. del+pose), `lgPoseFaerdig`; `lgHent` giver `poser` + `opsaet`.
- Tests: `tests/poser-plan-e2e.js` (posetal), `tests/poser-mange-e2e.js` (49 poser, "1+2"), `tests/poser-gs.test.js` (maskinrummets kode mod opdigtet ark), `tests/poser-e2e.js <url> <mappe> iphone|ipad|pc`.

### Posetal fra manualen (v44 + 2.10.0, aftalt med Thomas 23-12)
- Den rene liste kan have fanen **Poser**: A Item No · B Beskrivelse · kolonner "Pose 1".."Pose n" og "Diverse" (antal). Mærkatark står uden tal (knappen Monteret).
  Kopieres til købets ark (fane **Poser plan**), når sættet startes. Sæt uden fanen virker som v43.
- Appen: vælg **Løse dele** (pose 1 først) eller **Bygget** (sidste pose først). Fanen **Poser** viser kun den valgte poses dele ("3 af 5", "Alle 5");
  søgning finder alle dele og viser, hvilken pose de hører til. Flere end manualen: advarsel, men tilladt (aldrig over Skal være i alt).
  Fanen **Hovedliste** = hele sættet, tæller selv med (summen af poserne = Fundet i arket).
- **10262:** fanen Poser skrevet og læst tilbage 23-12: pose 1 = 329 (s. 12–50), 2 = 339 (s. 51–89), 3 = 329 (s. 90–125), 4 = 296 (s. 126–162), Diverse 1 (klodsadskiller). I alt 1.293 + mærkatark + klodsadskiller = 1.295.
  **27-12 med counterparts/extras:** 329 / 339 / 325 / 292 / Diverse 42 = 1.327 + mærkatark = 1.328 (samlede hjul og hængsler tæller som én del).
- **10316 Rivendell** (ark `1j795RLTp1CYVgPyIkgL7L_6I7iCuodoCOGTZ91c27Do`, oprettet og læst tilbage 23-12, 0 afvigelser): 893 slags dele/6.074 + 19 slags figurer/21, alle med billede.
  49 poser i 3 hæfter → 37 kolonner; åbnes sammen: 1+2, 3+4, 12+13, 16+17, 24+25, 28+29, 31+32, 37+38+39, 42+43, 44+45, 48+49. Klodsadskiller i Diverse.
  Løse plader og kapper (+klods-ikon) ligger i den pose, hvor de bruges.
- **Poser, der åbnes sammen (v45 + 2.11.0):** kolonnen hedder "Pose 1+2" og er én pose i appen. Højst 60 poser. Over 12 poser vises knapperne i én række, der rulles til siden.
- **Find manualen selv:** `lego.com/en-us/service/building-instructions/<setnr>` (curl med Mozilla/5.0, prøvet 27-12) indeholder PDF-adressen. Tjek først, om manualen har posenumre.
  **Rettet 27-12 med counterparts og extras:** nu 1.005 linjer = 6.187 dele + 21 figurer. 16 counterpart-linjer/21 stk. i grunddelens pose, 92 extras/120 stk. i Diverse (121 med klodsadskilleren).
  60474c01 (drejeskive 60474 + 61485) er ikke lavet: delene ligger i pose 40 og 31+32. Fra manualen: 3069pb1192 = pose 7, 3068pb2294 = pose 48+49.
- **Ret et startet sæt med poseplan:** ret den rene liste først, kopiér dens fane "Liste" til købets ark (midlertidig fane), hent rækkerne derfra med copyPaste til "Dele" (før figurerne) og "Poser plan" (nederst), slet fanen, læs alt tilbage.
- **Sådan tælles en manual op** (prøvet på 10262 og 10316; PDF fra `assets.prod.dbix.i.lego.com`, tilladt 23-12): pymupdf. Tæl kun de blå kasser (fyld 0.72/0.84/0.95), ikke blå kasser inde i gule
  (fyld 1/.94/.79) og ikke 1:1-kasser. Par hvert "Nx" med billedet lige over; samme del = samme billed-xref gennem hele manualen. Match mod delelisten bagest (element-nr → Rebrickable `elements.csv` → BrickLink-nr/farve).
  Faldgruber: dobbelte usynlige "Nx"-tekster; dele tegnet i flere billedstumper (ret med øjnene); løse dele vist ved posen (rød stang s. 12, dæk s. 126) står igen i et trin – tæl kun trinet;
  delmodel med "2x" over flere trin viser kun dele til ét stk. (gang med 2); tilbehør til figurer (våben, hår, gulerod, bog) står uden for kasserne. Slut: hver række skal passe med sorteringslisten.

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
- Tests: `tests/sortering.test.js`, `tests/lgs-e2e.js`, `tests/lgs-alle-e2e.js`.
