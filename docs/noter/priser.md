# Lego: Udgår 2027 og priser (pristjek, købsliste) – læses kun ved pristjek og indkøb

Bygget og kontrolleret 04-12 (0 fejl). Hører under Lego (`lego.md`). LEGO-tilbudsvagten (repo cts-tilbud) er sat på **PAUSE** af Thomas 04-12 (ntfy virker ikke for ham) – pristjek laves i samtalerne.

## Næste (Claude foreslog, Thomas ikke valgt endnu)
1) Købsliste (rating + bedste rabat + udgår, juli 2027 først), 2) kampagner hos LEGO (x2/x4 point, GWP) via Brickset-nyheder og /buy …/order-percentdiscount,
3) nyt pristjek → nye linjer i Prislog.

## Faner og metode
- **Fane "Udgår 2027 (Brickset)"** (sheetId 1923490427, rækker 3–405, 403 sæt der forventes at udgå i 2027; juli = 115 sæt inkl. feb., december = 288).
  A Sæt nr., B Navn, C Rating (Brickset; tom hvis ingen/0), D Antal stemmer, E Tema, F Undertema, G År, H Klodser, I Vejl. pris € (DE), J Forventet udgår (API = skøn),
  K På vores lager, L Bekræftet (kun 42697 er bekræftet på Brickset-siden; resten "t.b.a."), M Link til Brickset,
  N Vejl. pris DKK (LEGO.com DK via Brickset; 296 af 403), O LEGO.com DK nu, P rabat %, Q Toyspace (305 sæt), R %, S Legekæden (245 sæt), T %,
  U Bedste butik, V Bedste pris, W Bedste rabat %, X Priser tjekket (dato). Filter på A2:X405.
  **Thomas sorterer selv fanen (fx efter Tema) → læs altid kolonne A og skriv efter sætnummer, aldrig efter rækkenummer.**
- **Fane "Prislog"** (sheetId 1870323187): én linje pr. sæt pr. butik pr. tjek: A Dato, B Sæt nr., C Navn (opslag), D Butik, E Pris, F Vejl. pris DKK, G Rabat %, H Udgår (opslag).
  04-12: 846 linjer. Nye tjek tilføjes nederst → statistik/udsving senere.
- **Sådan hentes priserne:** Brickset `https://brickset.com/buy/vendor-lego/availability-In-Stock/order-dateadded/page-N` (19 sider) med cookie
  `PreferredCountry2=CountryCode=DK&CountryName=Denmark` → pris, `originalprice` (= vejl. pris DK, når nedsat), rabat. Butikker: `Cts-tilbud/hent.py`
  (`pris_toyspace`, `pris_shopify` for Legekæden). Rating/stemmer/udgår: Brickset API getSets.
- **Aftalt med Thomas 04-12:** alle 2027-sæt, prioritet juli; pris vises som % rabat; følg kampagner (LEGO x4/x2 point + GWP, BR's store rabatter,
  Proshops begrænsede rabatter). BR og Proshop kan ikke læses herfra; Thomas vil **ikke** have nyhedsbreve og **ikke** Coolshop (endnu).
- Største rabatter 04-12 (Toyspace): 77237 46 %, 76461 45 %, 77239 45 %, 77119 44 %, 11221 44 %, 11209 42 %.
- **Point-gaver:** pointprisen fra Thomas' skærmbilleder (100 point = 5 kr) er vejl. pris; ikke gæt.

- API-nøgle, netværk og blokerede sider: se `teknik.md`.
