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

Undernoter under Lego: `sortering.md` (sorteringslister), `nyt-lego-koeb.md` (fakturaer/cashback/point), `priser.md` (udgår 2027, pristjek).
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
  (08-11: Ctrl+P i Messenger gav ikke hele tråden.)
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
  Thomas' private mail er t.clifford.pejtersen@gmail.com – derfra videresender han bilag (fx CoolRunner-mail 07-11, tråd-id 1a1b5f1995767b0a, ikke læst endnu).
- ✓ Læse/skrive celler, oprette/slette faner og rækker. ✓ Søge, oprette, omdøbe, flytte filer i Drive.
- ✗ Apps Script-koden kan ikke opdateres via forbindelsen – Thomas kopierer koden ind.
- **Del aldrig regneark/mapper med "alle med linket"** – id'erne står på GitHub (offentligt).
- Flag-emojis ser forkerte ud, når Claude læser Docs via forbindelsen – de er rigtige i dokumentet.

## Næste (pr. 23-12-2026) – detaljer står i områdets note
1. **Nyt LEGO:** Thomas videresender manglende fakturaer (9 LEGO.com 20.–27.11, 11387-restordrer) + Amazon-beløb for 40809 ×3 → Claude laver bilag (næste **B199**).
   Åbne spørgsmål til Thomas (BR-mærker/30724), cashback, point → `nyt-lego-koeb.md`.
2. **Bilag løbende:** Thomas videresender til CTS-Gmail (eller Drive `CTS/Indbakke til Claude`) → Claude laver Bilagsplan → Thomas kører Udfør bilagsplan og trykker OK
   → først derefter tjekker Claude. Alle 2026-bilag i `2026/Bilag 2026`. Gmail-etiketter: se okonomi.md.
3. **Salg:** Claude registrerer eBay-salg selv (vis først, vent på ja) – se okonomi.md → "Salg registreres af Claude". Alle salg til 23-12 er med. Omsætning/lagerværdi: metode i okonomi.md.
4. **Udgår 2027 / køb:** Thomas vælger næste skridt (købsliste, kampagner, nyt pristjek) – `priser.md`. Tilbudsvagten (cts-tilbud) er på pause.
5. **CTS Web:** fotos af de sidste 15 nye sæt (Thomas tager dem i appen). Start-rutinen tjek-nyt hver gang.
6. **App:** Thomas kopierer maskinrum 2.11.0 ind; derefter pakkes 10316 (`sortering.md`). Bilag for 10316 mangler (køb 261221). v43 "Pak i poser" ✅ testet hele vejen hos Thomas (7965 overført 16-12; næste skridt: `sortering.md`). v42 (Redigér alle) ikke set hos Thomas; v25 ikke testet. "Sortér dele": første rigtige "Færdig – overfør" mangler; 10262 er klar til det (`sortering.md`).
7. **Retro:** Playmobil-lots lægges på eBay/Catawiki af Thomas; et rigtigt Retro-køb testes i appen; Playmobil-koden fjernes ved næste kodeindkopiering.
8. **Thomas, når der er tid:** Område på gamle bilag; 2 San Martino-kvitteringer. Senere: "Salg fra eBay-PDF i appen" + kolonne Q Sporingsnr; webshop.
9. **Ikke hastende – repoet er offentligt:** noterne (mails, id'er, bilag/skat) kan læses af alle. Plan: noter → privat repo `cts-noter` (aftale i git-historik 22-11).

## Status pr. 23-12-2026
- ✅ **App v44** (https://ctsdk.github.io/cts-app/, iPhone/iPad/computer) + **maskinrum 2.10.0** (indkopieret og prøvet 23-12). **v45 + 2.11.0** (over 30 poser, "1+2") lagt ud 23-12, maskinrummet ikke kopieret ind endnu – se sortering.md.
- ✅ **CTS Økonomi** (`1hZYLXBu1lneLP0l5JD09HI2ah1_-k4sZSxRDi-HtxLM`): bilag til B198, næste **B199**; 2025 næste B029. Se okonomi.md.
- ✅ **CTS Retro** (`1FQh_UuorscBSh59KYfhB4x6ufyJT5nNeRyA1renVpbc`); ingen rigtige køb endnu.
- ✅ **CTS Web** live: https://ctsdk.github.io/cts-web/ – 79 nye sæt, 64 med fotos.
- ✅ Netværk: Rebrickable, Brickset (sider + API-nøgle i `BRICKSET_API_KEY`), Toyspace, Legekæden. Blokeret: se teknik.md.
- ✅ Noter kopieres til Drive CTS/Noter hver nat (10 filer i listen `NOTER` i Code.gs, også undernoter + web.md fra cts-web; ✅ 2.8.1 kørt og tjekket i Drive 15-12). Gmail-forbindelse virker (læse + etiketter/læst).
