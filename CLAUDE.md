# CTS – hovednote (læses først, hver gang)

Ejer: Thomas, **Copenhagen Treasures & Services (CTS)**, Danmark. **Sprog i svar og app: dansk.**
Thomas koder ikke selv: forklar i almindeligt dansk, ét trin ad gangen, med præcise klik. Korte, direkte svar.

## Områder – find den rigtige note
| Område | Hvad | Note |
|---|---|---|
| **Lego** | Køb, klargøring, lager, salg af LEGO. CTS-appen + regnearket *cts-app* | `docs/noter/lego.md` |
| **Retro Design** | Salg af andre ting end LEGO (brødskærere, lamper …) + **Playmobil** (børnenes gamle sæt, sælges i 3 lots) | `docs/noter/retro.md` |
| *Vejledning* | Sådan arbejder Thomas med Claude (start, afslut, hukommelse) | `docs/SAADAN.md` |
| **CTS Web** | Hjemmeside for hele CTS (forside + LEGO / Retro Design / Copenhagen Services), repo `CTSDK/cts-web` | `docs/noter/web.md` |
| **Økonomi** | Overordnet for hele CTS: Lego + Retro + andre udgifter (Claude, emballage, Excel …), skat | `docs/noter/okonomi.md` |

Thomas skriver bare, hvad dagen handler om. Claude er hovedagent: læser hovednoten + områdets note og laver opgaven.
Store, opdelelige opgaver kan sendes til hjælpe-agenter (de læser samme noter). Små skridt laves direkte.
**Hjælpe-agenter til læsning/opslag** (PDF'er, mails, Sheets-opslag, gennemgang) startes med `model: "sonnet"`; kode og planlægning bruger den store model.

## Arbejdsregler (Thomas)
- **Læg ALDRIG noget ud (hjemmeside/app) før Thomas har sagt "læg det ud".** **Gør præcis det, der bedes om – ikke mere** (20-11: "fjern bread slicers" ≠ fjern hele teksten).
- **Byg ALDRIG før Thomas har sagt ja** (20-11: Claude startede for tidligt). Tænk følgerne igennem i forslaget (01-12: "ingen købsdato" for egen samling betød også "ingen butik" – Claude glemte det). **Alle spørgsmål samlet FØR der bygges.** Ikke gæt-og-flag bagefter. Diskutér muligheder før der bygges.
- **Skeln mellem planlagt, bygget og testet.** Påstå ikke, at noget virker, før det er testet.
- **Aldrig fakta fra hukommelsen i data** (fx sætnavn/tema/år). Kun det Thomas giver, eller et opslag hvor kilden vises.
  Uoverensstemmelse → spørg før der skrives. **Før der skrives i arket: vis præcis hvad, og vent på Thomas' ja.**
- **Samme fremgangsmåde hver gang** ved ny maskinrumskode (se lego.md). Skal noget gøres anderledes: forklar hvorfor og vent på ja.
- Ingen data, nøgler eller regnearksfiler i GitHub. Rør ikke data uden aftale.
- **Én godkendelse pr. opgave:** Claude samler alt (hvad der skrives, flyttes, omdøbes, slettes) i ét samlet forslag → Thomas siger ja én gang →
  hele opgaven udføres uden flere spørgsmål. Spørg ikke igen om dele af en godkendt opgave.
- **Anbefal kun det, der virker.** Råd om programmer/apps/fremgangsmåder skal være tjekket (kilde vist) – ellers sig tydeligt "ikke tjekket".
  (08-11: Ctrl+P i Messenger gav ikke hele tråden.)
- Thomas' ASUS: F5 er lysstyrke – brug **Ctrl+Shift+R** til genindlæsning.

## Arbejdsform
- **Ny samtale efter hver "afslut" (fra 08-11, for at spare forbrug).** Noterne er overleveringen (handoff): en ny samtale læser hovednoten +
  områdets note og fortsætter derfra. Alt vigtigt skal derfor stå i noterne ved afslut. Midt i en opgave bliver vi i samme samtale.
- **Start:** Thomas skriver bare, hvad dagen handler om. Claude læser denne note + områdets note og går i gang.
  **Altid ved start (Thomas 29-11):** tjek "Nyt LEGO lager" mod hjemmesiden (`cts-web/scripts/tjek-nyt.mjs`, se web.md → "Rutine"). Én linje, hvis alt passer.
- **Uddeling (sparer hukommelse):** opgaver der kræver meget læsning – store opslag i Sheets, PDF'er/billeder, gennemgang af kode,
  undersøgelser – sendes til en hjælpe-agent med hovednoten + områdets note, og kun resultatet kommer tilbage.
  Små skridt og dialog med Thomas laves direkte.
- **Afslut:** Thomas skriver **"afslut"** → fast rutine i `.claude/commands/afslut.md` (noter opdateres, GitHub + Drive, kort opsummering).
- Noterne beskriver kun, hvordan det ER nu, og hvad der er NÆSTE – forældet historik slettes ved hver afslutning.
- Slå præcist op i Sheets (små områder), ikke hele faner.

## Google-forbindelse (CTS-kontoen)
Connectors Google Drive + Google Sheets virker. Regneark **cts-app**: `1cCBaGigDN0c5UK3iIKL8GDtNKwNqVHq-PnuEclieGvw`.
Drive-mappe **CTS/Noter** (læse-kopi af noterne): id `1dCTDB4xGkJTLc7bL156aiNAGqDjHkxJ0`. Maskinrummet (1.7.0, `synkNoter`) henter noterne fra GitHub
hver nat kl. ~3 og ved CTS → Kopiér noter til Drive. Kopiér ikke noterne gennem samtalen (koster hukommelse).
- **Gmail (CTS-kontoen ctsdanmark@gmail.com):** ✓ forbundet 07-11 (søgning testet). Kun til CTS – Thomas har givet lov til at Claude læser den.
  Thomas' private mail er t.clifford.pejtersen@gmail.com – derfra videresender han bilag (fx CoolRunner-mail 07-11, tråd-id 1a1b5f1995767b0a, ikke læst endnu).
- ✓ Læse/skrive celler, oprette/slette faner og rækker. ✓ Søge, oprette, omdøbe, flytte filer i Drive.
- ✗ Apps Script-koden kan ikke opdateres via forbindelsen – Thomas kopierer koden ind.
- **Del aldrig regneark/mapper med "alle med linket"** – id'erne står på GitHub (offentligt).
- Flag-emojis ser forkerte ud, når Claude læser Docs via forbindelsen – de er rigtige i dokumentet.

## Næste (pr. 15-12-2026, aften)
0000. **Bilag-fejlen LØST 15-12** (maskinrum 2.7.1 indkopieret + testet med B196–B197): alt fra Udfør bilagsplan bliver først synligt, når Thomas trykker OK.
   Claude tjekker først efter OK og skriver aldrig rækkerne selv. Se okonomi.md.
   **Mails (Thomas' ja 15-12):** mærk behandlede mails som læst + flyt til etiketter CTS/Regnskab/Varekøb nye sæt (2020), …/Varekøb private (2010), …/Fragt (3030),
   …/Cashback; behold "CTS/Bilag behandlet"; sæt den også på CoolRunner-mailen 15-12. Uafsluttede (2 LEGO-fakturaer, Amazon 40809, ikke-regnskab) bliver i Indbakken.
   **Ikke gjort:** Gmail-forbindelsen mangler tilladelse til at ændre mails (afvist 2 gange 15-12). Thomas forbinder Gmail igen (alle tilladelser) → NY samtale →
   "sortér mailene" → Claude gør det uden at spørge igen (Thomas' ja 15-12). Virker det stadig ikke: foreslå at maskinrummet gør det (GmailApp har adgang) – kræver ja.
   LEGO-fakturaer 1247342458 + 1247342456 (11387 restordrer) = B196–B197 ✅ 15-12. Mangler stadig faktura: 11387 i T525003578 (K105) og T525539507 (K117).
000. **Køb af sæt der udgår 2027 – se lego.md → "Udgår 2027 og priser".** Fanerne "Udgår 2027 (Brickset)" (403 sæt) og "Prislog" er bygget og
   kontrolleret 04-12 (0 fejl). **Næste (Claude foreslog, Thomas ikke valgt endnu):** 1) købsliste (rating + bedste rabat + udgår, juli 2027 først),
   2) kampagner hos LEGO (x2/x4 point, GWP) via Brickset-nyheder, 3) nyt pristjek → nye linjer i Prislog. **Skriv altid efter sætnummer** (Thomas sorterer fanerne).
00. **Nyt LEGO – se lego.md → "Nyt LEGO".** "Nyt LEGO køb" 132 linjer (K001–K132), **204 sæt, 77 lagernumre** (sidste køb: 30-11 LEGO.com ×5 + Amazon.de, føtex 04-12).
   15-12: 10367 (ToySpace K064) sendt retur → 0 stk (kreditnota B190); tulli-rabat trukket fra K001/K002 (B191); 76470 ×2 faktureret (B189).
   Næste: Thomas videresender **manglende fakturaer** (9 LEGO.com fra 20.–27.11 + restordrer 11387 ×4 fra 30-11, liste i lego.md) og
   Amazon-kronebeløbet for 40809 ×3, når det er trukket → Claude laver bilag (konto 2020, næste **B198**) og fylder Fakturanr./beløb.
   **Spørg Thomas:** skal 30724 (9,60 kr, BR-mærker) have bilag? Skal BR-mærker regnes som værdi (som insiderpoint)? Ikke aftalt.
   Cashback afventer: 2.027,40 kr i arket (= 1.784,26 fra 20.–27.11 + 243,14 fra 30-11), op til 12 uger.
   **Rigtige penge pr. 04-12** (arkets række 1): betalt 87.321,12 kr (inkl. fragt) − cashback 2.027,40 − optjente point 58.484 p (2.924,20 kr) = **82.369,52 kr**.
   (15-12: betalt nu 86.331,12 efter retur 10367 + tulli-rabat – læs række 1 igen ved næste opgørelse.)
   Point mangler stadig for restordrerne 76300 ×2, 11387 ×4, 76470 ×2 (kommer ved fakturering). Amazon 40809 ×3 ikke med (kronebeløb mangler). Skat af insiderpoint: venter – revisor senere.
   **App v42 (lagt ud 08-12):** fotos tages uden beskæringsvindue og bliver på telefonen ("ikke sendt") → **Redigér alle** (Forrige/Næste/Slet/Drej)
   → **Send alle**. v41 ✅ Thomas 08-12 ("ser ud til at virke"); v42 ikke set hos Thomas endnu. Se lego.md.
   **Hjemmesiden følger ikke med**, når fotos ændres i appen – se web.md.
   **LEGO-tilbudsvagt (repo cts-tilbud): sat på PAUSE af Thomas 04-12** (ntfy virker ikke for ham; kunne ikke slettes herfra). Pristjek laves i stedet i samtalerne.
0. **CTS Web:** live; 3 brugte sæt med pris + **79 nye sæt** uden pris; **64 har fotos** (15-12: 7 sæt mere + 10367 lager 2, lagt ud `24888c9`).
   Næste: fotos af de øvrige 15 nye sæt (Thomas tager dem i appen). Husk start-rutinen (tjek-nyt). 71854: navnet i arket beholdes ("… & Dragon Zane",
   Thomas 08-12), selv om kassen og Brickset kun skriver "Cole's Mission Mech". Se web.md.
1. **Lego-sortering:** app v29 ✅. Køb 261118: Thomas sorterer i appen. **Første rigtige "Færdig – overfør" mangler** – tjek Indkøb bagefter.
   App v25 (Lager: "Alle købsdatoer") ikke testet hos Thomas.
   Idé (05-12, ikke aftalt): billeder af dele, der ikke kan hentes, står tomme til genindlæsning – appen kunne prøve igen + vise besked. Spørg Thomas.
2. **Playmobil (Retro):** færdig 04-12 – 3 salgsmapper med engelsk tekst, collage-forside og fotos i Drive `CTS/Retro/Playmobil`. Thomas lægger dem på
   eBay/Catawiki. Fjernet fra appen (v36); **maskinrummets Playmobil-kode fjernes ved næste kodeindkopiering**. Se retro.md.
3. **Retro:** Thomas tester et rigtigt køb i appen → Claude tjekker "CTS Retro". Derefter Lager + annoncer. Se retro.md.
4. **Salg 15-12:** Claude registrerede 2 eBay-salg direkte i Salg 2026 (Thomas: "det skal du"): 6509 (14-12, Laigueglia) og 6633 (20-11, Karlsruhe), bilag B192–B195.
   Thomas 15-12 ("det skal jeg ikke. det skal du"): Claude registrerer salgene ud fra eBay-ordre + CoolRunner-mail (samme kolonner som appen: A dato, B SKU,
   C by+land, D eBay, F fragt ud kr, G gebyr €, H sæt €, I fragt ind €, O ordrenr.; rækker indsættes øverst fra række 4). Vis først, vent på ja.
5. **Løbende bilag:** Thomas videresender til CTS-Gmail (eller lægger i Drive `CTS/Indbakke til Claude`) → Claude henter selv + laver Bilagsplan → Thomas kører Udfør bilagsplan.
6. **Thomas, når der er tid:** gamle bilag (Område) i CTS Økonomi → Bilag; 2 manglende San Martino-kvitteringer.
7. Senere: "Salg fra eBay-PDF i appen" + kolonne Q Sporingsnr (okonomi.md); webshop (web.md).
8. **Ikke hastende – repoet er offentligt:** noterne (mails, id'er, bilag/skat) kan læses af alle. Plan: noter → privat repo `cts-noter` (se tidligere aftale i git-historik 22-11).

## Status pr. 15-12-2026
- ✅ **App v42** (lagt ud 08-12, alle tests grønne; v42 ikke set hos Thomas) + **maskinrum 2.7.1** (indkopieret 15-12). Fotos: "ikke sendt" → Redigér alle → Send alle.
  Versionen står nederst under Mere. Appen virker på iPhone, iPad og computer (https://ctsdk.github.io/cts-app/).
- ✅ **Maskinrum** (Code.gs): Gem bilag fra Gmail, Udfør bilagsplan, økonomi-ark, Retro, Lego-sortering, Nyt LEGO (+ gammel Playmobil-kode, fjernes).
- ✅ Netværk: Rebrickable (API-nøgle som netværkshemmelighed) + img.bricklink.com tilladt.
  **Brickset:** siderne læses direkte med curl (testet 04-12, fx brickset.com/sets/10367-1 → navn, tema, år, klodser, RRP £/$/€, Launch/exit, EAN).
  **Brickset API v3** (https://brickset.com/api/v3.asmx/{metode}, `apiKey`): nøgle i miljøvariabel `BRICKSET_API_KEY` (vis ALDRIG værdien). ✅ Testet og brugt 04-12
  (getSets med flere sæt pr. kald – tæller i daglig grænse; checkKey tæller ikke). Giver rating, stemmer, tema, klodser, RRP € (DE), forventet udgår (skøn).
  **Brickset /buy med dansk cookie** giver LEGO.com DK-priser og vejl. pris i kr – se lego.md.
  Blokeret/ubrugeligt: lego.com, Proshop, Prisjagt, Saxo (403), PriceRunner (bot-blok), BR/Elgiganten (JS), Coolshop (ikke i netværk). Virker: Toyspace, Legekæden.
- ✅ **CTS Økonomi** (`1hZYLXBu1lneLP0l5JD09HI2ah1_-k4sZSxRDi-HtxLM`): Overblik, Bilag (til B197), Udgifter, Skat, Kontoplan (ny konto 2020), Bilagsplan.
- ✅ Drive: `CTS/Indbakke til Claude` (flyttet/omdøbt 27-11, samme id). Claude kan selv hente bilag fra CTS-Gmailen og lægge dem i Drive.
- ✅ **CTS Retro** (`1FQh_UuorscBSh59KYfhB4x6ufyJT5nNeRyA1renVpbc`); ingen rigtige køb endnu.
- ✅ Bilagsnr: 2026 næste **B198**; 2025 næste B029.
- ✅ **CTS Web** live: https://ctsdk.github.io/cts-web/ (EN+DE). 79 nye sæt, 64 med fotos (seneste udgivelse 15-12, `24888c9`).
- ✅ Noter kopieres til Drive CTS/Noter hver nat. Gmail-forbindelse virker.
