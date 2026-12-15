# Område: CTS Web (hjemmeside)

Status pr. 15-12-2026: **live på https://ctsdk.github.io/cts-web/** (EN; tysk under `/de/`). Seneste udgivelse `24888c9` (15-12) grøn (ikke set live af Claude – ctsdk.github.io ikke i netværket).
**15-12 lagt ud (Thomas "læg det ud"):** fotos af 7 sæt (10326, 11387, 75328, 75372, 75399, 75410, 75414) → **64 af 79 med fotos**; 10367 lager 2 (ét sendt retur); 10326 dele 4015 → 4014 (kassen). 75399.02 (forsiden skråt) uskarp – ikke brugt. App-rækkefølgen var .01 forside, .02 forside skråt, .03 bagside, .04 bagside skråt.
Brugte sæt til salg: **75135** (€60), **3845** (€15), **70783** (€30). **79 nye, forseglede sæt** (lagernumre N-sætnr) uden pris, **64 med fotos** (15-12).
Tjek-nyt 04-12: arket og web ens (77/77). **Lagt ud 04-12** (Thomas "læg ud"; skærmbilleder pc + iPhone, ikke set live af Claude):
11 nye sæt (11387, 30718, 30719, 40902, 40911, 6550800, 6605178, 40795, 76470, 40809, 76450), 40786 lager 2, nye tema-cirkler **Creator** og **Pokémon**.
**Lagt ud 04-12 (`8fee156`):** Barracuda Seas/Fish Tank med nr. fra kassen 6550800/6605178 + fotos (4/3),
tema-fotos **Harry Potter** (Harry fra kassen 76450) og **BrickHeadz** (Luke 40795), **Icons** zoomet ind (fra 10367/01, kanten foroven væk).
**Fotos – 28 nye sæt har galleri:** 30-11 Speed Champions 76924, 77253, 77255, 77256, 77257, 77259; 01-12 76451, 76424, 30724, 76934, 76920, 76935, 76917,
6671142, 6671145, 40918, 40914, 76467, 40789, 40912, 40916, 21348 (3 fotos); **02-12** 77117 (2), 10351 (4), 75373 (3), 10367 (4), 75412 (4), 75400 (4).
Rækkefølge: 01 forside lige på, 02 bagside, 03/04 skrå fotos (forside/bagside). **64 nye sæt har fotos** (15-12: 7 sæt mere; 08-12: 12 sæt mere + 60120/71013 nye på web, lagt ud `442b6e1`; sprunget over som uskarpe: 43217.02, 77076.04, 77077.04, 42204.01, 71854.03, 60120.03–.05) (04-12: 15 sæt mere, lagt ud); 15 har ingen fotos endnu.
Dele rettet efter kassen: 76451 → 639, 21348 → 3745, 6671142 → 150, 6671145 → 135, 77257 → 287, **10367 → 1201** (02-12). 75373: dele står ikke på kassen (110 fra Rebrickable).

**Lagt ud 02-12 (Thomas sagde "læg det ud"; testet med Playwright pc + iPhone, Thomas har set det live og siger det virker):**
- **Galleri:** pile ‹ › på det store billede **kun på pc** (mus) + piletasterne; telefon/tablet: swipe som før.
- **Temasider:** kassens forside (t-01) i højre side af hvert kort (kun sæt med fotos) + **søgefelt** (nr., navn, undertema).
- **Sætside:** linje under stien "‹ forrige sæt · 3 of 4 · Tema · næste sæt ›" (rundt fra sidste til første; samme rækkefølge som temasiden; kun navne på pc;
  ikke på sæt, der er alene i temaet). Thomas så én gang pilene forsvinde på sidste Harry Potter-sæt – kunne ikke genskabes (alle 14 HP/SC-sider ok); Thomas: "glitch".
- **LEGO-siden:** undertitel "SEALED, RETIRED & COMPLETE SETS" (DE "Versiegelte, ausgelaufene & vollständige Sets"); tekst: "Factory-sealed sets and used,
  complete sets – many of them retired. Every used set is sorted and checked…"; forsiden: "Sealed, retired & complete sets – used sets checked piece by piece."
- **Temaer i alfabetisk rækkefølge** (efter navnet på sidens sprog, ™ ignoreres; "The Legend of Zelda" under T). Temaet **Ninja slettet** (tomt, forvekslet med Ninjago).
- **Tema-fotos:** Sonic (Thomas' foto, Sonic i ringen) og Icons (Balrog 10367, valgt af Thomas frem for Sherlock). Filer `public/img/lego/themes/sonic.jpg`, `icons.jpg` (480 px).

## Regler for webarbejdet (Thomas 20-11)
- **Byg intet før Thomas har sagt ja. Læg intet ud (push til `main`) før Thomas har sagt "læg det ud".** Arbejd på arbejdsgrenen indtil da.
- **Gør præcis det, der bedes om.** "Fjern teksten bread slicers" = kun de ord, ikke hele teksten (fejl 20-11).
- Eksempelsider giver **stil**, ikke indhold (fejl 20-11: Claude lavede en "vinylplade" ud fra Stone Groove).
  "Layout som det første" = **opbygningen** (segl, velkomst, tre afdelinger), ikke den gamle stil (fejl 20-11).
- **Ingen LEGO.com-billeder/ikoner** (varemærke/ophavsret, juridisk ikke tjekket). Kun Thomas' egne fotos.
- **eBay-salgsfotos må ikke bruges som designbilleder** (forside/ikoner) – kun i galleriet for det sæt, de viser.
- Fotos gøres mindre og EXIF/GPS fjernes, før de lægges i `public/img/`.
- Skærmbilleder sendes fra computer + iPhone. Symmetri på forsiden måles (Playwright), ikke gættes.

## Sådan ser siden ud NU
- **Stil:** næsten hvid baggrund, marineblå menubjælke + bund med farvestriber (blå/sennep/rød/orange), Anton (overskrifter),
  Oswald (etiketter), Courier Prime (brødtekst), Playfair Display ("Welcome to C T S."). Skrifter ligger på siden selv.
- **Forside:** magasinlinje øverst ("Copenhagen · Denmark ——— Issue No. 01 · 2026"); seglet (400 px) med to fede tekstfelter på hver side
  ("About CTS · N°01 – A small Danish business…" / "Found · Restored · Passed on – We find them…").
  Under: symmetrisk rombe (370 px fra midten alle veje): **LEGO** venstre, **Retro Design** højre, "Welcome to C T S." + farvestriber i midten,
  **Copenhagen Services** nederst. Runde billedvinduer med hvid "+"-knap:
  LEGO = Thomas' foto af **borg 375** (æskens forside), Retro = Thomas' **teak-lampe** (vinduet retoucheret til tapet), Services = marineblå + by-ikon.
  Retro-tekst: "Lamps, furniture and other Scandinavian classics." Ingen "Choose a department".
- **LEGO-siden** (`/lego/`): grå boks "Themes" med 28 runde tema-cirkler i alfabetisk rækkefølge. Mærket viser antal sæt ("1 SET" / "13 SETS"); 1 sæt → sættets side,
  flere → **temaside** `/lego/theme/<slug>/` (kort med nr., navn, stand-mærke, pris). Foto-cirkler: Castle (375), Star Wars (Obi-Wan), Games (3845), Bionicle (70783), Sonic, Icons (Balrog);
  resten farve + forbogstaver. Tomme temaer nedtonet "Coming soon". Nye temaer 27-11: Ideas, Promotional, Icons, City, Speed Champions, Ninjago, DC Super Heroes,
  Disney, Fortnite, Minecraft, Sonic, Seasonal, Technic, BrickHeadz.
- **Stand-mærke** på alle salgssider: "New, sealed" / "Neu & OVP" (sennep) eller "Used" / "Gebraucht". Nye sæt: "In stock – x copies", "Factory sealed – never opened",
  felterne Dele/Minifigurer skjules, når de ikke kendes. Tekst kun fakta (ingen opfundet salgstekst).
- **Salgsside 75135 Obi-Wan's Jedi Interceptor** (`/lego/75135/`), opbygning som LEGO.com-produktside:
  pris **€60** (Thomas 20-11), stand 9/10, 215 dele, 2016, minifigurer Obi-Wan Kenobi + R4-P17, SKU 261118-75135.
  Galleri med **9 fotos** (Drive 261118-75135.01–.09, æskens forside først, skæve drejet), salgstekst EN+DE, "What's included", specifikationer.
  **Købsknap grå** ("Buying here – coming soon"). Kilder: cts-app → Lager/Indkøb (stand, æske-note), "261118 Sortering" (alle dele fundet).
  215 dele/2016 = Claudes viden, passer med arket (ikke slået op).
- **Salgsside 3845 Wild Wool / Shave a Sheep** (`/lego/3845/`, lagt ud 20-11): pris **€15** (Thomas), stand 9/10, 118 dele (talt fra den rene sorteringsliste),
  2010, tema Games, ingen undertema, minifigurer "–". Galleri 4 fotos: Thomas' foto sendt i samtalen (forside) + Drive 261118-3845.01–.03.
  Tekst EN+DE: brætspil 2–4 spillere, 5+, 10–15 min. (fra æsken), sæt/ulv/terning bygges selv; med: alle 118 dele, LEGO-terning, byggevejledning,
  spilleregler, original æske. Kilder: Indkøb (stand 9, æske Ja, vejledning ✓, komplet ✓, "Alt er fint"), DB (Games, 2010). Købsknap grå.
  Thomas sagde "fotos kommer" – kun de 3 i Drive pr. 20-11; flere fotos → sæt dem i galleriet.
- Skabelonen tåler nu sæt uden undertema og uden minifigurer (`subtheme?`, "–").
- **Retro, Services, Privatliv:** simpel "coming soon"-side i ny stil. Kontakt: "CTS mail – coming soon".

## Teknik
- Repo **CTSDK/cts-web**, Astro 7.4.13, `base: /cts-web`. Push til `main` → GitHub Actions bygger og udgiver (Pages = GitHub Actions, slået til 20-11).
- Filer: tekster `src/i18n/ui.ts`; stil `src/styles/global.css`; forside `src/components/views/Home.astro` + `src/components/Doors.astro`;
  LEGO `src/components/views/Lego.astro`, sæt-side `LegoSet.astro`, **data `src/data/lego.ts`** (temaer + sæt; nyt sæt = nyt objekt).
  **Nyt sæt (fast måde, 20-11):** data fra Indkøb + DB + ren sorteringsliste (antal dele); fotos fra Drive `CTS/Lager/<købsdato>/` (download via Drive-forbindelsen),
  1600 px + miniature 240 px, EXIF fjernet (PIL `exif_transpose`); objekt i `sets` + `set`/`photo` på temaet; kopiér `src/pages/lego/75135.astro` og `de/lego/75135.astro`
  med nyt nummer; `npm run build`; Playwright-skærmbilleder pc + iPhone; push arbejdsgren → "læg det ud" → push til `main`.
  Billeder: `public/img/lego/75135/`, `public/img/lego/3845/`, `public/img/lego/themes/`, `public/img/retro/`.
- **Fotos til nye sæt (fast måde, 30-11):** Thomas tager fotos i appen → Drive `CTS/Lager/Nyt LEGO/<lagernr>/<lagernr>.NN.jpg` (mappe-id `1aIckVJW8-O4KfkJ1SgoJWLf8c5E6CX3y`).
  Claude henter (hjælpe-agent, laver også oversigtsbillede) → viser Thomas → tjekker nr./dele på kassen mod `nyt.ts` → **kassens forside altid først** (Thomas 30-11),
  så bagside → `public/img/lego/<sætnr>/01.jpg, 02.jpg` + `t-01/t-02` (1600/240 px, EXIF væk) → én linje pr. sæt i `src/data/nyt-fotos.ts` (bredde/højde) → build → skærmbilleder.
  Appens rækkefølge (.01/.02) er ikke altid forside først – tjek hver gang. Fra app v35 (04-12) kan Thomas selv slette, flytte, beskære og dreje fotos i appen
  (numrene skifter) → siden opdateres IKKE af sig selv; spørg Thomas, om fotos af sæt, der allerede er på siden, er ændret, og hent dem igen.
- **Nye sæt (27-11):** data genereret i `src/data/nyt.ts` (fra arket "Nyt LEGO lager": Rebrickable navn/år/dele, Brickset tema, antal = købt) → lægges ind i `sets`
  i `lego.ts`; sider via `src/pages/lego/[no].astro` + `de/lego/[no].astro`; temaside `LegoTheme.astro` + `lego/theme/[slug].astro`. Antal på lager: se "Rutine" nedenfor.
- `cts-web` har sin egen korte kopi af disse noter (`CLAUDE.md` + `docs/noter/web.md`).

## Rutine: nye LEGO-sæt og lager på web (Thomas 29-11: "A og 1")
Mål: sæt i arket "Nyt LEGO lager" står på hjemmesiden samtidig eller lige efter. Thomas siger stadig **"læg det ud"** – intet lægges ud automatisk.
1. **Når Claude skriver nye sæt i arket** (Nyt LEGO køb/lager): websiden laves i **samme opgave** (med i det samlede forslag til Thomas).
2. **Ved hver ny samtale:** Claude læser `'Nyt LEGO lager'!A3:A`, `I3:I` og `R3:R` (Lagernr., På lager, Fotos) → skriver "N-xxxx antal fotos" pr. linje i en fil i scratchpad →
   `node scripts/tjek-nyt.mjs <fil>` i `cts-web`. Script ændrer intet; viser *mangler på web*, *på web men ikke i arket*, *antal forskelligt / UDSOLGT*
   og (fra 04-12) **fotos i appen, men ikke på web** → foreslå at lægge dem på (fast måde ovenfor). "Flere fotos i appen end på web" er ofte med vilje
   (uskarpe springes over: 21348.04, 60445.02, 76450.04). 04-12 manglede 15 sæt fotos på web, fordi tjekket ikke så på fotos – derfor udvidet.
   Ingen forskelle → sig det i én linje og fortsæt med dagens opgave. Forskelle → fortæl Thomas og foreslå rettelsen.
   (Køb lavet i appen går direkte i arket – derfor tjekket ved start.)
3. **Fast fremgangsmåde for rettelsen:** nyt sæt → nyt objekt i `src/data/nyt.ts` (navn/år/tema/undertema/antal fra arket, dele fra Rebrickable API,
   `gwp` = Brickset "Gift with Purchase", `reward` = "Insiders Reward", `gwpMonth` "ÅÅÅÅ-MM" = købsdato for gaver); nyt tema → cirkel i `themes` i `lego.ts`.
   Salg → ret `stock`. **Udsolgt (0):** Thomas vælger første gang, om sættet vises som udsolgt eller fjernes – skriv valget her.
   Så `npm run build` → skærmbilleder pc + iPhone → push arbejdsgren → Thomas "læg det ud" → `main`.

## NÆSTE (forslag – kræver Thomas' ja)
1. **Fotos af kasserne** til de øvrige 15 nye sæt → Thomas tager dem i appen (appen viser nu "X sæt mangler fotos") → galleri (fast måde ovenfor;
   hjælpe-agent henter fra Drive, laver 01/02(/03/04) + oversigt, tjekker nr./dele på kassen). Når Thomas siger "læg dem ud", må de lægges ud.
2. Flere tema-fotos fra Thomas' egne fotos af kasserne (som Sonic/Icons) – Thomas sender, Claude viser prøver først.
3. **Priser** på de nye sæt (mål ≥ vejl. pris +30 %) – først når de er udgået. Købsknapper (eBay-links eller webshop).
4. Retro Design-siden, CTS-mail, Copenhagen Services, eget domæne, webshop (se plan).

## Plan (langsigtet, uændret)
- Katalog: LEGO + Retro fra arkene (kun offentlige kolonner – aldrig indkøbspris/noter). Fotos fra Drive kopieres til siden (Drive-fotos må ikke deles "alle med linket").
- eBay-salg registreres automatisk i arket (idé i okonomi.md).
- **Webshop** (når CVR m.m. er på plads): arket er "sandheden". Mod dobbeltsalg: kunden betaler/reserverer → Thomas fjerner sættet fra eBay →
  **først derefter ordrebekræftelse**; vinder eBay kapløbet → webordre annulleres + refunderes. Betaling via tjeneste med egen betalingsside
  (Stripe/Shopify/MobilePay – **ikke tjekket**). Skal undersøges: handelsbetingelser, moms, fragt, eBays straf for annullering (ikke tjekket).
- Sikkerhed: statisk side, ingen cookies/sporing, kortdata kun hos betalingstjenesten, regnearket aldrig offentligt, ingen nøgler i repo,
  to-trins-login på GitHub + CTS-Google (**ukendt om slået til – spørg Thomas**).
