# Område: Økonomi (overordnet for hele CTS)

Status pr. 30-12-2026: **økonomi-arket "CTS Økonomi" kører**. Bilag til **B204** (næste B205). Varekøb af nye sæt (konto 2020) fra 27-11.

## Sådan er det nu
- **CTS Økonomi** (id `1hZYLXBu1lneLP0l5JD09HI2ah1_-k4sZSxRDi-HtxLM`, mappe `CTS/Økonomi`): Overblik, Bilag, Udgifter 2025/2026, Skat 2025/2026,
  Kontoplan, Bilagsplan + skjulte "Salg 2025/2026" (IMPORTRANGE fra Lego-arket, så Skat/Udgifter-formlerne virker uændret; adgang givet 08-11).
  Flyttet 08-11; tallene tjekket ens (2026 forskel = B133 kørsel 385,32, som kun står i økonomi-arket). Arkets id står i Script Properties (OEKONOMI_ID).
- **Lego-arket cts-app** beholder Indkøb, Indkøbslog, Salg 2025/2026 (bilagsnr i P), Lager, DB, DB Salgspriser, eBay-afstemning (lager). Salgsdato = betalingsdato.
- **Fanen Bilag:** én række pr. bilag (Bilagsnr, År, Dato, Type, Konto, Kontonavn, Modpart, Beløb, Valuta, Beløb DKK, Moms, Skattepligtigt, Område,
  Kobling, Fil-link, Note). 193 bilag pr. 08-11. Gamle journal-bilag har Område "Ukendt" – Thomas vælger Lego/Retro Design/Fælles/Privat (nogle er Retro).
- **Plan (Thomas' tegning):** Økonomi samler Lego, Retro Design og andre udgifter (Claude, emballage, Excel). CTS er ét firma (CVR kommer) → én skatteopgørelse.
- **Moms:** CTS er ikke momsregistreret → hele beløbet inkl. moms er udgiften. Købsmoms bygges til, når CTS bliver momsregistreret.

## Mails i CTS-Gmailen (Thomas 15-12)
- Mails bliver i Gmail (det lovpligtige bilag er PDF'en i Drive). Når en mail er brugt til et bilag: markér som læst + fjern fra Indbakken + etiket
  `CTS/Regnskab/Varekøb nye sæt (2020)` (Label_4), `…/Varekøb private (2010)` (Label_5), `…/Fragt (3030)` (Label_6) eller `…/Cashback` (Label_7).
  `CTS/Bilag behandlet` (Label_1, sættes af maskinrummet) beholdes. Ikke-regnskab (Google, PostNord, Light My Bricks = privat) markeres bare som læst.
- Ordre uden faktura endnu (fx Amazon 40809) må gerne få etiket – det, der mangler, står i noterne.

## Bilag i Drive: `CTS/Økonomi/Bilag`
- **`CTS/Indbakke til Claude`** (17xqS57VoqpSHcmY0AuKGmouoCnRiR-t7 – den gamle `Økonomi/Bilag/Indbakke`, flyttet + omdøbt 27-11; maskinrummet finder den på id):
  alt nyt lander her. **Claude kan selv hente bilag fra CTS-Gmailen** (download_gmail_attachment → kopi under /home/user → Drive create_file med
  `sha256:<hash>:<sti>`; virker ikke fra /root-stier). Mails uden PDF (BR, ToySpace) → Claude printer mailens HTML til PDF (Playwright).
  Thomas skal derfor bare videresende købsmails til CTS-Gmailen.
- `2025` (1tAEpFv5WH62PRmJEO4n_kpGLFBl1Olou) og `2026` (1PaUb_K1AwHbSDeC3A9VNOauzqLzJhoZR), hver med Salg, Fragt, Udgifter, eBay-rapporter (2026: kun eBay-rapporter + Bilag 2026 i brug) (afregningsbilag slettet 08-11 – bruges ikke)
  + Bilagsjournal <år>.csv (gammel journal – kun arkiv). 2025 har også `Privat før CTS` (fragt før 07-07-2025, intet nr).
  2025 Fragt 1pFhj2wAjespGcBo43wHQM_qs7WT41xfq.
- **2026: ALLE bilag i ÉN mappe `2026/Bilag 2026` (1B5Z2P9_p2kjxgRcBl9oBgZxDOIBdgBak)** – Thomas 15-12 ("plan B", som en bogholders ringbind).
  Maskinrum 2.8.0 (CTS → Saml 2026-bilag i én mappe, kørt + tjekket 15-12) flyttede alle 207 filer og satte bilagsnr forrest
  (`B010 260713 Fragt CoolRunner Riga LV - 154,76 DKK.pdf`). Bilag til bilag (Messenger-/DBA-tråde, ordrebekræftelser) har samme nr forrest.
  Kørselsregnskab 2026.xlsx ligger der også (bruges af flere bilag, beholder navnet). 2026 Salg/Fragt/Udgifter er tomme; eBay-rapporter uændret.
  **Nye bilag (fra B198): Bilagsplan kolonne D = 1B5Z2P9_p2kjxgRcBl9oBgZxDOIBdgBak**, også bilag til bilag. 2025 er ikke samlet (Thomas: "kun 2026 for nu").
- 2025-bilag har gamle navne (`2026-09-02 - 3030 - CoolRunner Latina IT - 191,53 DKK.pdf`); 2026 er omdøbt 15-12. Nye: **bilagsnr forrest**,
  fx `B159 261012 Fragt CoolRunner 000110673818 01-15293-04134.pdf`, `B155 261009 eBay 01-15293-04134 251001-6695.pdf`.
- **Dokumentation til et bilag** (fx DBA-/Messenger-samtale om et køb): samme bilagsnr, filnavn `B166 260916 Varekøb DBA-tråd.pdf`, samme mappe (2026: Bilag 2026).
  Sætter Thomas samtalen ind som tekst, laver Claude en afskrift som PDF (mærket "afskrift", brugt 23-12). Ellers: Thomas laver hele samtalen som én PDF med Chrome-udvidelsen **GoFullPage** (virker, testet af Thomas 08-11) og lægger den direkte i Drive Indbakke.
- **Vi starter på en frisk (Thomas 08-11):** den gamle Claudes regler (Bilagssystem, afregningsbilag osv.) gælder IKKE. Gamle filer bevares kun som arkiv.
- **Varekøb dokumenteres med:** (1) betalingskvitteringen (fx MobilePay) og (2) samtalen om købet (DBA/Messenger, én PDF via GoFullPage) – samme bilagsnr.
- **Intet CVR-nummer endnu** → køb og salg er Thomas' private. Når CTS ApS oprettes med CVR, sælger Thomas det resterende lager direkte til CTS ApS.

## Bilagsnumre
- **B001, B002 …, én serie pr. år, starter forfra.** Fælles for salg, fragt, udgifter, varekøb. Salg: kolonne P (fx "B155, B159" = eBay + fragt). Udgifter: kolonne A.
- 2025: B001–B028 brugt → næste **B029**. 2026: B001–B178 brugt (B169–B178 = varekøb af nye sæt 27-11: LEGO 1246808182/1246664993, Proshop, tulli, ToySpace ×4, BR ×2; ✅ Udfør bilagsplan kørt af Thomas 27-11); B179–B183 = LEGO-fakturaer 1246918723/24/25 (27-11), 1242396252 (13-03), 1244279515 (13-07); ✅ kørt 28-11; B184–B188 = LEGO-fakturaer 1246960917/15/16 (01-12) + føtex 0913482765/0913482772 (04-12); ✅ kørt af Thomas 04-12; B189–B191 = LEGO 1247668586 (76470 ×2), kreditnota ToySpace (10367 retur), kreditnota tulli (rabat) – kørt 15-12; B192–B195 = eBay-salg 6633 (20-11, + CoolRunner 67,81) og 6509 (14-12, + CoolRunner 153,71) – kørt 15-12; B196–B197 = LEGO-fakturaer 1247342458/1247342456 (11387 restordrer, 04-12) – kørt 15-12; B198 = varekøb **261221** (10262 James Bond Aston Martin DB5, 600 kr, konto 2010, privat sælger via DBA): MobilePay-kvittering + DBA-tråd (bilag til bilag) – kørt 21-12; købet står i DB, Indkøb og Indkøbslog; B199–B202 = private køb 20.–21-12 (konto 2010; B199 3.500, B200 1.500, B201 200 løse dele, B202 1.400), hver med MobilePay-kvittering + samtale – kørt og tjekket 23-12; B203–B204 = eBay-salg 6692-b (28-12, + CoolRunner 93,38) – kørt og tjekket 30-12 → næste **B205**. Alle salg 2026 har bilagsnr (pr. 07-11).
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
5. **Månedlig:** eBays månedsoversigt ("<Mon> 2026 statement.pdf") → `Bilag/<år>/eBay-rapporter` (2026: 1o1slLcD3zKe7wAx3GyTXXpHo-315pNqB) → afstemning mod Salg-fanen (sep, okt og nov 2026 gjort; næste: dec, kommer primo jan).
   Thomas lægger filen i Indbakke; Claude flytter/omdøber den via Bilagsplan: A = "RAPPORT", B–D udfyldt, E og G tomme → intet bilagsnr, intet i fanen Bilag (testet 30-12;
   beskeden siger "RAPPORT: mangler bilagsnr eller dato" – det er rigtigt).
- **Udgifter: skriv ALDRIG i D, H og K** (regnes af formlen i række 2 – en værdi dér stopper hele kolonnen; skete 07-11, rettet 08-11).
- Returfragt (pakke ikke afhentet) lægges til det oprindelige salgs Udgift Fragt i samme år; ellers i Udgifter (konto 3030). Fx Bielefeld 06-08-2026 F = 317,81;
  Brünzow-retur 07-02-2026 = Udgifter 2026 række 18 (B136).
- Delvise refusioner = som regel fragt refunderet ved køb i flere omgange. Står nogle gange netto uden kolonne J – Thomas: lad det være.

## Salg registreres af Claude (Thomas 15-12: "det skal jeg ikke. det skal du")
- Claude registrerer eBay-salg direkte i Salg 2026 ud fra eBay-ordre + CoolRunner-mail – samme kolonner som appen: A dato, B SKU, C by+land, D eBay,
  F fragt ud kr, G gebyr €, H sæt €, I fragt ind €, O ordrenr.; rækker indsættes øverst fra række 4. **Vis først, vent på ja.** Bilag som sædvanligt.
- Seneste registrerede salg: 6692-b (28-12). SKU i eBay kan mangle bindestreg ("6692b" = 250000-6692-b).
- Vælger køberen eBays "Sparversand mit SpeedPAK", køber Thomas stadig labelen hos CoolRunner → prisen står i CoolRunner-mailen (samme sporingsnr. som på eBay).
- Kommer en mail ikke frem: tjek adressen (30-12 var den sendt til "cta…" i stedet for "cts…").

## Omsætning og lagerværdi (sådan slås det op – tal skrives ikke her, repoet er offentligt)
- **Omsætning:** økonomi-arket Overblik / Skat <år> (= Salg <år> kolonne K). Regnet efter 23-12: 2026 passer med salgslinjerne.
  Thomas bekræftede 23-12, at alle salg er med; 6692-b (28-12) er tilføjet 30-12. Månedstal findes ikke i arket – regnes ud fra Salg.
- **Lagerværdi (groft, 23-12):** brugt = Indkøb-rækker, hvor N ikke er "Solgt" (tom = ikke klar endnu): F købspris, E værdi € × 7,46.
  Nyt = "Nyt LEGO køb" N1 (købspris) og "Nyt LEGO lager" I × L (mangler L: M × 7,46). Vises ikke samlet i arket.
  Forbehold: 11 usolgte brugte sæt uden værdi, kilden til brugtpriserne mangler på de fleste, egen samling (250000) har købspris 0, 40809 ×3 mangler beløb.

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
- **Mangler:** 9 LEGO.com-fakturaer fra 20.–27.11 + fakturaer for restordrerne fra 30-11 (liste i nyt-lego-koeb.md) og Amazon.de 40809 ×3 (ikke trukket) – Claude laver bilag, når Thomas videresender dem.
  føtex sender ingen PDF – PDF laves af Claude fra mailens tekst (B187/B188).
- Bilag fra point-køb: beløb = fakturabeløb (betalt i kroner). Pointværdien står kun i "Nyt LEGO køb" (kolonne V/W).
- **Bilag-fejlen – LØST 15-12 (maskinrum 2.7.1, testet med B196–B197):** Udfør bilagsplan virkede hele tiden, men ALT (fanen Bilag, status "OK",
  omdøbning/flytning af filer, bilagsnr i cellerne) bliver først synligt for andre (Claudes forbindelse), når Thomas trykker **OK** i beskeden.
  Claude kiggede før OK → så tomt → skrev rækkerne selv (samme indhold, ingen dubletter). 2.7.1 viser nu "kontrolleret: X af Y står i Bilag (række a–b)".
  **Regel:** Claude tjekker først, når Thomas har trykket OK. Står "kontrolleret: X af X" i beskeden, er rækkerne der – skriv dem ALDRIG selv.
- **Skat af insiderpoint:** venter (Thomas 28-11). Spørg revisor ved CVR: er optjente point rabat/indkomst, og er kostprisen for point-køb 0, pointværdien
  eller betalt beløb? Claudes søgning 28-11 nåede ikke skat.dk (blokeret); intet sikkert svar fundet.
- CVR senere: CTS ApS køber lageret af Thomas til kostpris → "Nyt LEGO køb" er grundlaget.

## Næste i Økonomi
- Thomas gennemgår Område i fanen Bilag (gamle bilag "Ukendt").
- **Bilag → forslag i appen** (plan, ikke bygget): maskinrummet læser Indbakke selv og viser forslag i appen, som Thomas godkender.
  Salg 2026 skal have kolonne Q "Sporingsnr" (Thomas' ja 07-11, ikke lavet).
- Videresendelse fra Thomas' private mail til CTS-Gmailen automatisk (senere).
