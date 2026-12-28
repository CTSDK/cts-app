Afslut dagens arbejde for CTS (fast rutine – Thomas skriver "afslut" eller /afslut):

1. Gennemgå hvad der i dag er aftalt, bygget og testet.
2. Opdatér CLAUDE.md (hovednote) og de berørte noter:
   - cts-app `docs/noter/`: lego.md, sortering.md, sorteringslister.md, poser.md, loese-dele.md, nyt-lego-koeb.md, priser.md, teknik.md, retro.md, okonomi.md
   - cts-web `docs/noter/web.md` (den eneste web-note – cts-app/docs/noter/web.md er kun en henvisning)
   - skriv hvordan det ER nu og hvad der er NÆSTE; slet forældet historik og gamle "status"-linjer (git gemmer historikken).
   - skeln tydeligt mellem planlagt, bygget og testet.
3. **Hold noterne små (Thomas 15-12):**
   - Hovednoten (CLAUDE.md) højst ca. 8 KB: regler + én-to linjer pr. punkt under "Næste" med henvisning til noten. Ingen beløb, id'er eller detaljer, der står i en områdenote.
   - Områdenoter højst ca. 15 KB. Bliver en note større: flyt et afgrænset emne til en undernote (som sortering.md) og henvis til den.
   - Ingen versionshistorik ("v30 kunne …, v31 kunne …") – kun hvad appen kan NU, og hvad der ikke er testet hos Thomas.
   - Samme oplysning står kun ét sted; andre noter henviser.
   - Tjek størrelsen: `wc -c CLAUDE.md docs/noter/*.md`.
4. Commit og push til GitHub (main) – begge repoer, hvis begge er ændret.
5. Drive-kopien (CTS/Noter) laves automatisk hver nat af maskinrummet (synkNoter, fra 1.7.0) – kun filerne i listen `NOTER` i Code.gs.
   Kopiér IKKE noterne gennem samtalen. Haster det: bed Thomas vælge CTS → Kopiér noter til Drive.
6. Giv Thomas en kort dansk opsummering: hvad blev lavet i dag, hvad mangler at blive testet, hvad er næste.
7. Mind Thomas om at starte en **ny samtale** næste gang (noterne er overleveringen). Tjek før afslutning, at alt der er aftalt, bygget,
   testet og NÆSTE står i noterne – en ny samtale ved kun det, der står dér.
