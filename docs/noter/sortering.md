# Lego: Sortering af dele (rene lister, billeder, "Sortér dele" i appen)

Læses kun, når der skal laves en ny sorteringsliste, eller når der sorteres dele. Hører under Lego (`lego.md`).

## Status og næste
- **Køb 261221:** 26 sæt sorteres i appen, status pr. sæt → `loese-dele.md`.
- **"Færdig – overfør til klargøring" (Sortér dele) er endnu ikke kørt på et rigtigt sæt** – tjek Indkøb (Sorteret/Komplet/Noter) bagefter.
- **Pak i poser ✅ testet hos Thomas 16-12** på 250000-7965 (overført til Indkøb række 894, tjekket). Lære: en figur, der mangler dele, lægges i en pose med note – ellers står hele figuren under "Missing".
  Næste for 7965: Thomas vælger (fotos, evt. køb af manglende dele/mærkater).
- **10262 og 10316 pakkes i poser** → `poser.md`.
- **250000-8036** Separatist Shuttle er startet i "250000 Sortering" (16-12). De 9 Star Wars-sæt (lister i `sorteringslister.md`) er oprettet i Indkøb under 250000 og i DB 16-12.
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
  i den rigtige farve (4623b → Rebrickable 88072, ikke 4623a, ellers sort billede). Shuriken 19807 (ramme med 2 stjerner, tælles som 1) findes ikke i sættets Rebrickable-liste: brug `parts/elements/6114925.jpg`. (3) Figurer matchet på navn kan ramme forkert (AT-AT Driver fik Snowtrooper,
  Stormtrooper fik Scout Trooper) – tjek hver figur mod sættets figurliste. (4) Arket skrives hurtigst med `pasteData` (tab-adskilt) efter kolonne A er sat til tekstformat.

### Lister der findes (id'er)
→ `sorteringslister.md`. Ny liste: tilføj id og antal linjer dér.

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
