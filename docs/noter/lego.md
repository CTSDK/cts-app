# Område: Lego (CTS-appen + regnearket cts-app)

Versioner: se hovednoten. Beskriver hvordan det ER nu. Brugervejledning: `docs/GUIDE.md`.

**Undernoter – læs kun den, opgaven kræver:**
| Note | Hvornår |
|---|---|
| `loese-dele.md` | Løse dele og figurer på lager, find sæt i blandede kasser, "Brug fra lager" |
| `sortering.md` | Ny sorteringsliste fra BrickLink, billeder af dele, "Sortér dele" i appen |
| `poser.md` | "Pak i poser", posetal fra manualen, ret et startet sæt |
| `nyt-lego-koeb.md` | Fakturaer, bilag, cashback, point og opgørelser for Nyt LEGO |
| `priser.md` | Udgår 2027, pristjek, købsliste |
| `teknik.md` | Kode, tests, formler, kodetrin for maskinrummet, netværk/Brickset/Rebrickable |
| `web.md` (repo cts-web) | Hjemmesiden – se hovednoten |

## Arkitektur (kort)
- **App:** https://ctsdk.github.io/cts-app/ – hjemmeskærms-app på iPhone (iOS 27.2), også testet på **iPad** og **computer** (ASUS, Chrome/Edge → Installér) 20-11.
  Første åbning på ny enhed skal hente alt, før Lager virker. Bredt layout ikke nødvendigt (Thomas 20-11). Fotos tages kun med telefonen.
  Find computer-appen igen (ikke tjekket): Windows-knap → skriv CTS, eller chrome://apps; højreklik på ikonet → Fastgør til proceslinjen.
  Versionen står nederst under Mere.
- **App-opdatering hos Thomas:** luk appen helt og åbn igen, to gange.
- **Sletning af hjemmeskærms-appen sletter appens lager** (adresse/nøgle + udbakke). Tjek "Alt er sendt" under Mere først.
  Adresse: Implementer → Administrer implementeringer (webapp-URL, slutter på /exec). Nøgle: CTS → Vis API-nøgle.
- **Maskinrum:** Google Apps Script i regnearket cts-app. Ny kode → **faste kodetrin i `teknik.md`** (altid samme måde).
  Udgifter/Skat/Kontoplan/Bilagsplan ligger i økonomi-arket – se okonomi.md.
- **Drive:** `CTS/Lager/<købsdato>/<SKU>.NN.jpg` (én mappe pr. køb); Nyt LEGO: `CTS/Lager/Nyt LEGO/<lagernr>/<lagernr>.NN.jpg`.
  Maskinrummet finder `Lager` ved siden af regnearket → **flyt ikke regnearket** uden kodeændring.
  `CTS/Import-fotos/_Ikke matchet` (id `10hAXFRmL3Jr6PgoJzOMXHB5j2fSTi6LR`) = 575 gamle fotos, Thomas sorterer selv. Logo: Drive-mappe `Logo` (zip med 4 SVG).

## Regnearket cts-app
- **Indkøb:** A SKU, B Købsdato, C Set nr., D Navn, E Værdi €, F Købspris, G Salg for, H OVP, I Sorteret, J Fotos, K Klar, L Stand, M Platform,
  N Lagerstatus, O Salgsdato, P Salgspris, Q Noter, R Værdikilde, S Vejledning, T Komplet, U Fast købspris, V Foto-SKU, W Listet. Data fra række 3.
  A, D, F, N er formler. SKU = ÅÅMMDD-setnr (+ -a/-b ved ens sæt i samme køb).
- **Indkøbslog:** A dato, B pris, C skattepligt, D noter, E–L formler, M mappe-id.
- **Indkøb F (købspris)** = fast pris i U; uden U deles resten af købets pris (Indkøbslog B) efter værdi. Køb **261221** = 2.800 kr: 10262 fast 600, 10316 fast 2.000,
  200 kr løse dele (ufordelt – kan lægges på sæt, der senere findes i dem; tælles i "Løse dele", se `loese-dele.md`). De nye sæt fra samme dag står i Nyt LEGO køb.
- **Salg 2025/2026:** data fra række 4. **DB:** A Lego number, B navn, C tema, D undertema, E år, F "Tilføjet i appen <dato>". Header række 2.
- **Nyt LEGO køb** og **Nyt LEGO lager** (fra 27-11) – se afsnittet "Nyt LEGO".
- Også: Lager, DB Salgspriser, eBay-afstemning, Kontrol, Foto-import, Ikke matchet. (Udgifter, Skat, Kontoplan → CTS Økonomi 08-11.)

## App-struktur og funktioner
Hjem = områdevalg (Lego · Retro Design · Økonomi). Menubjælken: Hjem · **Nyt sæt** · Lager · Salg · Mere.
- **Nyt sæt** → Nyt brugt sæt · Nyt ubrugt sæt (Nyt LEGO) · **Tilføj sæt til et køb** (vælg købsdato, 250000 nederst → klargøring med "+ Tilføj sæt" åben).
- **Lager** = én side med fanerne **Brugt | Nyt LEGO | Løse dele** (husker sidst brugte fane). Nyt LEGO: "X sæt mangler fotos · tryk for at se dem".
  Senere evt. fane "Alle" – kræver aftale om, hvad kortene viser.
- **Testet hos Thomas:** Nyt køb (3 sider) + købsprisfordeling · klargøring med live-kamera · Lager med søgning, tema-felt, filtre, nummerorden,
  solgte sæt skjult · store køb (>12 sæt) med søgefelt · offline + udbakke · import fra Excel (5232/5232) ·
  listings (Google Doc pr. køb + Kopiér) · Registrér salg · Tilføj sæt og Ret i et køb · Tilføj sæt til DB · Nyt LEGO-køb (v30–v33) · fotos (v35, v41).
- **Ikke testet/set hos Thomas endnu:** **Fjern** et sæt fra et køb · Lager: købsdato-vælger (v25: vælg de 6 cifre fra SKU, fx 261028; nyeste øverst,
  250000 nederst) · menuen "Nyt sæt" og Lager-fanerne (v34/v38) · store køb: søgning med ét træf vælger sættet (v39) ·
  rettelse i beskæringen (v37) · **Redigér alle** (v42).
- **Fotos (Nyt LEGO, brugt, Retro):** tages uden beskæringsvindue og bliver på telefonen som **"ikke sendt"** → tryk på foto: beskær/drej, flyt, slet
  (uden net; "Gør til nr. 1" skjult, hvis sættet har fotos i Drive) → **"Redigér alle (X fotos)"** (kun fotos der ikke er sendt; ◀ Forrige / Slet / Næste ▶
  + Drej / Hele billedet / Færdig) → **"Send alle X fotos"** → udbakken. Lagerkort/klargøring viser "X fotos ikke sendt".
  Fotos i Drive (01, 02 …): Flyt til venstre/højre, **Gør til nr. 1 (forside)**, Beskær / drej, Slet
  (Drives papirkurv, 30 dage); nummereres igen bagefter. Kræver net. Arkets foto-kolonne opdateres (Indkøb J / Nyt LEGO lager R / Retro Fotos).
  Ikke med: fotos af dele i sortering. **Hjemmesiden opdateres ikke af sig selv**, når fotos ændres – se web.md.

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

## Sortering af dele
Se **`sortering.md`** (rene lister og id'er, billeder af dele, "Sortér dele" i appen). Næste: første rigtige "Færdig – overfør" + tjek Indkøb.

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
- Status, private køb, manglende fakturaer, cashback, point og rigtige penge: **`nyt-lego-koeb.md`**.
- **I appen:** Nyt sæt → Nyt ubrugt sæt: dato, butik, ordre-/fakturanr., cashback %, point-faktor; linjer med sæt nr., antal, stykpris (0 tilladt, tomt = fejl),
  Gave-knap og **notefelt pr. sæt** (skrives forrest i U Noter). Knap **"Eget LEGO – ingen købsdato (250000)"** → dato og butik låses, ingen butik.
  Lager → Nyt LEGO: antal pr. lagernummer → tryk → fotos af kassen. Registrér salg: skriv `N-21348` (samme lagernr flere gange, højst antal på lager).
- **Hjemmeside:** nye sæt i arket → websiden laves i samme opgave; ved hver samtale tjekkes arket mod web. Se web.md → "Rutine".
- **Bilag:** konto 2020 "Varekøb – nye sæt fra butikker". Claude henter selv faktura-PDF'er fra CTS-Gmailen (Thomas videresender). Se okonomi.md.
- DB: 50 sæt tilføjet 27-11 (F = "Tilføjet af Claude 27-11-2026 (Rebrickable navn/år, Brickset tema)"). Navn/år fra Rebrickable, tema/undertema/vejl. €/udgår
  fra Brickset (kilde i S). "Ikke meldt" = Brickset t.b.a. Point-gaver får lagernr = nr. fra kassen.

## Udgår 2027 og priser
Se **`priser.md`** (fanerne "Udgår 2027 (Brickset)" og "Prislog", metode, næste). Skriv altid efter sætnummer (Thomas sorterer fanerne).

## Kendte forhold / næste i Lego
- Tom række 12 i Salg 2026 (var række 5; sandsynligvis fra importen) – ikke rørt; spørg før sletning.
- Køb 261028: fotos slettet 07-11 (for lav opløsning) – Thomas tager dem om med v16.
- DB-fejl: årstal står i undertema-kolonnen for bl.a. 41711/41714.
- **DB 18-11:** 7 sæt tilføjet af Claude (række 2465–2471, F = "Tilføjet af Claude 18-11-2026 (BrickLink)", kilde = BrickLink-sider Thomas kopierede):
  8639 (nyt tema **Cars**/Cars 2), 75135, 8079, 70745, 3845 (nyt tema **Games**), 70783, 70731. 70735 fandtes i forvejen (række 2249).
  DB-fanen havde ingen tomme rækker – nye rækker tilføjes nederst.
- **Statustælling** (senere): optælling i appen → liste over afvigelser (gamle salg med forkert SKU) → Claude retter Salg-fanen efter Thomas' ja.
- **Hjemmeside:** brugte sæt til salg på siden (75135 €60, 3845 €15, 70783 €30; ingen købsknap). Sælges et af dem på eBay → fjern det fra hjemmesiden. Se web.md.
- **Idé (diskuteres):** salg registreres automatisk ud fra eBay-mails/fakturaer – se okonomi.md.
