# Lego: Pak i poser (undernote til `sortering.md`)

Læses kun, når et sæt pakkes i poser, eller når posetal/counterparts skal rettes i et startet sæt med poser.
Status 02-01-2027: **41843** klar, ikke startet. **10262** pakkes som løse dele af Thomas (talt 786 af 1.328 stk.; Diverse-posen er slået til 27-12). **10316**: alle 21 figurer lagt i poser, delene ikke begyndt (poseplanen sammenlignet med listen 02-01: alle antal passer).
Første "Færdig – tjek mod listen" → Overfør på et sæt med posetal mangler. Rettelserne 27-12 er tjekket i arket, ikke set i appen.
Med i Drive-kopien først, når `poser.md` er føjet til `NOTER` i Code.gs (næste gang maskinrummet alligevel opdateres).

## "Pak i poser" (v43 + maskinrum 2.9.0, lagt ud og testet hos Thomas 16-12)
- Til byggede sæt, der skilles ad baglæns og pakkes i nummererede poser som vejledningen. Klargør → **"Pak i poser →"** (under "Sortér dele").
- Første gang: "Hvor mange poser?" (+ evt. Diverse-pose) → **Start pakning**. Det nulstiller en tidligere optælling af sættet (listen og noter bevares).
  "Ret antal poser" og "+ Diverse-pose" kan bruges senere (færre poser/ingen Diverse kun hvis de er tomme).
- Poseknapper øverst (sidste pose først, fast ved rulning). Ved hver del: antal i den valgte pose (−/+/tal), **Alle** = resten i posen;
  "lagt i poser x · mangler y" + fordeling ("Pose 6: 20 · Pose 5: 30"). Højst Skal være i alt. Helt fordelte dele flytter nederst.
  Figurer krydses af under den nummererede pose (Thomas lægger dem i en pose for sig). Mærkatark: kun knappen **Monteret** (ingen pose).
- "Vis indholdet af pose N" (virker uden net). **"Færdig – tjek mod listen"**: ikke lagt i nogen pose + indhold pr. pose + tekst til Noter →
  **Overfør**: alle dele ✓, Fundet = summen, Indkøb Sorteret ✓, Komplet ✓ hvis intet mangler, Noter + `Packed in numbered bags 1–N matching the instructions` (+ " (+ misc bag)").
- Ark: købets sorteringsark får fanerne **Poser** (A SKU · B Item No · C Del · D Pose · E Antal; Pose = 1..N / Diverse / Monteret) og
  **Poser opsætning** (A SKU · B Antal poser · C Diverse-pose). Fundet/✓ i "Dele" skrives af maskinrummet ud fra poserne; et sæt i poser kan ikke tælles i "Sortér dele"
  (knappen skjules på klargøringen). API: `lgPoseOpsaet`, `lgPose` (absolut antal pr. del+pose), `lgPoseFaerdig`; `lgHent` giver `poser` + `opsaet`.
- Tests: `tests/poser-plan-e2e.js` (posetal), `tests/poser-mange-e2e.js` (49 poser, "1+2"), `tests/poser-gs.test.js` (maskinrummets kode mod opdigtet ark), `tests/poser-e2e.js <url> <mappe> iphone|ipad|pc`.

### Posetal fra manualen (v44 + 2.10.0, aftalt med Thomas 23-12)
- Den rene liste kan have fanen **Poser**: A Item No · B Beskrivelse · kolonner "Pose 1".."Pose n" og "Diverse" (antal). Mærkatark står uden tal (knappen Monteret).
  Kopieres til købets ark (fane **Poser plan**), når sættet startes. Sæt uden fanen virker som v43.
- Appen: vælg **Løse dele** (pose 1 først) eller **Bygget** (sidste pose først). Fanen **Poser** viser kun den valgte poses dele ("3 af 5", "Alle 5");
  søgning finder alle dele og viser, hvilken pose de hører til. Flere end manualen: advarsel, men tilladt (aldrig over Skal være i alt).
  Fanen **Hovedliste** = hele sættet, tæller selv med (summen af poserne = Fundet i arket).
- **10262:** fanen Poser skrevet og læst tilbage 23-12: pose 1 = 329 (s. 12–50), 2 = 339 (s. 51–89), 3 = 329 (s. 90–125), 4 = 296 (s. 126–162), Diverse 1 (klodsadskiller). I alt 1.293 + mærkatark + klodsadskiller = 1.295.
  **27-12 med counterparts/extras:** 329 / 339 / 325 / 292 / Diverse 42 = 1.327 + mærkatark = 1.328 (samlede hjul og hængsler tæller som én del).
- **10316 Rivendell** (ark `1j795RLTp1CYVgPyIkgL7L_6I7iCuodoCOGTZ91c27Do`, oprettet og læst tilbage 23-12, 0 afvigelser): 893 slags dele/6.074 + 19 slags figurer/21, alle med billede.
  49 poser i 3 hæfter → 37 kolonner; åbnes sammen: 1+2, 3+4, 12+13, 16+17, 24+25, 28+29, 31+32, 37+38+39, 42+43, 44+45, 48+49. Klodsadskiller i Diverse.
  Løse plader og kapper (+klods-ikon) ligger i den pose, hvor de bruges.
  **Rettet 27-12 med counterparts og extras:** nu 1.005 linjer = 6.187 dele + 21 figurer. 16 counterpart-linjer/21 stk. i grunddelens pose, 92 extras/120 stk. i Diverse (121 med klodsadskilleren).
  60474c01 (drejeskive 60474 + 61485) er ikke lavet: delene ligger i pose 40 og 31+32. Fra manualen: 3069pb1192 = pose 7, 3068pb2294 = pose 48+49.
- **Poser, der åbnes sammen (v45 + 2.11.0):** kolonnen hedder "Pose 1+2" og er én pose i appen. Højst 60 poser. Over 12 poser vises knapperne i én række, der rulles til siden.
- **Find manualen selv:** `lego.com/en-us/service/building-instructions/<setnr>` (curl med Mozilla/5.0, prøvet 27-12) indeholder PDF-adressen. Tjek først, om manualen har posenumre.
- **Ret et startet sæt med poseplan:** ret den rene liste først, kopiér dens fane "Liste" til købets ark (midlertidig fane), hent rækkerne derfra med copyPaste til "Dele" (før figurerne) og "Poser plan" (nederst), slet fanen, læs alt tilbage.
- **Sådan tælles en manual op** (prøvet på 10262 og 10316; PDF fra `assets.prod.dbix.i.lego.com`, tilladt 23-12): pymupdf. Tæl kun de blå kasser (fyld 0.72/0.84/0.95), ikke blå kasser inde i gule
  (fyld 1/.94/.79) og ikke 1:1-kasser. Par hvert "Nx" med billedet lige over; samme del = samme billed-xref gennem hele manualen. Match mod delelisten bagest (element-nr → Rebrickable `elements.csv` → BrickLink-nr/farve).
  Faldgruber: dobbelte usynlige "Nx"-tekster; dele tegnet i flere billedstumper (ret med øjnene); løse dele vist ved posen (rød stang s. 12, dæk s. 126) står igen i et trin – tæl kun trinet;
  delmodel med "2x" over flere trin viser kun dele til ét stk. (gang med 2); tilbehør til figurer (våben, hår, gulerod, bog) står uden for kasserne. Slut: hver række skal passe med sorteringslisten.
  **Lært 41843 (01-01-2027):** kasserne kan have andre farver (her grøn .85/.90/.85, underkasser lilla .85/.79/.89). Model med stort "2x": kassen viser normalt antal til begge, men ikke altid (pose 24, trin 178–187: gang med 2).
  Del billederne op efter sammenhængende farvede områder i kassen (ikke PDF'ens billedrammer) og match mod manualens deleliste (skala 1,33). Rigtige summer er IKKE bevis nok: næsten ens dele (4073/85861) kan være byttet om mellem poser – se dem efter med øjnene.
