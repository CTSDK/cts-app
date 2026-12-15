# Område: Økonomi (overordnet for hele CTS)

Status pr. 04-12-2026: **økonomi-arket "CTS Økonomi" kører** (maskinrum 2.7.0). Bilag til **B188**. Varekøb af nye sæt (konto 2020) fra 27-11.

## Sådan er det nu
- **CTS Økonomi** (id `1hZYLXBu1lneLP0l5JD09HI2ah1_-k4sZSxRDi-HtxLM`, mappe `CTS/Økonomi`): Overblik, Bilag, Udgifter 2025/2026, Skat 2025/2026,
  Kontoplan, Bilagsplan + skjulte "Salg 2025/2026" (IMPORTRANGE fra Lego-arket, så Skat/Udgifter-formlerne virker uændret; adgang givet 08-11).
  Flyttet 08-11; tallene tjekket ens (2026 forskel = B133 kørsel 385,32, som kun står i økonomi-arket). Arkets id står i Script Properties (OEKONOMI_ID).
- **Lego-arket cts-app** beholder Indkøb, Indkøbslog, Salg 2025/2026 (bilagsnr i P), Lager, DB, DB Salgspriser, eBay-afstemning (lager). Salgsdato = betalingsdato.
- **Fanen Bilag:** én række pr. bilag (Bilagsnr, År, Dato, Type, Konto, Kontonavn, Modpart, Beløb, Valuta, Beløb DKK, Moms, Skattepligtigt, Område,
  Kobling, Fil-link, Note). 193 bilag pr. 08-11. Gamle journal-bilag har Område "Ukendt" – Thomas vælger Lego/Retro Design/Fælles/Privat (nogle er Retro).
- **Plan (Thomas' tegning):** Økonomi samler Lego, Retro Design og andre udgifter (Claude, emballage, Excel). CTS er ét firma (CVR kommer) → én skatteopgørelse.
- **Moms:** CTS er ikke momsregistreret → hele beløbet inkl. moms er udgiften. Købsmoms bygges til, når CTS bliver momsregistreret.

## Bilag i Drive: `CTS/Økonomi/Bilag`
- **`CTS/Indbakke til Claude`** (17xqS57VoqpSHcmY0AuKGmouoCnRiR-t7 – den gamle `Økonomi/Bilag/Indbakke`, flyttet + omdøbt 27-11; maskinrummet finder den på id):
  alt nyt lander her. **Claude kan selv hente bilag fra CTS-Gmailen** (download_gmail_attachment → kopi under /home/user → Drive create_file med
  `sha256:<hash>:<sti>`; virker ikke fra /root-stier). Mails uden PDF (BR, ToySpace) → Claude printer mailens HTML til PDF (Playwright).
  Thomas skal derfor bare videresende købsmails til CTS-Gmailen.
- `2025` (1tAEpFv5WH62PRmJEO4n_kpGLFBl1Olou) og `2026` (1PaUb_K1AwHbSDeC3A9VNOauzqLzJhoZR), hver med Salg, Fragt, Udgifter, eBay-rapporter (afregningsbilag slettet 08-11 – bruges ikke)
  + Bilagsjournal <år>.csv (gammel journal – kun arkiv). 2025 har også `Privat før CTS` (fragt før 07-07-2025, intet nr).
  2026 Fragt 12itNKTOELmSr1TNIQR3V2oy4NRPLzLAE · 2026 Salg 1wsJRYQnIQpmh5jCKQxhDnqRcqEB1gRST · 2025 Fragt 1pFhj2wAjespGcBo43wHQM_qs7WT41xfq.
- Gamle bilag (før 07-11) har gamle navne (`2026-09-02 - 3030 - CoolRunner Latina IT - 191,53 DKK.pdf`). Nye: **bilagsnr forrest**,
  fx `B159 261012 Fragt CoolRunner 000110673818 01-15293-04134.pdf`, `B155 261009 eBay 01-15293-04134 251001-6695.pdf`.
- **Dokumentation til et bilag** (fx DBA-/Messenger-samtale om et køb): samme bilagsnr, filnavn `B166 260916 Varekøb DBA-tråd.pdf`, samme mappe.
  Thomas laver hele samtalen som én PDF med Chrome-udvidelsen **GoFullPage** (virker, testet af Thomas 08-11) og lægger den direkte i Drive Indbakke.
- **Vi starter på en frisk (Thomas 08-11):** den gamle Claudes regler (Bilagssystem, afregningsbilag osv.) gælder IKKE. Gamle filer bevares kun som arkiv.
- **Varekøb dokumenteres med:** (1) betalingskvitteringen (fx MobilePay) og (2) samtalen om købet (DBA/Messenger, én PDF via GoFullPage) – samme bilagsnr.
- **Intet CVR-nummer endnu** → køb og salg er Thomas' private. Når CTS ApS oprettes med CVR, sælger Thomas det resterende lager direkte til CTS ApS.

## Bilagsnumre
- **B001, B002 …, én serie pr. år, starter forfra.** Fælles for salg, fragt, udgifter, varekøb. Salg: kolonne P (fx "B155, B159" = eBay + fragt). Udgifter: kolonne A.
- 2025: B001–B028 brugt → næste **B029**. 2026: B001–B178 brugt (B169–B178 = varekøb af nye sæt 27-11: LEGO 1246808182/1246664993, Proshop, tulli, ToySpace ×4, BR ×2; ✅ Udfør bilagsplan kørt af Thomas 27-11); B179–B183 = LEGO-fakturaer 1246918723/24/25 (27-11), 1242396252 (13-03), 1244279515 (13-07); ✅ kørt 28-11; B184–B188 = LEGO-fakturaer 1246960917/15/16 (01-12) + føtex 0913482765/0913482772 (04-12); ✅ kørt af Thomas 04-12; B189–B191 = LEGO 1247668586 (76470 ×2), kreditnota ToySpace (10367 retur), kreditnota tulli (rabat) – kørt 15-12; B192–B195 = eBay-salg 6633 (20-11, + CoolRunner 67,81) og 6509 (14-12, + CoolRunner 153,71) – kørt 15-12 → næste **B196**. Alle salg 2026 har bilagsnr (pr. 07-11).
- Uafklaret: kalenderår eller regnskabsår (spørg revisor).

## Sådan arbejder vi (testet 07-11)
0. **Andre bilag (2.1.1, ✅ testet 08-11):** mails fra Thomas' private mail med PDF/billede (fx MobilePay-kvittering, emne "Lego køb 261028") gemmes som
   `<emne>.pdf` i Indbakke af samme menupunkt. Findes uden etiket (sidste 120 dage); gemte beskeder huskes i Script Properties (ANDRE_BILAG_GEMT).
   PDF'er tages fra den rå mail (iPhone lægger dem ind i mailen). 2.0/2.1.0 gemte dem ikke (fejl rettet 08-11).
1. **Fragt:** Thomas videresender CoolRunner/GLS-mails til CTS-Gmailen → **CTS → Gem bilag fra Gmail** gemmer dem i Indbakke og sætter etiketten
   *CTS/Bilag behandlet*. CoolRunner-mail → PDF; GLS → faktura-PDF. Labels gemmes ikke. Tryk kun én gang (1.8.1 forhindrer dobbeltkørsel).
2. **eBay:** Thomas gemmer hver ordreside ("Einzelheiten zum Kauf") som PDF i Indbakke, navn "eBay <ordrenr>.pdf".
3. **Claude** (via hjælper) kobler bilag ↔ salg (sporingsnr/by/dato/beløb), fjerner dubletter, foreslår numre → skriver planen i **økonomi-arkets Bilagsplan**
   (A Bilagsnr, B Fil-id, C Nyt filnavn, D Mappe-id, E Celle fx "Salg 2026!P111" eller "Udgifter 2026!A18", F Status (tom), G Dato ÅÅÅÅ-MM-DD,
   H Type, I Konto, J Modpart, K Beløb, L Valuta, M Område, N Note) med ét kald.
4. **Thomas** godkender én gang og kører **CTS → Udfør bilagsplan**: omdøber, flytter, fletter numre ind i cellerne (Lego- eller økonomi-arket), skriver "OK"
   og (fra 2.1.0) tilføjer bilaget i fanen Bilag. Kan køres igen.
5. **Månedlig:** eBays månedsoversigt ("<Mon> 2026 statement.pdf") → `Bilag/<år>/eBay-rapporter` → afstemning mod Salg-fanen (sep+okt 2026 gjort 07-11).
- **Udgifter: skriv ALDRIG i D, H og K** (regnes af formlen i række 2 – en værdi dér stopper hele kolonnen; skete 07-11, rettet 08-11).
- Returfragt (pakke ikke afhentet) lægges til det oprindelige salgs Udgift Fragt i samme år; ellers i Udgifter (konto 3030). Fx Bielefeld 06-08-2026 F = 317,81;
  Brünzow-retur 07-02-2026 = Udgifter 2026 række 18 (B136).
- Delvise refusioner = som regel fragt refunderet ved køb i flere omgange. Står nogle gange netto uden kolonne J – Thomas: lad det være.

## Åbne punkter (Thomas tjekker)
- ✅ Afklaret 08-11: Feucht 6083 = 260217-6083-1 (eneste i Indkøb; "-1" er sætnummerets version, ikke a/b). 6846/6881 = 260906 (solgt før de blev gjort klar –
  det sker: en kunde spørger til et sæt, der lige er kommet hjem). Amöneburg: 6678-a og 6630-a er rigtige (B er på lager).
- **San Martino jan. 2026:** 3 salg à 169,85 (P167–169), kun 1 CoolRunner-kvittering (B135 på P168 – gæt). 2 kvitteringer mangler (Thomas' private mail?).
- **CoolRunner-mail 08-09-2026:** pakke ikke hentet 17.–26. aug., på vej retur → der kan komme en returregning.
- Siltakylä 2025: 3 GLS-ordrer på 3 ens salgsrækker – fordelingen er vilkårlig (private, før CTS).

## Varekøb af nye sæt (fra 27-11)
- Konto **2020 "Varekøb – nye sæt fra butikker"** (Kontoplan række 6). Ét bilag pr. faktura/ordre, mappe `2026/Udgifter`, Celle = `Nyt LEGO køb!T<række>`.
  Beløb = fakturabeløb inkl. moms (CTS ikke momsregistreret); cashback bogføres først, når den er udbetalt (fradrag på samme køb – ikke bygget).
- ToySpace har kun sendt ordrebekræftelser (B173–B176) – skift til faktura, hvis den kommer. BR-PDF'erne (B177/B178) er lavet fra mailen; beløbene er tjekket.
- **Mangler:** 9 LEGO.com-fakturaer fra 20.–27.11 + fakturaer for restordrerne fra 30-11 (liste i lego.md) og Amazon.de 40809 ×3 (ikke trukket) – Claude laver bilag, når Thomas videresender dem.
  føtex sender ingen PDF – PDF laves af Claude fra mailens tekst (B187/B188).
- Bilag fra point-køb: beløb = fakturabeløb (betalt i kroner). Pointværdien står kun i "Nyt LEGO køb" (kolonne V/W).
- **Fejl at undersøge:** Udfør bilagsplan omdøber/flytter filer og skriver bilagsnr i cellerne, men tilføjer **ikke** rækkerne i fanen Bilag
  (27-11 og 28-11, "Fejl 0"). Claude skrev B169–B183 i Bilag selv. Version var 2.6.0 (tjekket). En simulering af `tilfoejTilBilag_` med de rigtige data
  tilføjer rækken korrekt → årsagen er noget i det rigtige ark/miljø. **2.6.1+ viser "Fanen Bilag: X tilføjet" + grund** (fx "står allerede", "mangler dato",
  hvilken række der skrives fra) → bed Thomas om skærmbillede ved næste kørsel og ret ud fra det.
  **04-12 (2.7.0), B184–B188:** beskeden sagde "Udført 5, Fejl 0, Fanen Bilag: 5 tilføjet – skrevet fra række 213 i CTS Økonomi → Bilag"
  (213 = rigtig næste række), men lige bagefter var række 213+ tomme (læst via Sheets-forbindelsen; kun én fil hedder "CTS Økonomi").
  Altså skrives rækkerne og forsvinder igen – årsagen er ukendt. Claude skrev B184–B188 i Bilag selv (række 213–217, tjekket).
  Næste forsøg: efter `setValues` kald `SpreadsheetApp.flush()` og læs rækkerne tilbage i samme kørsel, og vis resultatet i beskeden.
  **15-12: sket igen 2 gange** (B189–B191 "skrevet fra række 218", B192–B195 "fra række 221" – begge gange tomme bagefter). Claude skrev rækkerne selv (218–224, tjekket).
  **Thomas 15-12: skal løses med det samme (første opgave i næste samtale).** Gå koden igennem (`apps-script/Code.gs`, `tilfoejTilBilag_` og alt der rører
  fanen Bilag, sortering/oprydning, onEdit/triggers, synkNoter m.m.), find hvad der sletter/overskriver rækkerne, foreslå rettelse + tjek (flush + læs tilbage),
  vent på ja, byg, Thomas kopierer koden ind, test med næste bilag.
- **Skat af insiderpoint:** venter (Thomas 28-11). Spørg revisor ved CVR: er optjente point rabat/indkomst, og er kostprisen for point-køb 0, pointværdien
  eller betalt beløb? Claudes søgning 28-11 nåede ikke skat.dk (blokeret); intet sikkert svar fundet.
- CVR senere: CTS ApS køber lageret af Thomas til kostpris → "Nyt LEGO køb" er grundlaget.

## Næste i Økonomi
- Thomas gennemgår Område i fanen Bilag (gamle bilag "Ukendt").
- **Bilag → forslag i appen** (plan, ikke bygget): maskinrummet læser Indbakke selv og viser forslag i appen, som Thomas godkender.
  Salg 2026 skal have kolonne Q "Sporingsnr" (Thomas' ja 07-11, ikke lavet).
- Videresendelse fra Thomas' private mail til CTS-Gmailen automatisk (senere).
