# CTS – hovednote (læses først, hver gang)

Ejer: Thomas, **Copenhagen Treasures & Services (CTS)**, Danmark. **Sprog i svar og app: dansk.**
Thomas koder ikke selv: forklar i almindeligt dansk, ét trin ad gangen, med præcise klik. Korte, direkte svar.

## Områder – find den rigtige note
| Område | Hvad | Note |
|---|---|---|
| **Lego** | Køb, klargøring, lager, salg af LEGO. CTS-appen + regnearket *cts-app* | `docs/noter/lego.md` (+ undernoter, se tabellen øverst i lego.md) |
| **Retro Design** | Salg af andre ting end LEGO (brødskærere, lamper …) + **Playmobil** (børnenes gamle sæt, sælges i 3 lots) | `docs/noter/retro.md` |
| *Vejledning* | Sådan arbejder Thomas med Claude (start, afslut, hukommelse) | `docs/SAADAN.md` |
| **CTS Web** | Hjemmeside for hele CTS (forside + LEGO / Retro Design / Copenhagen Services), repo `CTSDK/cts-web` | **cts-web** → `docs/noter/web.md` |
| **Økonomi** | Overordnet for hele CTS: Lego + Retro + andre udgifter (Claude, emballage, Excel …), skat | `docs/noter/okonomi.md` |
| *Teknik* | Kode, tests, kodetrin for maskinrummet, netværk/Brickset/Rebrickable | `docs/noter/teknik.md` |

Undernoter under Lego: `sortering.md` (sorteringslister; id'er i `sorteringslister.md`), `poser.md` (pak i poser), `loese-dele.md` (lager over løse dele og figurer), `nyt-lego-koeb.md` (fakturaer/cashback/point), `priser.md` (udgår 2027, pristjek).
**Læs kun de noter, opgaven kræver.**

Thomas skriver bare, hvad dagen handler om. Claude er hovedagent: læser hovednoten + områdets note og laver opgaven.
Store, opdelelige opgaver kan sendes til hjælpe-agenter (de læser samme noter). Små skridt laves direkte.
**Hjælpe-agenter til læsning/opslag** (PDF'er, mails, Sheets-opslag, gennemgang) startes med `model: "sonnet"`; kode og planlægning bruger den store model.

## Arbejdsregler (Thomas)
- **Læg ALDRIG noget ud (hjemmeside/app) før Thomas har sagt "læg det ud".** **Gør præcis det, der bedes om – ikke mere** (20-11: "fjern bread slicers" ≠ fjern hele teksten).
- **Byg ALDRIG før Thomas har sagt ja** (20-11: Claude startede for tidligt). Tænk følgerne igennem i forslaget (01-12: "ingen købsdato" for egen samling betød også "ingen butik" – Claude glemte det). **Alle spørgsmål samlet FØR der bygges.** Ikke gæt-og-flag bagefter. Diskutér muligheder før der bygges.
- **Skeln mellem planlagt, bygget og testet.** Påstå ikke, at noget virker, før det er testet.
- **Aldrig fakta fra hukommelsen i data** (fx sætnavn/tema/år). Kun det Thomas giver, eller et opslag hvor kilden vises.
  Uoverensstemmelse → spørg før der skrives. **Før der skrives i arket: vis præcis hvad, og vent på Thomas' ja.**
- **Samme fremgangsmåde hver gang** ved ny maskinrumskode (se teknik.md → "Faste kodetrin"). Skal noget gøres anderledes: forklar hvorfor og vent på ja.
- Ingen data, nøgler eller regnearksfiler i GitHub. Rør ikke data uden aftale.
- **Én godkendelse pr. opgave:** Claude samler alt (hvad der skrives, flyttes, omdøbes, slettes) i ét samlet forslag → Thomas siger ja én gang →
  hele opgaven udføres uden flere spørgsmål. Spørg ikke igen om dele af en godkendt opgave.
- **Anbefal kun det, der virker.** Råd om programmer/apps/fremgangsmåder skal være tjekket (kilde vist) – ellers sig tydeligt "ikke tjekket".
- Thomas' ASUS: F5 er lysstyrke – brug **Ctrl+Shift+R** til genindlæsning.

## Arbejdsform
- **Ny samtale efter hver "afslut" (fra 08-11, for at spare forbrug).** Noterne er overleveringen (handoff): en ny samtale læser hovednoten +
  områdets note og fortsætter derfra. Alt vigtigt skal derfor stå i noterne ved afslut. Midt i en opgave bliver vi i samme samtale.
- **Start:** Thomas skriver bare, hvad dagen handler om. Claude læser denne note + områdets note og går i gang.
  **Altid ved start (Thomas 29-11):** tjek "Nyt LEGO lager" mod hjemmesiden (`cts-web/scripts/tjek-nyt.mjs`, se cts-web `docs/noter/web.md` → "Rutine"). Én linje, hvis alt passer.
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
  Thomas' private mail er t.clifford.pejtersen@gmail.com – derfra videresender han bilag (CoolRunner-mail 07-11 er ikke læst endnu).
- ✓ Læse/skrive celler, oprette/slette faner og rækker. ✓ Søge, oprette, omdøbe, flytte filer i Drive.
- ✗ Apps Script-koden kan ikke opdateres via forbindelsen – Thomas kopierer koden ind.
- **Del aldrig regneark/mapper med "alle med linket"** – id'erne står på GitHub (offentligt).
- Flag-emojis ser forkerte ud, når Claude læser Docs via forbindelsen – de er rigtige i dokumentet.

## Næste (pr. 02-01-2027) – detaljer står i områdets note
1. **Løse dele, køb 261221:** 26 sæt fundet, alle har sorteringsliste og sorteres i appen. Thomas sorterer videre og sender figurer/dele med tryk eller næste sæt (BrickLink-tekst + €) → `loese-dele.md`.
2. **Fotos i appen (Thomas):** 19 nye sæt mangler fotos, bl.a. 10354, 11373, 40693, 40761, 40893 → Claude lægger dem på hjemmesiden (`web.md` i cts-web).
   41843 står stadig som nyt på hjemmesiden, men er brugt nu: fjernes, når Thomas siger "læg det ud". Start-tjekket mod hjemmesiden er ikke kørt 01/02-01.
3. **Pakning (Thomas):** 10262 (godt i gang) og 10316 (kun figurerne lagt) pakkes videre i appen → `poser.md`. **41843** (bygget, skilles ad; nu brugt: 261121-41843) er klar i appen, ikke startet → `sorteringslister.md`. Nye sæt får altid counterparts og extras med (`sortering.md`). Første rigtige "Færdig – overfør" i "Sortér dele" mangler.
4. **Nyt LEGO:** Thomas videresender manglende fakturaer (9 LEGO.com 20.–27.11, 11387-restordrer) + Amazon-beløb for 40809 ×3 → Claude laver bilag.
   Åbne spørgsmål (BR-mærker/30724), cashback, point → `nyt-lego-koeb.md`.
5. **Bilag og køb løbende:** Thomas videresender kvitteringen til CTS-Gmail og sætter samtalen med sælger ind → Claude skriver alt ind og laver Bilagsplan
   → Thomas kører Udfør bilagsplan og trykker OK → først derefter tjekker Claude (okonomi.md).
6. **Salg:** Claude registrerer eBay-salg selv (vis først, vent på ja) – okonomi.md. Seneste: 6692-b (28-12). Decemberoversigten fra eBay kommer primo januar.
7. **Udgår 2027 / køb:** Thomas vælger næste skridt (købsliste, kampagner, nyt pristjek) – `priser.md`. Tilbudsvagten (cts-tilbud) er på pause.
8. **App, ikke set/testet hos Thomas:** v47 (figurens dele bag figuren), v42 (Redigér alle), v25.
9. **Retro:** Playmobil-lots lægges på eBay/Catawiki af Thomas; et rigtigt Retro-køb testes i appen.
10. **Thomas, når der er tid:** Område på gamle bilag; 2 San Martino-kvitteringer. Senere: "Salg fra eBay-PDF i appen" + kolonne Q Sporingsnr; webshop.
11. **Ikke hastende – repoet er offentligt:** noterne kan læses af alle. Plan: noter → privat repo `cts-noter` (aftale i git-historik 22-11).

## Status pr. 02-01-2027
- ✅ **App v47** (https://ctsdk.github.io/cts-app/) + **maskinrum 2.12.0** (indkopieret 25-12).
- ✅ **CTS Økonomi** (`1hZYLXBu1lneLP0l5JD09HI2ah1_-k4sZSxRDi-HtxLM`): bilag til B204, næste **B205**; 2025 næste B029.
- ✅ **CTS Retro** (`1FQh_UuorscBSh59KYfhB4x6ufyJT5nNeRyA1renVpbc`); ingen rigtige køb endnu.
- ✅ **CTS Web** live: https://ctsdk.github.io/cts-web/ – 83 nye sæt, 64 med fotos. Claude kan selv åbne siden fra 23-12.
- ✅ Netværk: Rebrickable, Brickset, Toyspace, Legekæden, ctsdk.github.io. Blokeret: se teknik.md.
- ✅ Noter kopieres til Drive CTS/Noter hver nat. Gmail-forbindelse virker (læse + etiketter/læst).
