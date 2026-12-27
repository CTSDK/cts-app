# Teknik (kode, tests, netværk) – læses kun, når der skal kodes eller hentes data udefra

## App (CTS-appen)
- Statisk webapp i roden (`index.html`, `css/`, `js/`) på GitHub Pages: https://ctsdk.github.io/cts-app/ (testtilstand `?mock=1`).
  Offline: service worker (`sw.js`), lokal kopi + udbakke i IndexedDB (`js/lokal.js`, `js/data.js`).
- **Ny version – hæv tallet 3 steder:** `CACHE` i sw.js (+ listen FILER), `?v=` i index.html + sw.js, "App-version" i index.html.
  `node tests/version.test.js` tjekker det. (Lært 06-12: v36–v39 havde stadig `?v=35`, så telefonen brugte gammel kode med ny side.)
  Efter udlægning kan GitHub Pages' cache give gammel version i ca. 10 min (ikke tjekket).
- Fotos (app v35/v41/v42): `Data.kladder/kladde.*` (data.js), `gemIkkeSendt`, `sendKladder`, `aabnKladdeMenu`, `redigerAlle` (app.js), `Foto.kladde`,
  `Beskaer` valg.ramme / valg.serie. "Ikke sendt" = status `kladde` i udbakken (sendes aldrig af sig selv).

## Maskinrum (Google Apps Script)
- Bundet til regnearket **cts-app** (Drive-mappen `CTS`). Kode: `apps-script/Code.gs`, version i `VERSION` (hos Thomas: **2.12.0** ✅ indkopieret 25-12).
  Webapp "Udfør som: Mig", adgang "Alle"; alle kald kræver API-nøgle (Script Properties).
- **Faste kodetrin for Thomas (altid sådan):** (1) åbn linket fra Claude med det fulde commit-nummer (`raw.githubusercontent.com/CTSDK/cts-app/<commit>/apps-script/Code.gs` – `main`-linket kan vise den gamle version i 5 min; Claude tjekker versionen først og giver først trinene EFTER udlægning), (2) Ctrl+Shift+R og tjek versionen,
  (3) Ctrl+A → Ctrl+C → Apps Script → Ctrl+A → Ctrl+V → Ctrl+S, (4) Implementer → Administrer implementeringer → blyanten → Ny version → Implementer,
  (5) evt. test. Menuændringer kræver kun gem. Send ikke filer i stedet.
- Kald (udvalg): Nyt LEGO `nytKoeb`, `nytFoto`, `nytLager` (hentAlt giver `nyt`); fotos `fotoListe`, `fotoHent`, `fotoSlet`, `fotoErstat`, `fotoRaekkefoelge`
  (type brugt/nyt/retro); sortering `lgStart`, `lgGem`, `lgGemAlle`, `lgBilleder`; poser `lgPoseOpsaet`, `lgPose`, `lgPoseFaerdig` (2.9.0); løse dele `ldHent`, `ldGem`, `ldBrug` (2.12.0); retro `retroMaerker`, `retroOpretKoeb`, `retroHentKoeb`, `retroGemTing`, `retroUploadFoto`.
- `synkNoter` kopierer noterne fra GitHub til Drive `CTS/Noter` (fast liste `NOTER` øverst i Code.gs; fra 2.8.1 også undernoterne og web-noten fra cts-web – fuld adresse).
  Ny note? Tilføj den til `NOTER` (kræver kodeindkopiering).
- Playmobil-koden er fjernet i maskinrum 2.10.0 (indkopieret 23-12). Ubrugte rester i appen (js/api.js, js/data.js) er ikke fjernet.

## Formler i Sheets
- Ligger i overskriftsrækken som `LET(... INDIRECT("'Fane'!X3:X") ...)` (tåler rækkeindsættelse).
- Maskinrummet skriver formler mens arket er `en_US` (`medEngelsk_`); SUMIFS udvider ikke i ARRAYFORMULA (brug MAP+SUMIFS); LET-navne må ikke ligne celler;
  tekst som "7236-2" skrives med apostrof (`tekst_`). Skriver Claude direkte i det danske ark: brug `;` i formler.

## Tests
- `node tests/version.test.js` (versionsnumre), `node tests/beregn.test.js`, `tests/listing.test.js`, `tests/sortering.test.js`, `tests/fragtbilag.test.js`,
  `tests/retro.test.js`.
- Playwright (server: `python3 -m http.server 8765`): `tests/e2e.js`, `tests/stortkoeb.js`, `tests/forbindelse.js`, `tests/tilfoejdb.js`, `tests/retro-e2e.js`,
  `tests/beskaer-e2e.js`, `tests/lgs-e2e.js`, `tests/lgs-alle-e2e.js`, `tests/lgs-figur-e2e.js`, `tests/nyt-e2e.js` (Nyt LEGO, mock), `tests/fotos-e2e.js` (mock).
- **Maskinrum direkte:** `node tests/nytkoeb-gs.test.js` (kører `nytKoeb_` fra Code.gs med opdigtede data), `node tests/fotos-gs.test.js`, `node tests/poser-gs.test.js`, `node tests/loesedele-gs.test.js`.
- Pak i poser i browseren: `tests/poser-e2e.js <url> <mappe> iphone|ipad|pc`.
  Lært 01-12: mock-tests afprøver IKKE Code.gs – en ændring i maskinrummet skal testes sådan.

## Netværk og opslag udefra
- **Rebrickable:** API-nøgle som netværkshemmelighed (bruges automatisk); rebrickable.com, cdn.rebrickable.com og img.bricklink.com er tilladt.
- **Brickset-sider** læses direkte med curl (testet 04-12, fx brickset.com/sets/10367-1 → navn, tema, år, klodser, RRP £/$/€, Launch/exit, EAN).
- **23-12: API'et gav 403 (Cloudflare) herfra; sæt-siderne virkede med `curl -A 'Mozilla/5.0'`** – brug dem, hvis API'et afviser.
- **Brickset API v3** (https://brickset.com/api/v3.asmx/{metode}, `apiKey`): nøgle i miljøvariabel `BRICKSET_API_KEY` (vis ALDRIG værdien). ✅ Testet og brugt 04-12
  (getSets med flere sæt pr. kald – tæller i daglig grænse; checkKey tæller ikke). Giver rating, stemmer, tema, klodser, RRP € (DE), forventet udgår (skøn).
- **Brickset /buy med dansk cookie** giver LEGO.com DK-priser og vejl. pris i kr – se `priser.md`.
- Blokeret/ubrugeligt: bricklink.com (tilladt i netværket 26-12, men kræver CAPTCHA – omgås ikke; Thomas indsætter teksten), lego.com (men PDF-vejledninger på assets.prod.dbix.i.lego.com virker), Proshop, Prisjagt, Saxo (403), PriceRunner (bot-blok), BR/Elgiganten (JS), Coolshop (ikke i netværk), skat.dk.
  Virker: Toyspace, Legekæden (`Cts-tilbud/hent.py`) og **ctsdk.github.io** (tilladt 23-12 → tjek siden live efter hver udlægning).
- **Gmail → Drive:** download_gmail_attachment → kopi under /home/user → Drive create_file med `sha256:<hash>:<sti>` (virker ikke fra /root-stier).
  Mails uden PDF → print mailens HTML til PDF med Playwright.
