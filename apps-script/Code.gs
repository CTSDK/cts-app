/**
 * CTS-appen – maskinrum (Google Apps Script)
 * ------------------------------------------
 * Indsættes i Apps Script-projektet, der hører til Google Sheets-filen "cts-app"
 * (Udvidelser → Apps Script). Se docs/GUIDE.md og docs/IMPORT.md.
 *
 * Indhold:
 *  - Menu "CTS": import fra Excel, kontrol mod Excel, sortering af gamle fotos, API-nøgle.
 *  - doPost: API som appen kalder. Alle kald kræver den hemmelige nøgle.
 *
 * Ingen data ligger i denne fil. Nøglen gemmes i scriptets egenskaber, ikke i koden.
 * Formler skrives med engelsk syntaks; arket sættes midlertidigt til en_US imens.
 */

var VERSION = '2.12.0';

// ---------- Faner ----------
var FANE = {
  LOG: 'Indkøbslog', INDKOEB: 'Indkøb', LAGER: 'Lager',
  SALG25: 'Salg 2025', SALG26: 'Salg 2026',
  UDG25: 'Udgifter 2025', UDG26: 'Udgifter 2026',
  SKAT25: 'Skat 2025', SKAT26: 'Skat 2026',
  DB: 'DB', DBS: 'DB Salgspriser', KONTO: 'Kontoplan', EBAY: 'eBay-afstemning',
  KONTROL: 'Kontrol', FOTOIMPORT: 'Foto-import'
};
var ORDEN = ['LOG', 'INDKOEB', 'LAGER', 'SALG26', 'SALG25', 'DB', 'DBS', 'EBAY'];   // Udgifter, Skat og Kontoplan ligger i økonomi-arket (2.0)

// Indkøb: kolonner (1 = A). Række 1 titel, række 2 overskrift (med formler), data fra række 3.
var K = {
  SKU: 1, DATO: 2, SETNR: 3, NAVN: 4, VAERDI: 5, KOEBSPRIS: 6, SALGFOR: 7, OVP: 8,
  SORTERET: 9, FOTOS: 10, KLAR: 11, STAND: 12, PLATFORM: 13, LAGERSTATUS: 14,
  SALGSDATO: 15, SALGSPRIS: 16, NOTER: 17, KILDE: 18, VEJLEDNING: 19, KOMPLET: 20,
  FAST: 21, FOTOSKU: 22, LISTET: 23
};
var INDKOEB_KOLONNER = 23;
// Indkøbslog: A dato, B pris, C skattepligt, D noter, E..L formler, M mappe-id (skjult)
var LK = { DATO: 1, PRIS: 2, SKAT: 3, NOTER: 4, MAPPEID: 13 };
var START = 3; // første datarække i Indkøb, Indkøbslog, Udgifter og eBay-afstemning
var SALG_START = 4; // første datarække i Salg

var PLATFORME = ['eBay', 'Catawiki', 'BrickLink', 'DBA / Facebook', 'Andet', 'Platform ikke valgt'];
var PLATFORME_SALG = ['eBay', 'Catawiki', 'BrickLink', 'DBA', 'Facebook', 'Andet'];
var KILDER = ['Egne salg', 'BrickLink', 'eBay', 'Egen vurdering'];
var IMPORTFIL = 'cts-import.json';
var FOTO_KILDE = 'Import-fotos';

// ======================================================================
//  MENU
// ======================================================================

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('CTS')
    .addItem('Importér fra Excel (sletter alt)', 'importerFraExcel')
    .addItem('Kør kontrol mod Excel', 'koerKontrol')
    .addItem('Lav listings for et køb', 'lavListingsMenu')
    .addItem('Sortér gamle fotos', 'sorterFotos')
    .addItem('Lav valgliste for ikke-matchede fotos', 'lavValgliste')
    .addItem('Flyt valgte fotos', 'flytValgte')
    .addItem('Fjern fotos af solgte sæt', 'fjernSolgteFotos')
    .addItem('Sortér alle køb i nummerorden', 'sorterAlleKoeb')
    .addSeparator()
    .addItem('Vis API-nøgle', 'visNoegle')
    .addItem('Opdatér formler (bevarer data)', 'opdaterFormler')
    .addItem('Tjek opsætning', 'tjekOpsaetning')
    .addItem('Lav ny API-nøgle', 'nyNoegle')
    .addSeparator()
    .addItem('Kopiér noter til Drive (og hver nat)', 'synkNoterMenu')
    .addItem('Hent billeder af Lego-dele', 'lgHentBillederMenu')
    .addSeparator()
    .addItem('Gem bilag fra Gmail (fragt + andre)', 'gemFragtbilagMenu')
    .addItem('Udfør bilagsplan', 'udfoerBilagsplanMenu')
    .addItem('Saml 2026-bilag i én mappe', 'samlBilagMenu')
    .addSeparator()
    .addItem('Opret økonomi-ark', 'opretOekonomiMenu')
    .addItem('Afslut flytning til økonomi-ark (sletter gamle faner)', 'afslutFlytningMenu')
    .addSeparator()
    .addItem('Opret Retro-ark', 'opretRetroMenu')
    .addToUi();
}

// ---------- Noter: kopi fra GitHub til Drive-mappen CTS/Noter ----------
// Hovednoten og områdenoterne hentes fra GitHub og skrives i CTS/Noter (backup, og så Thomas kan læse dem).
var NOTER_MAPPE = '1dCTDB4xGkJTLc7bL156aiNAGqDjHkxJ0';
var NOTER_KILDE = 'https://raw.githubusercontent.com/CTSDK/cts-app/main/';
// 2.8.1 (Thomas 15-12): undernoter + web-noten (fra repo cts-web – fuld adresse) kopieres også.
var NOTER = [['CLAUDE.md', 'CTS.md'], ['docs/noter/lego.md', 'lego.md'], ['docs/noter/retro.md', 'retro.md'],
  ['docs/noter/okonomi.md', 'okonomi.md'], ['docs/SAADAN.md', 'Sådan arbejder du med Claude.md'],
  ['docs/noter/sortering.md', 'lego – sortering.md'], ['docs/noter/nyt-lego-koeb.md', 'lego – nyt LEGO køb.md'],
  ['docs/noter/loese-dele.md', 'lego – løse dele.md'], ['docs/noter/priser.md', 'lego – priser.md'], ['docs/noter/teknik.md', 'teknik.md'],
  ['https://raw.githubusercontent.com/CTSDK/cts-web/main/docs/noter/web.md', 'web.md']];
function synkNoter() {
  var mappe = DriveApp.getFolderById(NOTER_MAPPE), res = [];
  NOTER.forEach(function (n) {
    var url = (/^https:/.test(n[0]) ? n[0] : NOTER_KILDE + n[0]) + '?t=' + Date.now();
    var svar = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (svar.getResponseCode() !== 200) { res.push(n[1] + ': ikke fundet (' + svar.getResponseCode() + ')'); return; }
    var tekst = svar.getContentText('UTF-8'), it = mappe.getFilesByName(n[1]);
    if (it.hasNext()) {
      var f = it.next();
      while (it.hasNext()) it.next().setTrashed(true);            // ingen dubletter
      if (f.getBlob().getDataAsString('UTF-8') !== tekst) { f.setContent(tekst); res.push(n[1] + ': opdateret'); } else res.push(n[1] + ': uændret');
    } else { mappe.createFile(n[1], tekst, 'text/markdown'); res.push(n[1] + ': oprettet'); }
  });
  // Billeder af Lego-dele hentes samtidig (2.5.0)
  try { var b = lgHentBilleder_(); res.push('Billeder af dele: ' + b.hentet + ' hentet' + (b.mangler ? ', ' + b.mangler + ' mangler' : '') + (b.fejl.length ? ', ' + b.fejl.length + ' fejl' : '')); }
  catch (e) { res.push('Billeder af dele: fejl – ' + e.message); }
  return res;
}
function synkNoterMenu() {
  var ui = SpreadsheetApp.getUi();
  var findes = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'synkNoter'; });
  if (!findes) ScriptApp.newTrigger('synkNoter').timeBased().everyDays(1).atHour(3).create();
  ui.alert('Noter', synkNoter().join('\n') + '\n\nNoterne kopieres nu også automatisk hver nat ved 3-tiden.', ui.ButtonSet.OK);
}

// ---------- Fragtbilag: CTS-Gmail → Drive CTS/Økonomi/Bilag/Indbakke ----------
// Læser mails, som Thomas har videresendt fra CoolRunner og GLS (også mails vedhæftet som .eml).
// CoolRunner: kvitteringen er selve mailen → gemmes som PDF (vedhæftede PDF'er er pakkelabels og gemmes ikke).
// GLS: vedhæftede faktura-PDF'er gemmes; uden faktura gemmes mailen (ordrebekræftelse) som PDF.
// Filnavn: "<Firma> <ordrenr> [faktura <nr>] <ÅÅMMDD>.pdf". Findes navnet allerede i Indbakke, springes det over.
// Færdige tråde får etiketten "CTS/Bilag behandlet". Intet slettes, og der gives ikke bilagsnumre.
var BILAG_INDBAKKE = '17xqS57VoqpSHcmY0AuKGmouoCnRiR-t7';
var BILAG_ETIKET = 'CTS/Bilag behandlet';
// Thomas videresender bilag fra sin private mail. Andre mails med vedhæftninger fra den adresse gemmes også (fx MobilePay-kvitteringer).
var BILAG_AFSENDER = 't.clifford.pejtersen@gmail.com';
var FRAGT_SOEG = '(coolrunner OR gls) -label:cts-bilag-behandlet';
// Thomas' egne bilag findes uden etiket-filter; hvilke beskeder der er gemt, huskes i Script Properties (ANDRE_BILAG_GEMT)
var ANDRE_SOEG = 'from:' + BILAG_AFSENDER + ' has:attachment newer_than:120d';

function gemFragtbilagMenu() {
  var r = gemFragtbilag();
  SpreadsheetApp.getUi().alert('Bilag fra Gmail',
    'Gemt i Indbakke: ' + r.gemt.length + '\nFandtes allerede: ' + r.findes + '\nIkke genkendt: ' + r.ukendt.length +
    '\nTråde færdige: ' + r.traade + (r.mere ? '\n\nDer er mere – kør igen.' : '') +
    (r.ukendt.length ? '\n\nIkke genkendt:\n' + r.ukendt.slice(0, 15).join('\n') : ''), SpreadsheetApp.getUi().ButtonSet.OK);
}

function gemFragtbilag() {
  var laas = LockService.getScriptLock();   // to kørsler på samme tid gav dubletter (07-11)
  if (!laas.tryLock(1000)) throw new Error('Gem fragtbilag kører allerede. Vent, til den er færdig.');
  try { return gemFragtbilagIndre_(); } finally { laas.releaseLock(); }
}

function gemFragtbilagIndre_() {
  var start = Date.now(), mappe = DriveApp.getFolderById(BILAG_INDBAKKE);
  var etiket = GmailApp.getUserLabelByName(BILAG_ETIKET) || GmailApp.createLabel(BILAG_ETIKET);
  var findes = {}, it = mappe.getFiles();
  while (it.hasNext()) findes[it.next().getName()] = true;
  var res = { gemt: [], findes: 0, ukendt: [], traade: 0, mere: false };
  var traade = GmailApp.search(FRAGT_SOEG, 0, 20);
  for (var t = 0; t < traade.length; t++) {
    if (Date.now() - start > 4.5 * 60 * 1000) { res.mere = true; break; }
    traade[t].getMessages().forEach(function (m) {
      var fundet = 0;
      var gem = function (b) {
        var gls = b.navn.match(/^(GLS \d+) \d{6}\.pdf$/);   // GLS-mail uden faktura: spring over, hvis fakturaen findes
        if (findes[b.navn] || (gls && Object.keys(findes).some(function (n) { return n.indexOf(gls[1] + ' faktura ') === 0; }))) { res.findes++; return; }
        mappe.createFile(b.blob.setName(b.navn)); findes[b.navn] = true; res.gemt.push(b.navn);
      };
      fragtMails_(m).forEach(function (mail) {
        var bilag = fragtBilag_(mail);
        fundet += bilag.length;
        if (!bilag.length) { if (mail.vigtig) res.ukendt.push(mail.emne || '(uden emne)'); return; }
        bilag.forEach(gem);
      });
    });
    traade[t].addLabel(etiket); res.traade++;
  }
  if (traade.length === 20 && !res.mere) res.mere = true;

  // Andre bilag fra Thomas (fx MobilePay-kvitteringer): PDF'er/billeder gemmes med mailens emne som navn – én gang pr. besked
  var p = PropertiesService.getScriptProperties(), gemte = JSON.parse(p.getProperty('ANDRE_BILAG_GEMT') || '[]'), kendt = {};
  gemte.forEach(function (id) { kendt[id] = true; });
  GmailApp.search(ANDRE_SOEG, 0, 50).forEach(function (traad) {
    if (res.mere || Date.now() - start > 5 * 60 * 1000) { res.mere = true; return; }
    traad.getMessages().forEach(function (m) {
      if (kendt[m.getId()] || !fraAfsender_(m.getFrom())) return;
      var mails = fragtMails_(m);
      kendt[m.getId()] = true; gemte.push(m.getId());   // læses kun én gang
      if (mails.some(function (x) { return fragtBilag_(x).length; })) return;   // fragt – klares ovenfor
      andreBilag_(m, mails).forEach(function (b) {
        if (findes[b.navn]) { res.findes++; return; }
        mappe.createFile(b.blob.setName(b.navn)); findes[b.navn] = true; res.gemt.push(b.navn);
      });
    });
  });
  p.setProperty('ANDRE_BILAG_GEMT', JSON.stringify(gemte.slice(-400)));
  return res;
}

function fraAfsender_(fra) { return String(fra || '').toLowerCase().indexOf(BILAG_AFSENDER) >= 0; }

// "Lego køb 261028" + 4521415852.pdf → "Lego køb 261028.pdf" (flere filer: "… (2).pdf")
// PDF'er tages fra den rå mail (så også PDF'er lagt ind i mailen, fx fra iPhone), billeder fra de vedhæftede filer
function andreBilag_(m, mails) {
  var emne = String(m.getSubject() || 'Bilag').replace(/^(\s*(VS|SV|Fwd?|Re)\s*:\s*)+/i, '').replace(/[\\\/:*?"<>|]+/g, ' ').trim() || 'Bilag';
  var filer = [];
  (mails || fragtMails_(m)).forEach(function (x) { x.pdf.forEach(function (p) { filer.push({ ext: '.pdf', blob: p.blob }); }); });
  m.getAttachments({ includeInlineImages: false }).forEach(function (a) {
    var navn = String(a.getName() || '');
    if (/image\//i.test(String(a.getContentType() || '')) || /\.(jpe?g|png|heic)$/i.test(navn)) {
      filer.push({ ext: (navn.match(/\.[A-Za-z0-9]+$/) || ['.jpg'])[0].toLowerCase(), blob: a.copyBlob() });
    }
  });
  return filer.map(function (f, i) { return { navn: andetNavn_(emne, i, filer.length, f.ext), blob: f.blob }; });
}
function andetNavn_(emne, i, antal, ext) { return emne + (antal > 1 ? ' (' + (i + 1) + ')' : '') + ext; }

// En Gmail-besked → liste af "mails": selve beskeden + hver vedhæftet .eml (rekursivt). Læses fra rå-mailen.
function fragtMails_(m) {
  var ud = emlMails_(m.getRawContent());
  ud[0].vigtig = false;   // selve videresendelsen er ofte bare en "indpakning"
  return ud;
}

function emlMails_(raa) {
  var del = mimeParse_(raa), ud = [], mail = { emne: mimeOrd_(del.hoved.subject || ''), html: '', tekst: '', pdf: [], vigtig: true };
  ud.push(mail);
  (function gaa(d) {
    var ct = (d.hoved['content-type'] || 'text/plain').toLowerCase();
    if (d.dele) { d.dele.forEach(gaa); return; }
    if (ct.indexOf('message/rfc822') === 0) { ud = ud.concat(emlMails_(d.krop)); return; }
    var navn = mimeFilnavn_(d.hoved);
    if (ct.indexOf('application/pdf') === 0 || /\.pdf$/i.test(navn)) {
      mail.pdf.push({ navn: navn, blob: Utilities.newBlob(Utilities.base64Decode(d.krop.replace(/\s+/g, '')), 'application/pdf', navn || 'bilag.pdf') });
    } else if (ct.indexOf('text/html') === 0 && !mail.html) mail.html = mimeTekst_(d);
    else if (ct.indexOf('text/plain') === 0 && !mail.tekst && !navn) mail.tekst = mimeTekst_(d);
  })(del);
  return ud;
}

// Hvilke bilag giver en mail? Tom liste = ikke en fragtkvittering.
function fragtBilag_(mail) {
  var info = fragtInfo_(mail.tekst || htmlTilTekst_(mail.html));
  if (!info) {   // fx GLS-fakturaer vedhæftet direkte: "Faktura 21803097 - ordre 4246792.pdf"
    return mail.pdf.map(function (p) {
      var m = String(p.navn).match(/(faktura|kreditnota)\s*(\d{6,})\D+?ordre\s*(\d{6,})/i);
      return m ? { navn: (/kredit/i.test(m[1]) ? 'GLS kreditnota ' : 'GLS ') + m[3] + ' faktura ' + m[2] + '.pdf', blob: p.blob } : null;
    }).filter(Boolean);
  }
  if (info.firma === 'GLS' && mail.pdf.length) {
    return mail.pdf.filter(function (p) { return !/label/i.test(p.navn); }).map(function (p, i, alle) {
      var nr = info.faktura || (String(p.navn).match(/(\d{7,})/) || [])[1];
      return { navn: fragtNavn_(info, nr) + (alle.length > 1 && !nr ? ' (' + (i + 1) + ')' : '') + '.pdf', blob: p.blob };
    });
  }
  var html = '<html><head><meta charset="utf-8"></head><body><p style="font:11px Arial;color:#666">Gemt af CTS maskinrum ' +
    Utilities.formatDate(new Date(), 'Europe/Copenhagen', 'dd-MM-yyyy') + ' – mail: ' + htmlEsc_(mail.emne) + '</p>' +
    (mail.html || '<pre>' + htmlEsc_(mail.tekst) + '</pre>') + '</body></html>';
  return [{ navn: fragtNavn_(info, info.faktura) + '.pdf', blob: Utilities.newBlob(html, 'text/html', 'mail.html').getAs('application/pdf') }];
}

function fragtNavn_(info, faktura) {
  // GLS med fakturanr: uden dato, så faktura-PDF og mail om samme faktura får samme navn (ingen dubletter)
  if (faktura) return info.firma + ' ' + info.ordre + ' faktura ' + faktura;
  return info.firma + ' ' + info.ordre + (info.dato ? ' ' + info.dato : '');
}

// Udtræk firma, ordrenr, dato (ÅÅMMDD) og evt. fakturanr af mailteksten
function fragtInfo_(tekst) {
  tekst = String(tekst || '');
  var to = function (n) { return ('0' + n).slice(-2); }, m;
  if (/coolrunner/i.test(tekst) && (m = tekst.match(/Ordrenumm?b?er:?\s*(\d{9,})/i))) {
    var d = tekst.match(/Dato:?\s*(\d{1,2})\/(\d{1,2})-(\d{4})/);
    return { firma: 'CoolRunner', ordre: m[1], dato: d ? d[3].slice(2) + to(d[2]) + to(d[1]) : '', faktura: '' };
  }
  if (/\bGLS\b/.test(tekst)) {
    var kredit = /kreditnota/i.test(tekst);
    m = tekst.match(/(?:Ordrenummer:?|ordre)\s*(\d{6,})/i);
    if (!m) return null;
    var k = tekst.match(/Købsdato:?\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/i) || tekst.match(/(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/);
    if (k && Number(k[2]) > 12) k = [k[0], k[2], k[1], k[3]];   // amerikansk dato (MM/DD/ÅÅÅÅ)
    var f = tekst.match(/(?:faktura|kreditnota)\s*(?:nr\.?\s*)?(\d{6,})/i);
    return { firma: kredit ? 'GLS kreditnota' : 'GLS', ordre: m[1], dato: k ? k[3].slice(2) + to(k[2]) + to(k[1]) : '', faktura: f ? f[1] : '' };
  }
  return null;
}

// ---- lille MIME-læser (kun det, der skal bruges her) ----
function mimeParse_(raa) {
  raa = String(raa).replace(/\r\n/g, '\n');
  var i = raa.indexOf('\n\n'), hovedTekst = i < 0 ? raa : raa.slice(0, i), krop = i < 0 ? '' : raa.slice(i + 2);
  var hoved = {};
  hovedTekst.replace(/\n[ \t]+/g, ' ').split('\n').forEach(function (l) {
    var j = l.indexOf(':'); if (j > 0) { var n = l.slice(0, j).trim().toLowerCase(); if (!(n in hoved)) hoved[n] = l.slice(j + 1).trim(); }
  });
  var ct = hoved['content-type'] || '', b = ct.match(/boundary="?([^";]+)"?/i);
  if (/^multipart\//i.test(ct) && b) {
    var dele = [], stykker = krop.split('--' + b[1]);
    for (var k = 1; k < stykker.length; k++) {
      var st = stykker[k];
      if (/^--/.test(st)) break;
      dele.push(mimeParse_(st.replace(/^[ \t]*\n/, '')));
    }
    return { hoved: hoved, dele: dele };
  }
  return { hoved: hoved, krop: krop };
}

function mimeTekst_(d) {
  var enc = String(d.hoved['content-transfer-encoding'] || '').toLowerCase();
  var cs = ((d.hoved['content-type'] || '').match(/charset="?([^";]+)"?/i) || [])[1] || 'UTF-8', bytes;
  if (enc === 'base64') bytes = Utilities.base64Decode(d.krop.replace(/\s+/g, ''));
  else if (enc === 'quoted-printable') bytes = qpBytes_(d.krop);
  else return d.krop;
  return Utilities.newBlob(bytes).getDataAsString(cs);
}

function qpBytes_(s) {
  s = s.replace(/=\n/g, '');
  var ud = [];
  for (var i = 0; i < s.length; i++) {
    var c = s.charAt(i);
    if (c === '=' && /^[0-9A-Fa-f]{2}$/.test(s.substr(i + 1, 2))) { ud.push(parseInt(s.substr(i + 1, 2), 16)); i += 2; }
    else {
      var kode = s.charCodeAt(i);
      if (kode < 128) ud.push(kode); else Utilities.newBlob(c).getBytes().forEach(function (x) { ud.push(x & 255); });
    }
  }
  return ud.map(function (x) { return x > 127 ? x - 256 : x; });
}

function mimeFilnavn_(h) {
  var s = (h['content-disposition'] || '') + ';' + (h['content-type'] || '');
  var m = s.match(/(?:file)?name\*?="?([^";]+)"?/i);
  return m ? mimeOrd_(m[1]) : '';
}

function mimeOrd_(s) {
  return String(s).replace(/=\?([^?]+)\?([BbQq])\?([^?]*)\?=/g, function (_, cs, typ, data) {
    var bytes = /b/i.test(typ) ? Utilities.base64Decode(data) : qpBytes_(data.replace(/_/g, ' '));
    return Utilities.newBlob(bytes).getDataAsString(cs);
  }).replace(/\?=\s+=\?/g, '');
}

function htmlTilTekst_(h) {
  return String(h || '').replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>|<\/(p|div|tr|td|th|li)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, ' ');
}
function htmlEsc_(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

// ---------- Bilagsplan: Claude skriver planen i fanen "Bilagsplan", Thomas kører den med ét klik ----------
// Kolonner (række 1 = overskrift): A Bilagsnr, B Fil-id, C Nyt filnavn, D Mappe-id, E Celle (fx "Salg 2026!P111"), F Status.
// Rækker med tom status udføres: filen omdøbes og flyttes, og bilagsnr føjes til cellen (eksisterende numre bevares, sorteret).
// Status sættes til "OK <dato>" eller "FEJL: …". Kan køres igen uden at gøre noget to gange.
var BILAGSPLAN = 'Bilagsplan';

function udfoerBilagsplanMenu() {
  var r = udfoerBilagsplan();
  SpreadsheetApp.getUi().alert('Bilagsplan', 'Udført: ' + r.ok + '\nFejl: ' + r.fejl.length +
    (r.ok ? '\nFanen Bilag: ' + (r.bilag || 0) + ' tilføjet' + (r.bilagInfo && r.bilagInfo.length ? '\n– ' + r.bilagInfo.slice(0, 10).join('\n– ') : '') : '') +
    (r.mere ? '\n\nDer er mere – kør igen.' : '') +
    (r.fejl.length ? '\n\n' + r.fejl.slice(0, 10).join('\n') : ''), SpreadsheetApp.getUi().ButtonSet.OK);
}

function udfoerBilagsplan() {
  var ss = SpreadsheetApp.getActive(), oss = oekonomi_();
  var sh = (oss && oss.getSheetByName(BILAGSPLAN)) || ss.getSheetByName(BILAGSPLAN);
  if (!sh) throw new Error('Fanen "' + BILAGSPLAN + '" findes ikke.');
  var n = sh.getLastRow() - 1, res = { ok: 0, fejl: [], mere: false }, start = Date.now();
  if (n < 1) return res;
  var nk = Math.min(14, sh.getLastColumn());
  var data = sh.getRange(2, 1, n, nk).getDisplayValues().map(function (r) { while (r.length < 14) r.push(''); return r; }), mapper = {}, udfoert = [];
  for (var i = 0; i < data.length; i++) {
    var r = data[i], nr = r[0].trim();
    if (!nr || r[5]) continue;
    if (Date.now() - start > 4.5 * 60 * 1000) { res.mere = true; break; }
    try {
      if (r[1]) {
        var f = DriveApp.getFileById(r[1].trim());
        if (r[2] && f.getName() !== r[2].trim()) f.setName(r[2].trim());
        if (r[3]) { var id = r[3].trim(); mapper[id] = mapper[id] || DriveApp.getFolderById(id); f.moveTo(mapper[id]); }
      }
      if (r[4]) tilfoejBilagsnr_(ss, r[4].trim(), nr);
      sh.getRange(i + 2, 6).setValue('OK ' + Utilities.formatDate(new Date(), 'Europe/Copenhagen', 'dd-MM-yyyy HH:mm'));
      res.ok++; udfoert.push(r);
    } catch (e) {
      sh.getRange(i + 2, 6).setValue('FEJL: ' + e.message); res.fejl.push(nr + ': ' + e.message);
    }
  }
  res.bilagInfo = [];   // 2.6.1: forklaring, når et bilag ikke kommer i fanen Bilag
  if (!oss && udfoert.length) res.bilagInfo.push('økonomi-arket blev ikke fundet');
  if (oss && udfoert.length) {   // nye bilag kommer også i fanen Bilag (hvis de ikke står der)
    try { res.bilag = tilfoejTilBilag_(ss, oss, udfoert, res.bilagInfo); } catch (e) { res.fejl.push('Fanen Bilag: ' + e.message); }
  }
  SpreadsheetApp.flush();   // 2.7.1: alt gemt, før beskeden vises
  return res;
}

function tilfoejTilBilag_(lego, oss, planRaekker, info) {
  info = info || [];
  var b = oss.getSheetByName(BILAG_FANE);
  if (!b) { info.push('fanen "' + BILAG_FANE + '" findes ikke i ' + oss.getName()); return 0; }
  var findes = {};
  if (b.getLastRow() > 1) b.getRange(2, 1, b.getLastRow() - 1, 2).getDisplayValues().forEach(function (r) { findes[r[1] + r[0]] = true; });
  var kp = {};
  oss.getSheetByName(FANE.KONTO).getRange('A3:B60').getDisplayValues().forEach(function (r) { if (r[0]) kp[r[0]] = r[1]; });
  var kobling = bilagKoblinger_(lego, oss), nye = [];
  planRaekker.forEach(function (p) {
    var r = bilagFraPlan_(lego, p, kp, kobling);
    if (!r) info.push(String(p[0]) + ': mangler bilagsnr eller dato (dato: "' + p[6] + '")');
    else if (findes[r[1] + r[0]]) info.push(r[0] + ' står allerede i fanen Bilag (' + r[1] + ')');
    else { nye.push(r); findes[r[1] + r[0]] = true; }
  });
  if (!nye.length) return 0;
  var start = b.getLastRow() + 1;
  info.push('skrevet fra række ' + start + ' i ' + oss.getName() + ' → ' + BILAG_FANE);
  sikrRaekker_(b, start + nye.length + 10);
  b.getRange(start, 5, nye.length, 1).setNumberFormat('@');
  b.getRange(start, 1, nye.length, BILAG_KOL.length).setValues(nye);
  b.getRange(start, 3, nye.length, 1).setNumberFormat('dd-mm-yyyy');
  b.getRange(start, 8, nye.length, 1).setNumberFormat('#,##0.00');
  b.getRange(start, 10, nye.length, 2).setNumberFormat('#,##0.00');
  // 2.7.1: gem med det samme (før beskeden vises) og læs rækkerne tilbage som kontrol
  SpreadsheetApp.flush();
  var tilbage = b.getRange(start, 1, nye.length, 2).getDisplayValues(), ok = 0, mangler = [];
  nye.forEach(function (r, i) {
    if (String(tilbage[i][0]).trim() === String(r[0]) && String(tilbage[i][1]).trim() === String(r[1])) ok++;
    else mangler.push(r[0]);
  });
  info.push('kontrolleret: ' + ok + ' af ' + nye.length + ' står i Bilag (række ' + start + '–' + (start + nye.length - 1) + ')' +
    (mangler.length ? ' – MANGLER: ' + mangler.join(', ') : ''));
  if (mangler.length) throw new Error('rækkerne kunne ikke læses tilbage: ' + mangler.join(', ') + ' (send skærmbillede til Claude)');
  return nye.length;
}

// Én række i Bilagsplan (A–N) → én række til fanen Bilag
function bilagFraPlan_(lego, p, kp, kobling) {
  var nr = String(p[0]).trim(), dato = isoDato_(p[6]);
  if (!nr || !dato) return null;
  var aar = dato.slice(0, 4);
  var url = ''; try { if (p[1]) url = DriveApp.getFileById(String(p[1]).trim()).getUrl(); } catch (e) { /* fil ikke fundet */ }
  var beloeb = tal_(p[10]), valuta = p[11] || 'DKK';
  if (beloeb === '' && p[4]) { beloeb = ordreSum_(lego, p[4]); valuta = 'EUR'; }
  var salg = lego.getSheetByName(FANE['SALG' + aar.slice(2)]);
  var kurs = (salg && Number(salg.getRange('R2').getValue())) || 7.46;
  return [nr, Number(aar), dato, p[7], p[8], kp[p[8]] || '', p[9], beloeb, valuta,
    beloeb === '' ? '' : (valuta === 'EUR' ? Math.round(beloeb * kurs * 100) / 100 : beloeb), '', '',
    p[12] || 'Lego', kobling[aar + nr] || p[4], url, p[13]];
}

// "Salg 2026!P111" + "B148" → "B052, B054, B148" (ingen dubletter, sorteret)
function tilfoejBilagsnr_(ss, celle, nr) {
  var m = celle.match(/^'?(.+?)'?!([A-Z]+\d+)$/);
  if (!m) throw new Error('Ukendt celle ' + celle);
  var oss = oekonomi_();
  var sh = ss.getSheetByName(m[1]) || (oss && oss.getSheetByName(m[1]));   // Salg i Lego-arket, Udgifter i økonomi-arket
  if (!sh) throw new Error('Fanen ' + m[1] + ' findes ikke');
  var c = sh.getRange(m[2]);
  c.setValue(flettBilagsnr_(String(c.getDisplayValue()), nr));
}
function flettBilagsnr_(gl, nr) {
  var alle = (gl + ',' + nr).split(/[,;\s]+/).map(function (x) { return x.trim().toUpperCase(); }).filter(function (x) { return /^B\d+$/.test(x); });
  var set = {}; alle.forEach(function (x) { set[x] = true; });
  return Object.keys(set).sort(function (a, b) { return Number(a.slice(1)) - Number(b.slice(1)); }).join(', ');
}

// ======================================================================
//  SAML BILAG (2.8.0, Thomas 15-12 "plan B"): alle bilag for et år i ÉN mappe "<år>/Bilag <år>", sorteret efter bilagsnr.
//  Fanen Bilag (økonomi-arket) styrer: hver rækkes fil (kolonne O) flyttes dertil og får navnet "B### ÅÅMMDD Type …".
//  Filer i Salg/Fragt/Udgifter, der ikke står i Bilag, men hører til et bilag ("(til B123)", "B166 …" eller samme navn + tillæg,
//  fx en ordrebekræftelse), flyttes med og får samme bilagsnr foran. En fil, som flere bilag bruger (Kørselsregnskab), flyttes,
//  men beholder sit navn. Alt andet bliver liggende og nævnes i beskeden. Linkene i Bilag virker stadig (de peger på filen).
//  Kan køres igen uden at gøre noget to gange.
// ======================================================================
var SAML_UNDERMAPPER = ['Salg', 'Fragt', 'Udgifter'];

function samlBilagMenu() {
  var ui = SpreadsheetApp.getUi(), r;
  try { r = samlBilag_('2026'); } catch (e) { ui.alert('Saml bilag', 'Fejl: ' + e.message, ui.ButtonSet.OK); return; }
  ui.alert('Saml bilag 2026', 'Mappe: 2026/' + r.navn +
    '\nFlyttet: ' + r.flyttet + '\nOmdøbt: ' + r.omdoebt + '\nLå der allerede: ' + r.allerede +
    (r.ikke.length ? '\n\nIkke flyttet (hører ikke til et bilag):\n– ' + r.ikke.slice(0, 15).join('\n– ') : '') +
    (r.mere ? '\n\nDer er mere – kør igen.' : '') +
    (r.fejl.length ? '\n\nFejl:\n' + r.fejl.slice(0, 10).join('\n') : ''), ui.ButtonSet.OK);
}

function samlBilag_(aar) {
  var oss = oekonomi_();
  if (!oss) throw new Error('Økonomi-arket blev ikke fundet.');
  var b = oss.getSheetByName(BILAG_FANE);
  if (!b) throw new Error('Fanen "' + BILAG_FANE + '" findes ikke.');
  if (!BILAG_AAR_MAPPE[aar]) throw new Error('Ingen mappe for ' + aar + '.');
  var aarMappe = DriveApp.getFolderById(BILAG_AAR_MAPPE[aar]), navn = 'Bilag ' + aar, it = aarMappe.getFoldersByName(navn);
  var maal = it.hasNext() ? it.next() : aarMappe.createFolder(navn);
  var res = { navn: navn, mappeId: maal.getId(), flyttet: 0, omdoebt: 0, allerede: 0, ikke: [], fejl: [], mere: false }, start = Date.now();
  var rows = b.getLastRow() > 1 ? b.getRange(2, 1, b.getLastRow() - 1, 15).getDisplayValues() : [];
  var perFil = {}, perNr = {};
  rows.forEach(function (r) {
    if (String(r[1]).trim() !== aar || !r[0]) return;
    perNr[r[0].trim()] = r;
    var id = samlFilId_(r[14]);
    if (id) (perFil[id] = perFil[id] || []).push(r);
  });
  var tid = function () { if (Date.now() - start > 4.5 * 60 * 1000) { res.mere = true; return true; } return false; };
  var flyt = function (f, nytNavn) {
    if (nytNavn && nytNavn !== f.getName()) { f.setName(nytNavn); res.omdoebt++; }
    if (samlLiggerI_(f, maal)) res.allerede++; else { f.moveTo(maal); res.flyttet++; }
  };
  // 1) Filer i Salg/Fragt/Udgifter, der ikke står i Bilag: find deres bilagsnr
  var prefiks = [], loese = [];
  SAML_UNDERMAPPER.forEach(function (u) {
    var m = aarMappe.getFoldersByName(u);
    if (!m.hasNext()) return;
    var fi = m.next().getFiles();
    while (fi.hasNext()) {
      var f = fi.next(), id = f.getId(), fn = f.getName();
      if (perFil[id]) { if (perFil[id].length === 1) prefiks.push({ p: samlUdenEndelse_(fn), nr: perFil[id][0][0].trim() }); }
      else loese.push(f);
    }
  });
  prefiks.sort(function (x, y) { return y.p.length - x.p.length; });
  for (var i = 0; i < loese.length && !tid(); i++) {
    var f = loese[i], fn = f.getName(), nr = samlNrINavn_(fn);
    if (!nr) { var u = samlUdenEndelse_(fn); for (var j = 0; j < prefiks.length; j++) if (u.indexOf(prefiks[j].p) === 0 && u !== prefiks[j].p) { nr = prefiks[j].nr; break; } }
    if (!nr || !perNr[nr]) { res.ikke.push(fn); continue; }
    try { flyt(f, samlFilnavn_(perNr[nr], fn)); } catch (e) { res.fejl.push(fn + ': ' + e.message); }
  }
  // 2) Alle filer, som fanen Bilag peger på (uanset hvor de ligger)
  var ids = Object.keys(perFil);
  for (var k = 0; k < ids.length && !res.mere && !tid(); k++) {
    var rr = perFil[ids[k]];
    try {
      var g = DriveApp.getFileById(ids[k]);
      flyt(g, rr.length === 1 ? samlFilnavn_(rr[0], g.getName()) : null);
    } catch (e) { res.fejl.push(rr.map(function (r) { return r[0]; }).join('/') + ': ' + e.message); }
  }
  return res;
}

function samlFilId_(url) { var m = String(url || '').match(/\/d\/([^\/?]+)/) || String(url || '').match(/[?&]id=([^&]+)/); return m ? m[1] : ''; }
function samlUdenEndelse_(n) { return String(n).replace(/\.[A-Za-z0-9]{2,5}$/, ''); }
function samlNrINavn_(n) { var m = String(n).match(/^(B\d{3}) /) || String(n).match(/\(til (B\d{3})\)/); return m ? m[1] : ''; }
function samlLiggerI_(f, mappe) { var p = f.getParents(); while (p.hasNext()) if (p.next().getId() === mappe.getId()) return true; return false; }

// Bilag-række + gammelt navn → "B045 260713 Fragt CoolRunner Riga LV - 154,76 DKK.pdf". Navne, der allerede starter med B###, beholdes.
function samlFilnavn_(r, gl) {
  var nr = String(r[0]).trim();
  if (/^B\d{3} /.test(gl)) return gl;
  var ext = (String(gl).match(/\.[A-Za-z0-9]{2,5}$/) || [''])[0], rest = samlUdenEndelse_(gl);
  var m = rest.match(/^\d{4}-\d{2}-\d{2} - \d{4} - (.+)$/);
  rest = m ? m[1] : (rest.trim() || String(r[6] || '').trim());
  rest = rest.replace(/\s*\(til B\d{3}\)/g, '');
  var d = String(r[2]).match(/^(\d{2})-(\d{2})-\d{2}(\d{2})$/), dato = d ? d[3] + d[2] + d[1] : '';
  return [nr, dato, String(r[3] || '').trim(), rest].filter(function (x) { return x; }).join(' ').replace(/\s+/g, ' ') + ext;
}

function visNoegle() {
  SpreadsheetApp.getUi().alert('API-nøgle',
    'Kopiér nøglen herunder og indsæt den i appen under Indstillinger.\n\n' + hentNoegle_() +
    '\n\nDel den ikke med andre.', SpreadsheetApp.getUi().ButtonSet.OK);
}

function nyNoegle() {
  var ui = SpreadsheetApp.getUi();
  if (ui.alert('Lav ny API-nøgle', 'Den gamle nøgle holder op med at virke, og du skal indtaste den nye i appen. Fortsæt?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  PropertiesService.getScriptProperties().setProperty('API_NOEGLE', lavNoegle_());
  visNoegle();
}

function hentNoegle_() {
  var p = PropertiesService.getScriptProperties();
  var n = p.getProperty('API_NOEGLE');
  if (!n) { n = lavNoegle_(); p.setProperty('API_NOEGLE', n); }
  return n;
}
function lavNoegle_() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); }

function tjekOpsaetning() {
  var ss = SpreadsheetApp.getActive(), linjer = [];
  ORDEN.forEach(function (k) { linjer.push((ss.getSheetByName(FANE[k]) ? '✓ ' : '✗ MANGLER: ') + FANE[k]); });
  var p = PropertiesService.getScriptProperties();
  var rod = p.getProperty('ROD_MAPPE_ID'), rodNavn = '✗ ikke sat';
  try { if (rod) rodNavn = '✓ ' + stiTil_(DriveApp.getFolderById(rod)); } catch (e) { rodNavn = '✗ findes ikke'; }
  linjer.push('Fotomappe: ' + rodNavn);
  linjer.push('API-nøgle: ' + (p.getProperty('API_NOEGLE') ? '✓ sat' : '✗ ikke sat'));
  linjer.push('Importeret: ' + (p.getProperty('IMPORTERET') || 'nej'));
  var o = oekonomi_();
  linjer.push('Økonomi-ark: ' + (o ? '✓ ' + o.getName() : '✗ ikke oprettet (CTS → Opret økonomi-ark)'));
  linjer.push('Version: ' + VERSION);
  SpreadsheetApp.getUi().alert('Tjek opsætning', linjer.join('\n'), SpreadsheetApp.getUi().ButtonSet.OK);
}

function stiTil_(mappe) {
  var dele = [mappe.getName()], it = mappe.getParents(), n = 0;
  while (it.hasNext() && n < 5) { var m = it.next(); dele.unshift(m.getName()); it = m.getParents(); n++; }
  return dele.join('/');
}

// ======================================================================
//  ØKONOMI-ARK "CTS Økonomi" (2.0): Bilag, Udgifter, Skat, Kontoplan, Overblik, Bilagsplan
//  Lego-arket beholder Indkøb, Indkøbslog, Salg, Lager, DB og eBay-afstemning.
//  Salg hentes ind i skjulte faner med IMPORTRANGE, så formlerne i Udgifter og Skat virker uændret.
// ======================================================================
var OEKONOMI_MAPPE = '1zD9CwVndzrYoBWv_ykZ7FaGm724hiuO0';   // CTS/Økonomi
var OEKONOMI_NAVN = 'CTS Økonomi';
var JOURNAL_ID = { '2025': '1sBgG0VdN1lsJK0XWqkazvuV6mXV_XpKE', '2026': '1IqRVn9LF1f9pxLCmpC-qZZluNN_3ftY_' };   // gammel bilagsjournal (CSV)
var BILAG_AAR_MAPPE = { '2025': '1tAEpFv5WH62PRmJEO4n_kpGLFBl1Olou', '2026': '1PaUb_K1AwHbSDeC3A9VNOauzqLzJhoZR' };
var NYE_KONTI = [['1010', 'Varesalg eBay'], ['1020', 'Varesalg Catawiki'], ['2010', 'Varekøb fra private'], ['9010', 'Privat salg']];
var BILAG_FANE = 'Bilag', OVERBLIK = 'Overblik';
var BILAG_KOL = ['Bilagsnr', 'År', 'Dato', 'Type', 'Konto', 'Kontonavn', 'Modpart', 'Beløb', 'Valuta', 'Beløb DKK', 'Moms DKK',
  'Skattepligtigt', 'Område', 'Kobling', 'Fil', 'Note'];

function oekonomi_() {
  var id = PropertiesService.getScriptProperties().getProperty('OEKONOMI_ID');
  if (!id) return null;
  try { var f = DriveApp.getFileById(id); if (f.isTrashed()) return null; return SpreadsheetApp.openById(id); } catch (e) { return null; }
}

function opretOekonomiMenu() {
  var ui = SpreadsheetApp.getUi(), o = oekonomi_();
  if (o) { ui.alert('Økonomi-arket findes allerede', o.getUrl(), ui.ButtonSet.OK); return; }
  try {
    var r = opretOekonomi_();
    ui.alert('Økonomi-arket er oprettet', r.join('\n') + '\n\nÅbn arket, gå til fanen Overblik og klik på cellen B3 → "Tillad adgang".\n' +
      'Kør derefter CTS → Afslut flytning til økonomi-ark.', ui.ButtonSet.OK);
  } catch (e) { ui.alert('Oprettelsen stoppede', String(e.message || e) + '\n\nSend et skærmbillede til Claude.', ui.ButtonSet.OK); }
}

function opretOekonomi_() {
  var lego = SpreadsheetApp.getActive(), res = [];
  var oss = SpreadsheetApp.create(OEKONOMI_NAVN);
  DriveApp.getFileById(oss.getId()).moveTo(DriveApp.getFolderById(OEKONOMI_MAPPE));
  oss.setSpreadsheetLocale(lego.getSpreadsheetLocale() || 'da_DK');
  oss.setSpreadsheetTimeZone(lego.getSpreadsheetTimeZone());
  PropertiesService.getScriptProperties().setProperty('OEKONOMI_ID', oss.getId());
  var forste = oss.getSheets()[0];
  res.push('Ark: ' + oss.getUrl());

  medEngelsk_(oss, function () {
    // Skjulte kopier af Salg (samme navn og placering som i Lego-arket)
    ['2025', '2026'].forEach(function (aar) {
      var sh = oss.insertSheet(FANE['SALG' + aar.slice(2)]);
      sh.getRange('A1').setFormula('=IMPORTRANGE("' + lego.getId() + '","\'' + FANE['SALG' + aar.slice(2)] + '\'!A1:R")');
    });
    // Kontoplan (+ konti fra den gamle journal)
    var kp = [], kpL = lego.getSheetByName(FANE.KONTO);
    if (kpL && kpL.getLastRow() >= 3) kp = kpL.getRange(3, 1, kpL.getLastRow() - 2, 2).getDisplayValues().filter(function (r) { return r[0] !== ''; });
    NYE_KONTI.forEach(function (k) { if (!kp.some(function (r) { return String(r[0]) === k[0]; })) kp.push(k); });
    kp.sort(function (a, b) { return Number(a[0]) - Number(b[0]); });
    byggKontoplan_(oss, { kontoplan: kp });
    res.push('Kontoplan: ' + kp.length + ' konti');
    // Udgifter (kun indtastede kolonner; D, H og K regnes af formler)
    ['2025', '2026'].forEach(function (aar) {
      byggUdgifter_(oss, aar);
      var n = kopierUdgifter_(lego, oss, aar);
      res.push('Udgifter ' + aar + ': ' + n + ' rækker');
    });
    var b133 = journalRaekke_('2026', 'B133');
    if (b133) {
      var u = oss.getSheetByName(FANE.UDG26), r = Math.max(START, u.getLastRow() + 1);
      u.getRange(r, 1, 1, 3).setValues([['B133', b133.dato, '4050']]);
      u.getRange(r, 5, 1, 3).setValues([[b133.modpart, b133.beloeb, b133.valuta || 'DKK']]);
      u.getRange(r, 9, 1, 2).setValues([[b133.moms === '' ? '' : b133.moms, 100]]);
      u.getRange(r, 12).setValue(b133.note);
      res.push('Udgifter 2026: B133 (kørsel ' + b133.beloeb + ' kr) tilføjet');
    }
    ['2025', '2026'].forEach(function (aar) { byggSkat_(oss, aar, skatTekster_(lego, aar)); });
    formlerOekonomi_(oss);
  });

  var plan = kopierBilagsplan_(lego, oss);
  res.push('Bilagsplan: ' + plan + ' rækker');
  var nb = byggBilag_(lego, oss);
  res.push('Bilag: ' + nb.antal + ' bilag (' + nb.udenFil + ' uden fil-link)');
  medEngelsk_(oss, function () { byggOverblik_(oss, lego.getId()); });   // efter Bilag, så COUNTIF kan finde fanen

  ['2025', '2026'].forEach(function (aar) { oss.getSheetByName(FANE['SALG' + aar.slice(2)]).hideSheet(); });
  oss.deleteSheet(forste);
  [OVERBLIK, BILAG_FANE, FANE.UDG26, FANE.UDG25, FANE.SKAT26, FANE.SKAT25, FANE.KONTO, BILAGSPLAN].forEach(function (navn, i) {
    var sh = oss.getSheetByName(navn); if (sh) { oss.setActiveSheet(sh); oss.moveActiveSheet(i + 1); }
  });
  oss.setActiveSheet(oss.getSheetByName(OVERBLIK));
  return res;
}

function kopierUdgifter_(lego, oss, aar) {
  var fra = lego.getSheetByName(FANE['UDG' + aar.slice(2)]), til = oss.getSheetByName(FANE['UDG' + aar.slice(2)]);
  if (!fra || fra.getLastRow() < START) return 0;
  var v = fra.getRange(START, 1, fra.getLastRow() - START + 1, 12).getValues().filter(function (r) { return r[0] !== '' || r[1] !== ''; });
  if (!v.length) return 0;
  sikrRaekker_(til, START + v.length + 50);
  til.getRange(START, 1, v.length, 3).setValues(v.map(function (r) { return [r[0], r[1], String(r[2])]; }));
  til.getRange(START, 5, v.length, 3).setValues(v.map(function (r) { return [r[4], r[5], r[6]]; }));
  til.getRange(START, 9, v.length, 2).setValues(v.map(function (r) { return [r[8], r[9]]; }));
  til.getRange(START, 12, v.length, 1).setValues(v.map(function (r) { return [r[11]]; }));
  return v.length;
}

function skatTekster_(lego, aar) {
  var sh = lego.getSheetByName(FANE['SKAT' + aar.slice(2)]);
  if (!sh) return [];
  var v = sh.getRange(3, 1, 16, 3).getDisplayValues();
  return v.map(function (r, i) { return [i + 3, r[0], r[2]]; });
}

function byggOverblik_(oss, legoId) {
  var sh = nyFane_(oss, OVERBLIK, 'OVERBLIK — Copenhagen Treasures and Services', ['Post', '2025', '2026'], 5);
  sh.getRange('A3').setValue('EUR/DKK-kurs fra Lego-arket (klik her første gang: "Tillad adgang")');
  sh.getRange('B3').setFormula('=IMPORTRANGE("' + legoId + '","\'' + FANE.SALG26 + '\'!R2")');
  [8, 10, 11, 13, 14, 18].forEach(function (r, i) {
    var rk = 6 + i;
    sh.getRange(rk, 1).setFormula('=\'' + FANE.SKAT26 + '\'!A' + r);
    sh.getRange(rk, 2).setFormula('=\'' + FANE.SKAT25 + '\'!B' + r);
    sh.getRange(rk, 3).setFormula('=\'' + FANE.SKAT26 + '\'!B' + r);
  });
  sh.getRange(11, 1, 1, 3).setFontWeight('bold');
  sh.getRange('A13').setValue('Antal bilag');
  sh.getRange('B13').setFormula('=COUNTIF(\'' + BILAG_FANE + '\'!B2:B,2025)');
  sh.getRange('C13').setFormula('=COUNTIF(\'' + BILAG_FANE + '\'!B2:B,2026)');
  sh.getRange('B6:C11').setNumberFormat('#,##0.00');
  sh.setColumnWidth(1, 460); sh.setColumnWidths(2, 2, 140);
}

function kopierBilagsplan_(lego, oss) {
  var fra = lego.getSheetByName(BILAGSPLAN);
  var til = oss.insertSheet(BILAGSPLAN);
  var hoved = [['Bilagsnr', 'Fil-id', 'Nyt filnavn', 'Mappe-id', 'Celle', 'Status', 'Dato', 'Type', 'Konto', 'Modpart', 'Beløb', 'Valuta', 'Område', 'Note']];
  til.getRange(1, 1, 1, 14).setValues(hoved).setFontWeight('bold');
  til.setFrozenRows(1);
  if (!fra || fra.getLastRow() < 2) return 0;
  var nk = Math.min(14, fra.getLastColumn());
  var v = fra.getRange(2, 1, fra.getLastRow() - 1, nk).getDisplayValues().map(function (r) { while (r.length < 14) r.push(''); return r; });
  til.getRange(2, 1, v.length, 14).setNumberFormat('@').setValues(v);
  return v.length;
}

// ---- fanen Bilag: gammel journal + nye bilag fra Bilagsplan ----
function byggBilag_(lego, oss) {
  var kp = {};
  oss.getSheetByName(FANE.KONTO).getRange('A3:B60').getDisplayValues().forEach(function (r) { if (r[0]) kp[r[0]] = r[1]; });
  var kobling = bilagKoblinger_(lego, oss), filer = {}, rk = [], set = {};
  ['2025', '2026'].forEach(function (aar) {
    filer[aar] = filKort_(DriveApp.getFolderById(BILAG_AAR_MAPPE[aar]), {});
    var kurs = Number(lego.getSheetByName(FANE['SALG' + aar.slice(2)]).getRange('R2').getValue()) || 7.46;
    journal_(aar).forEach(function (j) {
      var fil = filer[aar][j.filnavn.split(/[\/\\]/).pop()] || '';
      set[Number(aar) + j.nr] = true;
      rk.push([j.nr, Number(aar), j.dato, bilagType_(j.konto), j.konto, j.kontonavn || kp[j.konto] || '', j.modpart, j.beloeb, j.valuta,
        j.beloebDkk !== '' ? j.beloebDkk : (j.valuta === 'EUR' && j.beloeb !== '' ? j.beloeb * kurs : j.beloeb), j.moms, j.skat,
        'Ukendt', kobling[aar + j.nr] || j.bogfoert, fil, j.note]);
    });
  });
  var plan = oss.getSheetByName(BILAGSPLAN);
  if (plan && plan.getLastRow() > 1) {
    plan.getRange(2, 1, plan.getLastRow() - 1, 14).getDisplayValues().forEach(function (p) {
      var r = bilagFraPlan_(lego, p, kp, kobling);
      if (r && !set[r[1] + r[0]]) { set[r[1] + r[0]] = true; rk.push(r); }
    });
  }
  rk.sort(function (a, b) { return a[1] - b[1] || Number(String(a[0]).slice(1)) - Number(String(b[0]).slice(1)); });
  var sh = oss.insertSheet(BILAG_FANE);
  sh.getRange(1, 1, 1, BILAG_KOL.length).setValues([BILAG_KOL]).setFontWeight('bold').setBackground(NAVY).setFontColor('#ffffff');
  sh.setFrozenRows(1);
  if (rk.length) {
    sikrRaekker_(sh, rk.length + 100);
    sh.getRange(2, 5, rk.length, 1).setNumberFormat('@');
    sh.getRange(2, 1, rk.length, BILAG_KOL.length).setValues(rk);
    sh.getRange(2, 3, rk.length, 1).setNumberFormat('dd-mm-yyyy');
    sh.getRange(2, 8, rk.length, 1).setNumberFormat('#,##0.00');
    sh.getRange(2, 10, rk.length, 2).setNumberFormat('#,##0.00');
  }
  sh.getRange(2, 13, sh.getMaxRows() - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(['Lego', 'Retro Design', 'Fælles', 'Privat', 'Ukendt'], true).setAllowInvalid(true).build());
  sh.setColumnWidth(7, 220); sh.setColumnWidth(14, 260); sh.setColumnWidth(15, 120); sh.setColumnWidth(16, 360);
  return { antal: rk.length, udenFil: rk.filter(function (r) { return !r[14]; }).length };
}

// "aar+Bxxx" → "Salg 2026: 260618-6285 (02-09-2026)" / "Udgifter 2026: Harald Nyborg"
function bilagKoblinger_(lego, oss) {
  var k = {}, tz = lego.getSpreadsheetTimeZone();
  var tilfoej = function (noegle, tekst) { k[noegle] = k[noegle] ? k[noegle] + '; ' + tekst : tekst; };
  ['2025', '2026'].forEach(function (aar) {
    var s = lego.getSheetByName(FANE['SALG' + aar.slice(2)]);
    if (s && s.getLastRow() >= SALG_START) {
      s.getRange(SALG_START, 1, s.getLastRow() - SALG_START + 1, 16).getValues().forEach(function (r) {
        var d = r[0] instanceof Date ? Utilities.formatDate(r[0], tz, 'dd-MM-yyyy') : String(r[0]);
        delBilagsnr_(r[15]).forEach(function (nr) { tilfoej(aar + nr, 'Salg ' + aar + ': ' + r[1] + ' (' + d + ')'); });
      });
    }
    var u = oss.getSheetByName(FANE['UDG' + aar.slice(2)]);
    if (u && u.getLastRow() >= START) {
      u.getRange(START, 1, u.getLastRow() - START + 1, 5).getValues().forEach(function (r) {
        delBilagsnr_(r[0]).forEach(function (nr) { tilfoej(aar + nr, 'Udgifter ' + aar + ': ' + r[4]); });
      });
    }
  });
  return k;
}
function delBilagsnr_(v) { return String(v || '').split(/[,;\s]+/).filter(function (x) { return /^B\d+$/i.test(x); }).map(function (x) { return x.toUpperCase(); }); }

function filKort_(mappe, kort) {
  var f = mappe.getFiles();
  while (f.hasNext()) { var x = f.next(); if (!kort[x.getName()]) kort[x.getName()] = x.getUrl(); }
  var m = mappe.getFolders();
  while (m.hasNext()) filKort_(m.next(), kort);
  return kort;
}

// Ordresum (varer + fragt modtaget, EUR) for ordren som cellen "Salg 2026!P13" står i (samme dato og køber)
function ordreSum_(lego, celle) {
  var m = String(celle).match(/^'?(.+?)'?!([A-Z]+)(\d+)$/);
  if (!m) return '';
  var sh = lego.getSheetByName(m[1]);
  if (!sh) return '';
  var v = sh.getRange(SALG_START, 1, Math.max(1, sh.getLastRow() - SALG_START + 1), 9).getValues(), i = Number(m[3]) - SALG_START;
  if (!v[i]) return '';
  var dato = String(v[i][0]), koeber = String(v[i][2]), sum = 0;
  v.forEach(function (r) { if (String(r[0]) === dato && String(r[2]) === koeber) sum += (Number(r[7]) || 0) + (Number(r[8]) || 0); });
  return Math.round(sum * 100) / 100;
}

function bilagType_(konto) {
  var k = String(konto || '');
  if (!k) return 'Dokumentation';
  if (/^10/.test(k)) return 'Salg';
  if (/^20/.test(k)) return 'Varekøb';
  if (k === '3030') return 'Fragt';
  if (/^9/.test(k)) return 'Privat';
  return 'Udgift';
}

// ---- gammel journal (CSV: ; som skilletegn, komma som decimal) ----
function journal_(aar) {
  var tekst;
  try { tekst = DriveApp.getFileById(JOURNAL_ID[aar]).getBlob().getDataAsString('UTF-8'); } catch (e) { return []; }
  var rk = csvParse_(tekst.replace(/^﻿/, ''), ';');
  var h = rk.shift().map(function (x) { return String(x).trim().toLowerCase(); });
  var col = function (navn) { return h.indexOf(navn); };
  var g = function (r, navn) { var i = col(navn); return i < 0 ? '' : String(r[i] || '').trim(); };
  return rk.filter(function (r) { return /^B\d+$/i.test(g(r, 'bilagsnr')); }).map(function (r) {
    return {
      nr: g(r, 'bilagsnr').toUpperCase(), dato: isoDato_(g(r, 'dato')), konto: g(r, 'konto'), kontonavn: g(r, 'kontonavn'),
      modpart: g(r, 'modpart'), beloeb: tal_(g(r, 'beløb')), valuta: g(r, 'valuta'), beloebDkk: tal_(g(r, 'beløb dkk')),
      moms: tal_(g(r, 'moms dkk')), skat: g(r, 'skattepligtigt'), filnavn: g(r, 'filnavn'), bogfoert: g(r, 'bogført'), note: g(r, 'note')
    };
  });
}
function journalRaekke_(aar, nr) { return journal_(aar).filter(function (j) { return j.nr === nr; })[0] || null; }

function csvParse_(tekst, sep) {
  var rk = [], r = [], felt = '', i = 0, iCit = false;
  for (; i < tekst.length; i++) {
    var c = tekst.charAt(i);
    if (iCit) {
      if (c === '"') { if (tekst.charAt(i + 1) === '"') { felt += '"'; i++; } else iCit = false; }
      else felt += c;
    } else if (c === '"') iCit = true;
    else if (c === sep) { r.push(felt); felt = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && tekst.charAt(i + 1) === '\n') i++;
      r.push(felt); felt = '';
      if (r.length > 1 || r[0] !== '') rk.push(r);
      r = [];
    } else felt += c;
  }
  if (felt !== '' || r.length) { r.push(felt); rk.push(r); }
  return rk;
}
// "1.342,31" → 1342.31 ; "" → ""
function tal_(s) {
  s = String(s === undefined || s === null ? '' : s).replace(/[^\d,.\-]/g, '');
  if (!s) return '';
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
  var n = Number(s);
  return isNaN(n) ? '' : n;
}
// "2026-07-01" / "01-07-2026" → "2026-07-01" (tekst, så Sheets selv læser datoen)
function isoDato_(s) {
  s = String(s || '').trim();
  var m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return m[1] + '-' + m[2] + '-' + m[3];
  m = s.match(/^(\d{1,2})[-.\/](\d{1,2})[-.\/](\d{4})/); if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  return '';
}

// ---- afslut flytningen: sammenlign tallene og slet de gamle faner i Lego-arket ----
function afslutFlytningMenu() {
  var ui = SpreadsheetApp.getUi(), lego = SpreadsheetApp.getActive(), oss = oekonomi_();
  if (!oss) { ui.alert('Økonomi-arket findes ikke. Kør først CTS → Opret økonomi-ark.'); return; }
  var b133 = journalRaekke_('2026', 'B133'), ekstra = { '2025': 0, '2026': b133 ? Number(b133.beloeb) || 0 : 0 };
  var linjer = [], ok = true;
  ['2025', '2026'].forEach(function (aar) {
    var lu = lego.getSheetByName(FANE['UDG' + aar.slice(2)]), ls = lego.getSheetByName(FANE['SKAT' + aar.slice(2)]);
    var ou = oss.getSheetByName(FANE['UDG' + aar.slice(2)]), os = oss.getSheetByName(FANE['SKAT' + aar.slice(2)]);
    if (!lu || !ls) { linjer.push(aar + ': fanerne er allerede væk i Lego-arket'); return; }
    var a = [Number(lu.getRange('Q3').getValue()), Number(ou.getRange('Q3').getValue()), Number(ls.getRange('B18').getValue()), Number(os.getRange('B18').getValue())];
    if (a.some(isNaN) || String(os.getRange('B18').getDisplayValue()).charAt(0) === '#') {
      ok = false; linjer.push(aar + ': økonomi-arket regner ikke endnu – har du klikket "Tillad adgang" i Overblik B3?'); return;
    }
    var udgOk = Math.abs(a[1] - a[0] - ekstra[aar]) < 0.01, skatOk = Math.abs(a[2] - a[3] - ekstra[aar]) < 0.01;
    if (!udgOk || !skatOk) ok = false;
    linjer.push(aar + ' Udgifter i alt: Lego ' + kr_(a[0]) + ' → Økonomi ' + kr_(a[1]) + (udgOk ? ' ✓' : ' ✗') +
      '\n' + aar + ' Nettoavance:   Lego ' + kr_(a[2]) + ' → Økonomi ' + kr_(a[3]) + (skatOk ? ' ✓' : ' ✗'));
  });
  if (ekstra['2026']) linjer.push('(2026 forskel på ' + kr_(ekstra['2026']) + ' kr = B133 kørsel, som kun står i økonomi-arket – som aftalt.)');
  if (!ok) { ui.alert('Tallene stemmer ikke – intet er slettet', linjer.join('\n') + '\n\nSend et skærmbillede til Claude.', ui.ButtonSet.OK); return; }
  if (ui.alert('Tallene stemmer', linjer.join('\n') + '\n\nSlet nu Udgifter 2025/2026, Skat 2025/2026, Kontoplan og Bilagsplan i Lego-arket?',
    ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  [FANE.UDG25, FANE.UDG26, FANE.SKAT25, FANE.SKAT26, FANE.KONTO, BILAGSPLAN].forEach(function (navn) {
    var sh = lego.getSheetByName(navn); if (sh) lego.deleteSheet(sh);
  });
  ui.alert('Færdig', 'De gamle faner er slettet i Lego-arket. Økonomi ligger nu i "' + oss.getName() + '":\n' + oss.getUrl(), ui.ButtonSet.OK);
}
function kr_(n) { return (Math.round(n * 100) / 100).toFixed(2).replace('.', ','); }

// ======================================================================
//  HJÆLPERE
// ======================================================================

function ind_(fane, kol, fra) { return 'INDIRECT("\'' + fane + '\'!' + kol + fra + ':' + kol + '")'; }

function proev_(fn, hvad) {
  var sidste;
  for (var i = 0; i < 3; i++) {
    try { return fn(); } catch (e) { sidste = e; SpreadsheetApp.flush(); Utilities.sleep(2000 * (i + 1)); }
  }
  throw new Error('Kunne ikke ' + hvad + ': ' + (sidste && sidste.message));
}

// Kør fn med arket på engelsk landestandard (så formler med komma parses), og sæt tilbage bagefter
function medEngelsk_(ss, fn) {
  var gl = ss.getSpreadsheetLocale();
  ss.setSpreadsheetLocale('en_US'); SpreadsheetApp.flush();
  try { return fn(); } finally { SpreadsheetApp.flush(); ss.setSpreadsheetLocale(gl && gl !== 'en_US' ? gl : 'da_DK'); SpreadsheetApp.flush(); }
}

function findDbStart_(db) {
  var v = db.getRange(1, 1, 5, 1).getDisplayValues();
  for (var i = 0; i < v.length; i++) if (String(v[i][0]).trim().toLowerCase() === 'lego number') return i + 2;
  return 0;
}
function dbRef_() {
  var db = SpreadsheetApp.getActive().getSheetByName(FANE.DB);
  var s = db ? findDbStart_(db) : 0;
  if (!s) throw new Error('Fanen DB med overskriften "Lego number" findes ikke.');
  PropertiesService.getScriptProperties().setProperty('DB_START', String(s));
  return { A: 'DB!$A$' + s + ':$A', B: 'DB!$B$' + s + ':$B', C: 'DB!$C$' + s + ':$C', D: 'DB!$D$' + s + ':$D' };
}

function mappeForRegneark_(ss) {
  var it = DriveApp.getFileById(ss.getId()).getParents();
  return it.hasNext() ? it.next() : DriveApp.getRootFolder();
}
function underMappe_(foraeldre, navn) {
  var it = foraeldre.getFoldersByName(navn);
  return it.hasNext() ? it.next() : foraeldre.createFolder(navn);
}

var NAVY = '#1f3864';
function nyFane_(ss, navn, titel, overskrifter, overskriftRaekke, titelBredde) {
  var sh = ss.insertSheet(ss.getSheets().length);
  sh.setName(navn);
  var n = titelBredde || overskrifter.length;
  sh.getRange(1, 1, 1, n).merge().setValue(titel).setBackground(NAVY).setFontColor('#ffffff')
    .setFontWeight('bold').setFontSize(13).setHorizontalAlignment('center');
  if (overskrifter.length) {
    sh.getRange(overskriftRaekke, 1, 1, overskrifter.length).setValues([overskrifter]).setBackground(NAVY)
      .setFontColor('#ffffff').setFontWeight('bold').setHorizontalAlignment('center').setWrap(true);
  }
  sh.setFrozenRows(overskriftRaekke);
  return sh;
}

function sikrRaekker_(sh, antal) {
  var mangler = antal - sh.getMaxRows();
  if (mangler > 0) sh.insertRowsAfter(sh.getMaxRows(), mangler);
}

function ark_(navn) {
  var sh = SpreadsheetApp.getActive().getSheetByName(navn);
  if (!sh) throw new Error('Fanen "' + navn + '" findes ikke. Kør CTS → Importér fra Excel.');
  return sh;
}

// ======================================================================
//  BYG FANERNE (tomme, med formler)
// ======================================================================

function byggAlt_(ss, data) {
  var db = ss.getSheetByName(FANE.DB);
  ss.setActiveSheet(db);
  ss.getSheets().forEach(function (sh) { if (sh.getName() !== FANE.DB) proev_(function () { ss.deleteSheet(sh); }, 'slette fanen ' + sh.getName()); });
  ss.getNamedRanges().forEach(function (r) { try { r.remove(); } catch (e) { /* ignorer */ } });
  SpreadsheetApp.flush(); Utilities.sleep(1000);

  var medOek = !oekonomi_();   // efter 2.0 ligger Kontoplan, Udgifter og Skat i økonomi-arket
  if (medOek) byggKontoplan_(ss, data);
  byggIndkoebslog_(ss);
  byggIndkoeb_(ss);
  byggSalg_(ss, '2025', data.salg2025.kurs);
  byggSalg_(ss, '2026', data.salg2026.kurs);
  if (medOek) {
    byggUdgifter_(ss, '2025');
    byggUdgifter_(ss, '2026');
    byggSkat_(ss, '2025', data.skat2025);
    byggSkat_(ss, '2026', data.skat2026);
  }
  byggDbSalgspriser_(ss);
  byggLager_(ss);
  byggEbay_(ss, data.ebay.titel);
  formlerAlle_(ss);

  ORDEN.forEach(function (k, i) { var sh = ss.getSheetByName(FANE[k]); if (sh) { ss.setActiveSheet(sh); ss.moveActiveSheet(i + 1); } });
}

function byggKontoplan_(ss, data) {
  var sh = nyFane_(ss, FANE.KONTO, 'KONTOPLAN OG LISTER', ['Konto', 'Kontonavn', '', 'Platforme (Indkøb)', 'Platforme (Salg)'], 2);
  sh.getRange('A3:A').setNumberFormat('@');
  var kp = (data && data.kontoplan) || [];
  if (kp.length) sh.getRange(3, 1, kp.length, 2).setValues(kp.map(function (r) { return [String(r[0]), r[1]]; }));
  sh.getRange(3, 4, PLATFORME.length, 1).setValues(PLATFORME.map(function (p) { return [p]; }));
  sh.getRange(3, 5, PLATFORME_SALG.length, 1).setValues(PLATFORME_SALG.map(function (p) { return [p]; }));
  sh.setColumnWidth(2, 280); sh.setColumnWidths(4, 2, 170);
}

function byggIndkoebslog_(ss) {
  var sh = nyFane_(ss, FANE.LOG, 'INDKØBSLOG — Copenhagen Treasures and Services',
    ['Indkøbsdato', 'Samlet køb (DKK)', 'Skattepligt', 'Noter', 'Sæt i alt', 'Solgt', 'Klar (På lager)', 'Ikke klar',
      'Salg 2025 (DKK)', 'Salg 2026 (DKK)', 'Salg i alt (DKK)', 'ROI', 'MappeID'], 2);
  sh.getRange('A3:A').setNumberFormat('0');
  sh.getRange('B3:B').setNumberFormat('#,##0.00');
  sh.getRange('I3:K').setNumberFormat('#,##0.00');
  sh.getRange('L3:L').setNumberFormat('0.0%');
  sh.getRange('C3:C').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Ja', 'Nej'], true).build());
  sh.setColumnWidth(4, 360); sh.hideColumns(LK.MAPPEID);
}

function byggIndkoeb_(ss) {
  var sh = nyFane_(ss, FANE.INDKOEB, 'INDKØB — Copenhagen Treasures and Services',
    ['SKU', 'Købsdato', 'Set nr.', 'Navn', 'BL or eBay Average (€)', 'Købspris (DKK)',
      'Sættes til salg for:', 'Original Box', 'Sorteret', 'Fotos', 'Klar til salg', 'Stand (1-10)',
      'Salgsplatform', 'Lagerstatus', 'Salgsdato', 'Salgspris', 'Noter',
      'Værdikilde', 'Vejledning', 'Komplet', 'Fast købspris (DKK)', 'Foto-SKU', 'Listet'], 2);
  sh.getRange('B3:C').setNumberFormat('0');
  sh.getRange('E3:E').setNumberFormat('[$€]#,##0.00');
  sh.getRange('F3:G').setNumberFormat('#,##0.00');
  sh.getRange('U3:U').setNumberFormat('#,##0.00');
  sh.setColumnWidth(1, 140); sh.setColumnWidth(4, 260); sh.setColumnWidth(17, 300);
  sh.hideColumns(K.FOTOSKU);
}

// Afkrydsning, rullelister og formater på et område af rækker i Indkøb
function saetValidering_(sh, fra, antal) {
  if (antal < 1) return;
  var cb = SpreadsheetApp.newDataValidation().requireCheckbox().build();
  [K.SORTERET, K.FOTOS, K.KLAR, K.VEJLEDNING, K.KOMPLET, K.LISTET].forEach(function (k) { sh.getRange(fra, k, antal, 1).setDataValidation(cb); });
  var liste = function (v) { return SpreadsheetApp.newDataValidation().requireValueInList(v, true).setAllowInvalid(true).build(); };
  sh.getRange(fra, K.OVP, antal, 1).setDataValidation(liste(['Ja', 'Nej']));
  sh.getRange(fra, K.STAND, antal, 1).setDataValidation(liste(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']));
  sh.getRange(fra, K.PLATFORM, antal, 1).setDataValidation(liste(PLATFORME));
  sh.getRange(fra, K.KILDE, antal, 1).setDataValidation(liste(KILDER));
}

function byggSalg_(ss, aar, kurs) {
  var navn = FANE['SALG' + aar.slice(2)];
  var sh = nyFane_(ss, navn, 'SALG ' + aar + ' — Copenhagen Treasures and Services',
    ['Salgsdato', 'SKU', 'Køber', 'Platform', 'Indkøbspris (DKK)', 'Udgift Fragt', 'Portals gebyr',
      'Ordre Sum', 'Fragt (modtaget)', 'Refunderet (EUR)', 'Ordre Sum + Fragt (DKK)',
      'Fortjeneste sæt (DKK)', 'Fortjeneste Ordre (DKK)', 'Skattepligtigt', 'eBay-ordrenr.', 'Bilagsnr'], 3, 16);
  sh.getRange('E2').setValue('Udgifter'); sh.getRange('H2').setValue('Indtægter'); sh.getRange('J2').setValue('I alt:');
  sh.getRange('Q2').setValue('EUR/DKK kurs'); sh.getRange('R2').setValue(Number(kurs) || 7.46);
  sh.getRange('A2:R2').setFontWeight('bold');
  sh.getRange('A4:A').setNumberFormat('dd-mm-yyyy');
  sh.getRange('E4:F').setNumberFormat('#,##0.00');
  sh.getRange('G4:J').setNumberFormat('[$€]#,##0.00');
  sh.getRange('K4:M').setNumberFormat('#,##0.00');
  sh.getRange('K2:M2').setNumberFormat('#,##0.00');
  sh.getRange('D4:D').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(PLATFORME_SALG, true).setAllowInvalid(true).build());
  sh.setColumnWidth(3, 200);
}

function byggUdgifter_(ss, aar) {
  var navn = FANE['UDG' + aar.slice(2)];
  var sh = nyFane_(ss, navn, 'UDGIFTER ' + aar + ' — Copenhagen Treasures and Services',
    ['Bilagsnr', 'Dato', 'Konto', 'Kontonavn', 'Modpart', 'Beløb', 'Valuta', 'Beløb DKK', 'Moms DKK', 'Fradrag %', 'Fradrag DKK', 'Note'], 2, 12);
  sh.getRange('B3:B').setNumberFormat('dd-mm-yyyy');
  sh.getRange('C3:C').setNumberFormat('@');
  sh.getRange('F3:F').setNumberFormat('#,##0.00');
  sh.getRange('H3:I').setNumberFormat('#,##0.00');
  sh.getRange('K3:K').setNumberFormat('#,##0.00');
  sh.getRange('C3:C').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInRange(ss.getSheetByName(FANE.KONTO).getRange('A3:A'), true).setAllowInvalid(true).build());
  sh.getRange('G3:G').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['DKK', 'EUR'], true).build());
  // Opsummering pr. konto (N:Q)
  sh.getRange('N2').setValue('OPSUMMERING PR. KONTO').setFontWeight('bold');
  sh.getRange('N3').setValue('Driftsudgifter i alt (fradragsberettiget)').setFontWeight('bold');
  sh.getRange('N4:Q4').setValues([['Konto', 'Kontonavn', 'Beløb DKK', 'Fradrag DKK']]).setFontWeight('bold').setBackground(NAVY).setFontColor('#ffffff');
  sh.getRange('P3:Q').setNumberFormat('#,##0.00');
  sh.setColumnWidth(5, 200); sh.setColumnWidth(12, 320); sh.setColumnWidth(15, 240);
}

function byggSkat_(ss, aar, tekster) {
  var navn = FANE['SKAT' + aar.slice(2)];
  var sh = nyFane_(ss, navn, 'SKAT ' + aar + ' — Copenhagen Treasures and Services', ['Post', 'Beløb (DKK)', 'Note'], 2);
  (tekster || []).forEach(function (t) {
    var r = t[0]; if (r < 3) return;
    if (t[1] !== '') sh.getRange(r, 1).setValue(t[1]);
    if (t[2] !== '') sh.getRange(r, 3).setValue(t[2]);
  });
  [6, 9, 16].forEach(function (r) { sh.getRange(r, 1).setFontWeight('bold'); });
  sh.getRange(18, 1, 1, 2).setFontWeight('bold');
  sh.getRange('B4:B18').setNumberFormat('#,##0.00');
  sh.setColumnWidth(1, 420); sh.setColumnWidth(2, 140); sh.setColumnWidth(3, 300);
}

function byggDbSalgspriser_(ss) {
  var sh = nyFane_(ss, FANE.DBS, 'DB SALGSPRISER — Copenhagen Treasures and Services (opslag, EUR)',
    ['Sæt nr.', 'Tema', 'Gns. salgspris (€)', 'Antal salg', 'Højeste salgspris (€)', 'Laveste pris (€)'], 2);
  sh.getRange('C3:C').setNumberFormat('[$€]#,##0.00');
  sh.getRange('E3:F').setNumberFormat('[$€]#,##0.00');
}

function byggLager_(ss) {
  var sh = nyFane_(ss, FANE.LAGER, 'LAGER — Copenhagen Treasures and Services',
    ['SKU', 'Stand', 'Til salg på', 'Set nr.', 'Navn', 'Theme', 'Subtheme', 'Noter'], 2);
  sh.setColumnWidth(1, 140); sh.setColumnWidth(5, 260); sh.setColumnWidth(8, 300);
}

function byggEbay_(ss, titel) {
  var sh = nyFane_(ss, FANE.EBAY, titel || 'eBAY-AFSTEMNING',
    ['SKU (eBay)', 'Titel (eBay)', 'Match i Indkøb', 'Lagerstatus', 'Navn i Indkøb', 'Vurdering', 'Dublet',
      'Normaliseret SKU', 'Match (norm.)', 'Lagerstatus (norm.)', 'Vurdering (normaliseret)'], 2, 11);
  sh.getRange('M2:N2').setValues([['OPSUMMERING', '']]).setFontWeight('bold');
  sh.getRange('M3:M7').setValues([['Antal eBay-opslag'], ["Unikke SKU'er i listen"], ['Dubletter i listen'], ['OK'], ['Kræver handling']]);
  sh.setColumnWidth(2, 380); sh.setColumnWidth(6, 260); sh.setColumnWidth(11, 280); sh.setColumnWidth(13, 200);
}

// ======================================================================
//  FORMLER (lægges i overskriftsrækken og bruger INDIRECT, så de tåler
//  at rækker indsættes øverst eller slettes)
// ======================================================================

function formlerAlle_(ss) {
  var db = dbRef_();
  formlerIndkoebslog_(ss.getSheetByName(FANE.LOG));
  formlerIndkoeb_(ss.getSheetByName(FANE.INDKOEB), db);
  formlerSalg_(ss.getSheetByName(FANE.SALG25), '2025');
  formlerSalg_(ss.getSheetByName(FANE.SALG26), '2026');
  formlerOekonomi_(ss);   // kun hvis fanerne (stadig) findes i dette ark
  formlerDbSalgspriser_(ss.getSheetByName(FANE.DBS), db);
  formlerLager_(ss.getSheetByName(FANE.LAGER), db);
  if (ss.getSheetByName(FANE.EBAY)) formlerEbay_(ss.getSheetByName(FANE.EBAY));
}

// Udgifter og Skat (i Lego-arket før flytningen, i økonomi-arket efter)
function formlerOekonomi_(ss) {
  ['2025', '2026'].forEach(function (aar) {
    var u = ss.getSheetByName(FANE['UDG' + aar.slice(2)]), k = ss.getSheetByName(FANE['SKAT' + aar.slice(2)]);
    if (u) formlerUdgifter_(u, aar);
    if (k) formlerSkat_(k, aar);
  });
}

function formlerIndkoebslog_(sh) {
  var I = FANE.INDKOEB, L = FANE.LOG;
  var fd = 'logdato,' + ind_(L, 'A', 3) + ',inddato,' + ind_(I, 'B', 3) + ',indstatus,' + ind_(I, 'N', 3) + ',';
  sh.getRange('E2').setFormula('=LET(' + fd + '{"Sæt i alt";ARRAYFORMULA(IF(logdato="","",COUNTIF(inddato,logdato)))})');
  sh.getRange('F2').setFormula('=LET(' + fd + '{"Solgt";ARRAYFORMULA(IF(logdato="","",COUNTIFS(inddato,logdato,indstatus,"Solgt")))})');
  sh.getRange('G2').setFormula('=LET(' + fd + '{"Klar (På lager)";ARRAYFORMULA(IF(logdato="","",COUNTIFS(inddato,logdato,indstatus,"På lager")))})');
  sh.getRange('H2').setFormula('=LET(logdato,' + ind_(L, 'A', 3) + ',ialt,' + ind_(L, 'E', 3) + ',solgte,' + ind_(L, 'F', 3) + ',klare,' + ind_(L, 'G', 3) +
    ',{"Ikke klar";ARRAYFORMULA(IF(logdato="","",ialt-solgte-klare))})');
  ['2025', '2026'].forEach(function (aar, i) {
    var S = FANE['SALG' + aar.slice(2)];
    sh.getRange(2, 9 + i).setFormula('=LET(logdato,' + ind_(L, 'A', 3) + ',skuer,' + ind_(S, 'B', SALG_START) + ',ordre,' + ind_(S, 'H', SALG_START) + ',' +
      'pre,ARRAYFORMULA(UPPER(IFERROR(LEFT(skuer,FIND("-",skuer)-1),""))),beloeb,ARRAYFORMULA(IF(ISNUMBER(ordre),ordre,0)),' +
      '{"Salg ' + aar + ' (DKK)";MAP(logdato,LAMBDA(batchdato,IF(batchdato="","",SUMPRODUCT((pre=UPPER(TO_TEXT(batchdato)))*beloeb)*\'' + S + '\'!$R$2)))})');
  });
  sh.getRange('K2').setFormula('=LET(logdato,' + ind_(L, 'A', 3) + ',salg2025,' + ind_(L, 'I', 3) + ',salg2026,' + ind_(L, 'J', 3) +
    ',{"Salg i alt (DKK)";ARRAYFORMULA(IF(logdato="","",salg2025+salg2026))})');
  sh.getRange('L2').setFormula('=LET(logdato,' + ind_(L, 'A', 3) + ',pris,' + ind_(L, 'B', 3) + ',salg,' + ind_(L, 'K', 3) +
    ',{"ROI";ARRAYFORMULA(IF(logdato="","",IFERROR(salg/pris-1,"")))})');
}

function formlerIndkoeb_(sh, db) {
  var I = FANE.INDKOEB, L = FANE.LOG;
  // A: SKU = Købsdato-Setnr, + -a/-b ved dubletter (også første række)
  sh.getRange('A2').setFormula('=LET(datoer,' + ind_(I, 'B', 3) + ',saetnr,' + ind_(I, 'C', 3) + ',raekker,ARRAYFORMULA(ROW(datoer)),' +
    '{"SKU";ARRAYFORMULA(IF(datoer="","",datoer&"-"&saetnr&IF(saetnr="","",IF(COUNTIFS(datoer,datoer,saetnr,saetnr)>1,' +
    '"-"&CHAR(96+COUNTIFS(datoer,datoer,saetnr,saetnr,raekker,"<="&raekker)),""))))})');
  // D: Navn fra DB (prøver også "<nr>-1")
  sh.getRange('D2').setFormula('=LET(datoer,' + ind_(I, 'B', 3) + ',saetnr,' + ind_(I, 'C', 3) + ',dbtabel,{ARRAYFORMULA(TO_TEXT(' + db.A + ')),' + db.B + '},' +
    '{"Navn";ARRAYFORMULA(IF(datoer="","",IFERROR(VLOOKUP(TO_TEXT(saetnr),dbtabel,2,FALSE),' +
    'IFERROR(VLOOKUP(TO_TEXT(saetnr)&"-1",dbtabel,2,FALSE),"Sæt findes ikke"))))})');
  // F: Købspris = fast pris hvis udfyldt, ellers (batchpris − faste priser) × værdi / sum af værdier uden fast pris
  sh.getRange('F2').setFormula('=LET(datoer,' + ind_(I, 'B', 3) + ',vaerdier,' + ind_(I, 'E', 3) + ',fast,' + ind_(I, 'U', 3) + ',' +
    'logtabel,{' + ind_(L, 'A', 3) + ',' + ind_(L, 'B', 3) + '},' +
    'fastsum,MAP(datoer,LAMBDA(batchdato,IF(batchdato="",0,SUMIFS(fast,datoer,batchdato)))),' +
    'udensum,MAP(datoer,LAMBDA(batchdato,IF(batchdato="",0,SUMIFS(vaerdier,datoer,batchdato,fast,"")))),' +
    '{"Købspris (DKK)";ARRAYFORMULA(IF(datoer="","",IF(fast<>"",fast,IFERROR((VLOOKUP(datoer,logtabel,2,FALSE)-fastsum)' +
    '*vaerdier/udensum,0))))})');
  // N: Lagerstatus = Solgt hvis SKU findes i Salg 2025/2026, ellers På lager hvis Klar til salg
  sh.getRange('N2').setFormula('=LET(skuer,' + ind_(I, 'A', 3) + ',klar,' + ind_(I, 'K', 3) + ',solgt2025,' + ind_(FANE.SALG25, 'B', SALG_START) + ',solgt2026,' + ind_(FANE.SALG26, 'B', SALG_START) + ',' +
    '{"Lagerstatus";ARRAYFORMULA(IF(skuer="","",IF(COUNTIF(solgt2025,skuer)+COUNTIF(solgt2026,skuer)>0,"Solgt",IF(klar=TRUE,"På lager",""))))})');
}

// Summer pr. ordre (samme dato + køber) beregnet række for række. SUMIFS udvider ikke i ARRAYFORMULA,
// derfor MAP med SUMIFS pr. række.
function gruppe_(navne) {
  return navne.map(function (x) {
    return 'g' + x + ',MAP(dato,kober,LAMBDA(rdato,rkober,SUMIFS(' + x + ',dato,rdato,kober,rkober))),';
  }).join('');
}

function formlerSalg_(sh, aar) {
  var S = FANE['SALG' + aar.slice(2)], I = FANE.INDKOEB, L = FANE.LOG;
  var v = function (k) { return ind_(S, k, SALG_START); };
  var lad = 'dato,' + v('A') + ',sku,' + v('B') + ',kober,' + v('C') + ',fragtud,' + v('F') + ',gebyr,' + v('G') + ',ordre,' + v('H') +
    ',fragtind,' + v('I') + ',refund,' + v('J') + ',raekker,ARRAYFORMULA(ROW(dato)),tom,ARRAYFORMULA((dato="")*(sku="")),';
  var forste = 'COUNTIFS(dato,dato,kober,kober,raekker,"<"&raekker)=0';
  // E: indkøbspris fra Indkøb
  // Nyt LEGO (2.6.0): SKU "N-21348.K015" → købspris pr. stk. fra linje K015 i "Nyt LEGO køb"
  sh.getRange('E3').setFormula('=LET(' + lad + 'opslag,{' + ind_(I, 'A', 3) + ',' + ind_(I, 'F', 3) + '},' +
    'nytopslag,{' + ind_(NK_FANE, 'A', 3) + ',' + ind_(NK_FANE, 'O', 3) + '},' +
    '{"Indkøbspris (DKK)";ARRAYFORMULA(IF(sku="","",IFERROR(VLOOKUP(sku,opslag,2,FALSE),' +
    'IFERROR(VLOOKUP(REGEXEXTRACT(sku,"\\.(K\\d+)$"),nytopslag,2,FALSE),""))))})');
  // K: Ordre Sum + Fragt (DKK). 2025: pr. række. 2026: samlet pr. ordre på ordrens første række.
  if (aar === '2025') {
    sh.getRange('K3').setFormula('=LET(' + lad + '{"Ordre Sum + Fragt (DKK)";ARRAYFORMULA(IF(tom,"",(IF(ISNUMBER(ordre),ordre,0)+IF(ISNUMBER(fragtind),fragtind,0)-IF(ISNUMBER(refund),refund,0))*$R$2))})');
  } else {
    sh.getRange('K3').setFormula('=LET(' + lad + gruppe_(['ordre', 'fragtind', 'refund']) +
      '{"Ordre Sum + Fragt (DKK)";ARRAYFORMULA(IF(tom,"",IF(' + forste + ',(gordre+gfragtind-grefund)*$R$2,"")))})');
  }
  // L: Fortjeneste pr. sæt (fragt, gebyr og refusion fordelt efter ordresum inden for dato + køber)
  sh.getRange('L3').setFormula('=LET(' + lad + gruppe_(['ordre', 'fragtind', 'gebyr', 'refund', 'fragtud']) + 'indkoeb,' + v('E') + ',' +
    '{"Fortjeneste sæt (DKK)";ARRAYFORMULA(IF(tom,"",IFERROR((ordre+ordre/gordre*(gfragtind-ggebyr-grefund))*$R$2' +
    '-(ordre/gordre)*gfragtud-indkoeb,"")))})');
  // M: Fortjeneste pr. ordre på ordrens første række
  sh.getRange('M3').setFormula('=LET(' + lad + 'fsaet,' + v('L') + ',gfsaet,MAP(dato,kober,LAMBDA(rdato,rkober,SUMIFS(fsaet,dato,rdato,kober,rkober))),' +
    '{"Fortjeneste Ordre (DKK)";ARRAYFORMULA(IF(tom,"",IF(' + forste + ',gfsaet,"")))})');
  // N: Skattepligtigt (2026 slås op i Indkøbslog; 2025 er indtastet)
  if (aar === '2026') {
    sh.getRange('N3').setFormula('=LET(sku,' + v('B') + ',logtabel,{ARRAYFORMULA(UPPER(TO_TEXT(' + ind_(L, 'A', 3) + '))),' + ind_(L, 'C', 3) + '},' +
      '{"Skattepligtigt";ARRAYFORMULA(IF(sku="","",IF(LEFT(sku,2)="N-","Ja",IFERROR(VLOOKUP(UPPER(IFERROR(LEFT(sku,FIND("-",sku)-1),"")),logtabel,2,FALSE),""))))})');
  }
  // Totaler i række 2
  sh.getRange('K2').setFormula('=SUM(' + v('K') + ')');
  sh.getRange('L2').setFormula('=SUM(' + v('L') + ')');
  sh.getRange('M2').setFormula('=SUM(' + v('M') + ')');
}

function formlerUdgifter_(sh, aar) {
  var U = FANE['UDG' + aar.slice(2)], S = FANE['SALG' + aar.slice(2)];
  var v = function (k) { return ind_(U, k, 3); };
  var kp = '{ARRAYFORMULA(TO_TEXT(' + ind_(FANE.KONTO, 'A', 3) + ')),' + ind_(FANE.KONTO, 'B', 3) + '}';
  sh.getRange('D2').setFormula('=LET(konto,' + v('C') + ',kontotabel,' + kp + ',{"Kontonavn";ARRAYFORMULA(IF(konto="","",IFERROR(VLOOKUP(TO_TEXT(konto),kontotabel,2,FALSE),"")))})');
  sh.getRange('H2').setFormula('=LET(beloeb,' + v('F') + ',valuta,' + v('G') + ',{"Beløb DKK";ARRAYFORMULA(IF(beloeb="","",IF(valuta="EUR",beloeb*\'' + S + '\'!$R$2,beloeb)))})');
  sh.getRange('K2').setFormula('=LET(beloeb,' + v('F') + ',beloebdkk,' + v('H') + ',procent,' + v('J') + ',{"Fradrag DKK";ARRAYFORMULA(IF(beloeb="","",beloebdkk*IF(ISNUMBER(procent),procent,0)/100))})');
  sh.getRange('P3').setFormula('=SUM(' + v('H') + ')');
  sh.getRange('Q3').setFormula('=SUM(' + v('K') + ')');
  sh.getRange('N5').setFormula('=IFERROR(LET(konto,' + v('C') + ',beloebdkk,' + v('H') + ',fradrag,' + v('K') + ',kontotabel,' + kp + ',' +
    'liste,SORT(UNIQUE(FILTER(ARRAYFORMULA(TO_TEXT(konto)),konto<>""))),' +
    'HSTACK(liste,MAP(liste,LAMBDA(kontonr,IFERROR(VLOOKUP(kontonr,kontotabel,2,FALSE),""))),MAP(liste,LAMBDA(kontonr,SUMIF(konto,kontonr,beloebdkk))),MAP(liste,LAMBDA(kontonr,SUMIF(konto,kontonr,fradrag))))),"")');
}

function formlerSkat_(sh, aar) {
  var S = FANE['SALG' + aar.slice(2)], U = FANE['UDG' + aar.slice(2)];
  var v = function (k) { return ind_(S, k, SALG_START); };
  var kurs = '\'' + S + '\'!$R$2';
  var basis = 'LET(dato,' + v('A') + ',kober,' + v('C') + ',fragtud,' + v('F') + ',gebyr,' + v('G') + ',ordre,' + v('H') +
    ',fragtind,' + v('I') + ',refund,' + v('J') + ',skat,' + v('N') + ',erja,ARRAYFORMULA(skat="Ja"),';
  var lad = function (g) {
    return basis + gruppe_(['ordre'].concat(g)) + 'andel,ARRAYFORMULA(IFERROR(IF(ISNUMBER(ordre),ordre,0)/gordre,0)),';
  };
  sh.getRange('B4').setFormula('=' + kurs);
  sh.getRange('B7').setFormula('=SUM(' + v('K') + ')');
  var b8 = 'SUMPRODUCT(erja*IF(ISNUMBER(ordre),ordre,0))*' + kurs + '+SUMPRODUCT(erja*andel*gfragtind)*' + kurs;
  if (aar === '2026') b8 += '-SUMPRODUCT(erja*andel*grefund)*' + kurs;
  sh.getRange('B8').setFormula('=' + lad(aar === '2026' ? ['fragtind', 'refund'] : ['fragtind']) + 'ARRAYFORMULA(' + b8 + '))');
  sh.getRange('B10').setFormula('=SUMIF(' + v('N') + ',"Ja",' + v('E') + ')');
  sh.getRange('B11').setFormula('=' + lad(['gebyr']) + 'ARRAYFORMULA(SUMPRODUCT(erja*andel*ggebyr)*' + kurs + '))');
  sh.getRange('B13').setFormula('=' + lad(['fragtud']) + 'ARRAYFORMULA(SUMPRODUCT(erja*andel*gfragtud)))');
  sh.getRange('B14').setFormula('=\'' + U + '\'!$Q$3');
  sh.getRange('B17').setFormula('=' + basis + 'ARRAYFORMULA(SUMPRODUCT(IFERROR(erja/COUNTIFS(dato,dato,kober,kober,skat,"Ja"),0))))');
  sh.getRange('B18').setFormula('=B8-B10-B11-B13-B14');
}

function formlerDbSalgspriser_(sh, db) {
  var s25 = FANE.SALG25, s26 = FANE.SALG26;
  sh.getRange('A3').setFormula(
    '=IFERROR(LET(salgsku,VSTACK(' + ind_(s25, 'B', SALG_START) + ',' + ind_(s26, 'B', SALG_START) + '),' +
    'salgpris,VSTACK(' + ind_(s25, 'H', SALG_START) + ',' + ind_(s26, 'H', SALG_START) + '),' +
    'gyldig,ARRAYFORMULA((salgsku<>"")*ISNUMBER(salgpris)*(IF(ISNUMBER(salgpris),salgpris,0)>0)),' +
    'skuliste,FILTER(salgsku,gyldig=1),prisliste,FILTER(salgpris,gyldig=1),' +
    'nrliste,ARRAYFORMULA(IFERROR(REGEXEXTRACT(TO_TEXT(skuliste),"^[^-]*-([^-]+)"),TO_TEXT(skuliste))),' +
    'unikke,UNIQUE(nrliste),' +
    'temaer,ARRAYFORMULA(IFERROR(VLOOKUP(unikke,{ARRAYFORMULA(TO_TEXT(' + db.A + ')),' + db.C + '},2,FALSE),"")),' +
    'antal,MAP(unikke,LAMBDA(saet,SUM(ARRAYFORMULA(--(nrliste=saet))))),' +
    'snit,MAP(unikke,LAMBDA(saet,SUM(ARRAYFORMULA((nrliste=saet)*prisliste))/SUM(ARRAYFORMULA(--(nrliste=saet))))),' +
    'hoejest,MAP(unikke,LAMBDA(saet,MAX(FILTER(prisliste,nrliste=saet)))),' +
    'lavest,MAP(unikke,LAMBDA(saet,MIN(FILTER(prisliste,nrliste=saet)))),' +
    'visnr,ARRAYFORMULA(IFERROR(VALUE(unikke),unikke)),' +
    'SORT(HSTACK(visnr,temaer,snit,antal,hoejest,lavest),1,TRUE)),"")');
}

function formlerLager_(sh, db) {
  var I = FANE.INDKOEB;
  var v = function (k) { return ind_(I, k, 3); };
  sh.getRange('A3').setFormula('=IFERROR(LET(' +
    'skuer,' + v('A') + ',saetnr,' + v('C') + ',navne,' + v('D') + ',sorteret,' + v('I') + ',fotos,' + v('J') + ',klar,' + v('K') + ',' +
    'stand,' + v('L') + ',platform,' + v('M') + ',status,' + v('N') + ',noter,' + v('Q') + ',' +
    'temaer,ARRAYFORMULA(IFERROR(VLOOKUP(TO_TEXT(saetnr),{ARRAYFORMULA(TO_TEXT(' + db.A + ')),' + db.C + '},2,FALSE),"")),' +
    'undertemaer,ARRAYFORMULA(IFERROR(VLOOKUP(TO_TEXT(saetnr),{ARRAYFORMULA(TO_TEXT(' + db.A + ')),' + db.D + '},2,FALSE),"")),' +
    'vis,ARRAYFORMULA((sorteret=TRUE)*(fotos=TRUE)*(klar=TRUE)*(status="På lager")),' +
    'SORT(FILTER({skuer,stand,platform,saetnr,navne,temaer,undertemaer,noter},vis=1),4,TRUE)),"")');
}

function formlerEbay_(sh) {
  var E = FANE.EBAY, I = FANE.INDKOEB;
  var lad = 'LET(sku,' + ind_(E, 'A', 3) + ',indsku,' + ind_(I, 'A', 3) + ',indstatus,' + ind_(I, 'N', 3) + ',indnavn,' + ind_(I, 'D', 3) + ',';
  sh.getRange('C2').setFormula('=' + lad + '{"Match i Indkøb";ARRAYFORMULA(IF(sku="","",COUNTIF(indsku,sku)))})');
  sh.getRange('D2').setFormula('=' + lad + '{"Lagerstatus";ARRAYFORMULA(IF(sku="","",IFERROR(VLOOKUP(sku,{indsku,indstatus},2,FALSE),"—")))})');
  sh.getRange('E2').setFormula('=' + lad + '{"Navn i Indkøb";ARRAYFORMULA(IF(sku="","",IFERROR(VLOOKUP(sku,{indsku,indnavn},2,FALSE),"—")))})');
  sh.getRange('F2').setFormula('=LET(sku,' + ind_(E, 'A', 3) + ',antalmatch,' + ind_(E, 'C', 3) + ',status1,' + ind_(E, 'D', 3) + ',{"Vurdering";ARRAYFORMULA(IF(sku="","",' +
    'IF(antalmatch=0,"SKU findes ikke i Indkøb",IF(status1="Solgt","ADVARSEL: solgt – opslag bør fjernes",IF(status1="På lager","OK","Ikke klar til salg")))))})');
  sh.getRange('G2').setFormula('=LET(sku,' + ind_(E, 'A', 3) + ',{"Dublet";ARRAYFORMULA(IF(sku="","",IF(COUNTIF(sku,sku)>1,"Dublet i eBay-liste","")))})');
  sh.getRange('H2').setFormula('=LET(sku,' + ind_(E, 'A', 3) + ',{"Normaliseret SKU";ARRAYFORMULA(IF(sku="","",SUBSTITUTE(UPPER(sku),"-","")))})');
  var norm = 'normind,ARRAYFORMULA(SUBSTITUTE(UPPER(indsku),"-","")),normsku,' + ind_(E, 'H', 3) + ',';
  sh.getRange('I2').setFormula('=' + lad + norm + '{"Match (norm.)";ARRAYFORMULA(IF(sku="","",COUNTIF(normind,normsku)))})');
  sh.getRange('J2').setFormula('=' + lad + norm + '{"Lagerstatus (norm.)";ARRAYFORMULA(IF(sku="","",IFERROR(VLOOKUP(normsku,{normind,indstatus},2,FALSE),"—")))})');
  sh.getRange('K2').setFormula('=LET(sku,' + ind_(E, 'A', 3) + ',antalmatch,' + ind_(E, 'C', 3) + ',normmatch,' + ind_(E, 'I', 3) + ',status2,' + ind_(E, 'J', 3) + ',{"Vurdering (normaliseret)";ARRAYFORMULA(IF(sku="","",' +
    'IF(normmatch=0,"FEJL: SKU findes slet ikke",IF(antalmatch=0,IF(status2="Solgt","Skrivefejl + solgt","Skrivefejl i SKU (kun formatforskel)"),' +
    'IF(status2="Solgt","ADVARSEL: solgt – opslag bør fjernes",IF(status2="På lager","OK","Ikke klar til salg"))))))})');
  sh.getRange('N3').setFormula('=COUNTA(' + ind_(E, 'A', 3) + ')');
  sh.getRange('N4').setFormula('=COUNTUNIQUE(' + ind_(E, 'A', 3) + ')');
  sh.getRange('N5').setFormula('=COUNTIF(' + ind_(E, 'G', 3) + ',"Dublet*")');
  sh.getRange('N6').setFormula('=COUNTIF(' + ind_(E, 'K', 3) + ',"OK")');
  sh.getRange('N7').setFormula('=N3-N6');
}

// Skriver formlerne igen uden at røre data
function opdaterFormler() {
  var ui = SpreadsheetApp.getUi(), ss = SpreadsheetApp.getActive();
  try {
    medEngelsk_(ss, function () { formlerAlle_(ss); });
    var oss = oekonomi_();
    if (oss) medEngelsk_(oss, function () { formlerOekonomi_(oss); });
  }
  catch (e) { ui.alert('Formlerne blev ikke opdateret', String(e.message || e), ui.ButtonSet.OK); return; }
  ui.alert('Formler opdateret', 'Data er ikke ændret. Kør "Kør kontrol mod Excel" for at sammenligne. Version ' + VERSION, ui.ButtonSet.OK);
}

// ======================================================================
//  IMPORT FRA EXCEL (importfilen cts-import.json i CTS-mappen)
// ======================================================================

function laesImportfil_(ss) {
  var cts = mappeForRegneark_(ss);
  var it = cts.getFilesByName(IMPORTFIL);
  if (!it.hasNext()) throw new Error('Filen ' + IMPORTFIL + ' ligger ikke i mappen ' + cts.getName() + ' i Drive.');
  var data = JSON.parse(it.next().getBlob().getDataAsString('UTF-8'));
  if (!data.indkoeb || !data.facit) throw new Error('Importfilen ser forkert ud.');
  return data;
}

function importerFraExcel() {
  var ui = SpreadsheetApp.getUi(), ss = SpreadsheetApp.getActive();
  var data;
  try { data = laesImportfil_(ss); } catch (e) { ui.alert('Import', e.message, ui.ButtonSet.OK); return; }
  if (!ss.getSheetByName(FANE.DB)) { ui.alert('Fanen DB mangler. Importen er stoppet, intet er ændret.'); return; }
  var svar = ui.prompt('Importér fra Excel',
    'Dette SLETTER alle faner i "' + ss.getName() + '" undtagen DB og bygger hele projektmappen forfra med data fra Excel ' +
    '(' + data.indkoeb.length + ' sæt, ' + data.indkoebslog.length + ' batches, ' + (data.salg2025.raekker.length + data.salg2026.raekker.length) + ' salg).\n\n' +
    'Skriv SLET ALT for at fortsætte:', ui.ButtonSet.OK_CANCEL);
  if (svar.getSelectedButton() !== ui.Button.OK || svar.getResponseText().trim().toUpperCase() !== 'SLET ALT') { ui.alert('Importen er annulleret. Intet er ændret.'); return; }

  try {
    medEngelsk_(ss, function () {
      byggAlt_(ss, data);
      skrivData_(ss, data);
    });
  } catch (e) {
    ui.alert('Importen stoppede', String(e.message || e) + '\n\nKør importen igen. Virker det ikke, så send et skærmbillede til Claude.', ui.ButtonSet.OK);
    return;
  }
  // Fotomapper: CTS/Lager (én mappe pr. købsdato)
  var cts = mappeForRegneark_(ss);
  var lager = underMappe_(cts, 'Lager');
  var p = PropertiesService.getScriptProperties();
  p.setProperty('ROD_MAPPE_ID', lager.getId());
  p.setProperty('TILSTAND', 'drift');
  p.setProperty('IMPORTERET', Utilities.formatDate(new Date(), 'Europe/Copenhagen', 'dd-MM-yyyy HH:mm'));
  hentNoegle_();
  SpreadsheetApp.flush();
  var res = kontrol_(ss, data);
  ui.alert('Import færdig',
    data.indkoeb.length + ' sæt og ' + (data.salg2025.raekker.length + data.salg2026.raekker.length) + ' salg er importeret.\n\n' +
    'Kontrol mod Excel: ' + res.ok + ' af ' + res.ialt + ' tal stemmer' + (res.afvig ? ', ' + res.afvig + ' afviger (se fanen Kontrol).' : ' ✓') +
    '\n\nFotos gemmes nu i: ' + stiTil_(lager), ui.ButtonSet.OK);
}

// Datoer skrives som tekst ÅÅÅÅ-MM-DD, så Sheets selv læser dem (ingen tidszone-forskydning)
function dato_(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
  return m ? m[1] + '-' + m[2] + '-' + m[3] : s;
}
// Tekst som "7236-2" eller "260906-7236-2" må ikke læses som dato/tal af Sheets
function tekst_(v) { return typeof v === 'string' && /^[\d\s\-\/.:,]+$/.test(v) && /[\-\/.:,\s]/.test(v) ? "'" + v : v; }
function vaerdi_(v) { return v && typeof v === 'object' && v.formel ? v.formel : (v === undefined || v === null ? '' : v); }

function skrivData_(ss, data) {
  // Indkøbslog
  var log = ss.getSheetByName(FANE.LOG);
  var lr = data.indkoebslog.map(function (r) { return [r[0], r[1], r[2] || 'Ja', r[3] || '']; });
  sikrRaekker_(log, START + lr.length + 50);
  if (lr.length) log.getRange(START, 1, lr.length, 4).setValues(lr);

  // Indkøb
  var ind = ss.getSheetByName(FANE.INDKOEB);
  var n = data.indkoeb.length;
  sikrRaekker_(ind, START + n + 200);
  var bc = [], e = [], gm = [], ov = [];
  data.indkoeb.forEach(function (r) {
    bc.push([r.dato, r.setnr === '' ? '' : tekst_(r.setnr)]);
    e.push([r.vaerdi === '' ? '' : r.vaerdi]);
    gm.push([r.salgFor, r.ovp, r.sorteret === true, r.fotos === true, r.klar === true, r.stand === '' ? '' : r.stand, r.platform]);
    //       O   P   Q noter  R kilde  S vejl.  T kompl. U fast    V foto-SKU
    ov.push(['', '', r.noter, r.kilde, false, false, r.fast === '' ? '' : r.fast, '']);
  });
  ind.getRange(START, K.DATO, n, 2).setValues(bc);
  ind.getRange(START, K.VAERDI, n, 1).setValues(e);
  ind.getRange(START, K.SALGFOR, n, 7).setValues(gm);
  ind.getRange(START, K.SALGSDATO, n, 8).setValues(ov);
  saetValidering_(ind, START, ind.getMaxRows() - START + 1);

  // Salg
  ['2025', '2026'].forEach(function (aar) {
    var sh = ss.getSheetByName(FANE['SALG' + aar.slice(2)]);
    var rk = data['salg' + aar].raekker;
    sikrRaekker_(sh, SALG_START + rk.length + 300);
    if (!rk.length) return;
    var g = function (r, k) { return vaerdi_(r[k]); };
    sh.getRange(SALG_START, 1, rk.length, 4).setValues(rk.map(function (r) { return [dato_(g(r, 'A')), tekst_(g(r, 'B')), g(r, 'C'), g(r, 'D')]; }));
    sh.getRange(SALG_START, 6, rk.length, 5).setValues(rk.map(function (r) { return [g(r, 'F'), g(r, 'G'), g(r, 'H'), g(r, 'I'), g(r, 'J')]; }));
    if (aar === '2025') sh.getRange(SALG_START, 14, rk.length, 1).setValues(rk.map(function (r) { return [g(r, 'N')]; }));
    sh.getRange(SALG_START, 15, rk.length, 2).setValues(rk.map(function (r) { return [g(r, 'O'), g(r, 'P')]; }));
  });

  // Udgifter
  ['2025', '2026'].forEach(function (aar) {
    var sh = ss.getSheetByName(FANE['UDG' + aar.slice(2)]);
    var rk = data['udgifter' + aar];
    if (!sh || !rk.length) return;
    var g = function (r, k) { return vaerdi_(r[k]); };
    sh.getRange(START, 1, rk.length, 3).setValues(rk.map(function (r) { return [g(r, 'A'), dato_(g(r, 'B')), String(g(r, 'C'))]; }));
    sh.getRange(START, 5, rk.length, 3).setValues(rk.map(function (r) { return [g(r, 'E'), g(r, 'F'), g(r, 'G')]; }));
    sh.getRange(START, 9, rk.length, 2).setValues(rk.map(function (r) { return [g(r, 'I'), g(r, 'J')]; }));
    sh.getRange(START, 12, rk.length, 1).setValues(rk.map(function (r) { return [g(r, 'L')]; }));
  });

  // eBay-afstemning
  var eb = ss.getSheetByName(FANE.EBAY);
  var er = data.ebay.raekker;
  sikrRaekker_(eb, START + er.length + 20);
  if (er.length) eb.getRange(START, 1, er.length, 2).setValues(er.map(function (r) { return [tekst_(r[0]), r[1]]; }));
  SpreadsheetApp.flush();
}

// ======================================================================
//  KONTROL MOD EXCEL
// ======================================================================

function koerKontrol() {
  var ui = SpreadsheetApp.getUi(), ss = SpreadsheetApp.getActive();
  var data;
  try { data = laesImportfil_(ss); } catch (e) { ui.alert('Kontrol', e.message, ui.ButtonSet.OK); return; }
  var res = kontrol_(ss, data);
  ui.alert('Kontrol mod Excel', res.ok + ' af ' + res.ialt + ' tal stemmer' + (res.afvig ? '. ' + res.afvig + ' afviger – se fanen Kontrol.' : ' ✓'), ui.ButtonSet.OK);
}

function kontrol_(ss, data) {
  var F = data.facit, linjer = [], detaljer = [];
  var tal = function (x) { return x === '' || x === null || x === undefined ? '' : Number(x); };
  var ens = function (a, b, tol) {
    a = tal(a); b = tal(b);
    if (a === '' || b === '' || isNaN(a) || isNaN(b)) return String(a) === String(b) || (a === '' && (b === 0)) || (b === '' && a === 0);
    return Math.abs(a - b) <= (tol || 0.01);
  };
  var tjek = function (omraade, hvad, antal, fejl) {
    linjer.push([omraade, hvad, antal, antal - fejl.length, fejl.length, fejl.length ? '✗' : '✓']);
    fejl.slice(0, 40).forEach(function (f) { detaljer.push([omraade, hvad].concat(f)); });
  };

  // Indkøb (samme rækkefølge som Excel)
  var ind = ss.getSheetByName(FANE.INDKOEB);
  var n = F.indkoeb.length;
  var iv = ind.getRange(START, 1, n, K.LAGERSTATUS).getValues();
  var fSku = [], fPris = [], fStatus = [];
  F.indkoeb.forEach(function (f, i) {
    var r = iv[i];
    if (String(r[K.SKU - 1]) !== f[0]) fSku.push([f[0], String(r[K.SKU - 1]), 'række ' + (START + i)]);
    if (!ens(r[K.KOEBSPRIS - 1], f[1])) fPris.push([f[0], r[K.KOEBSPRIS - 1], f[1]]);
    if (String(r[K.LAGERSTATUS - 1]) !== String(f[2])) fStatus.push([f[0], r[K.LAGERSTATUS - 1], f[2]]);
  });
  tjek('Indkøb', 'SKU', n, fSku);
  tjek('Indkøb', 'Købspris', n, fPris);
  tjek('Indkøb', 'Lagerstatus', n, fStatus);

  // Indkøbslog
  var log = ss.getSheetByName(FANE.LOG);
  var lv = log.getRange(START, 1, F.indkoebslog.length, 8).getValues();
  var fLog = [];
  F.indkoebslog.forEach(function (f, i) {
    var r = lv[i];
    [[4, 1, 'Sæt i alt'], [5, 2, 'Solgt'], [6, 3, 'Klar']].forEach(function (k) { if (!ens(r[k[0]], f[k[1]], 0)) fLog.push([f[0] + ' ' + k[2], r[k[0]], f[k[1]]]); });
  });
  tjek('Indkøbslog', 'Antal pr. batch', F.indkoebslog.length * 3, fLog);

  // Salg
  ['2025', '2026'].forEach(function (aar) {
    var sh = ss.getSheetByName(FANE['SALG' + aar.slice(2)]);
    var fr = F['salg' + aar];
    if (!fr.length) return;
    var sv = sh.getRange(SALG_START, 1, fr.length, 14).getValues();
    var navne = ['Indkøbspris', 'Ordre Sum + Fragt', 'Fortjeneste sæt', 'Fortjeneste ordre', 'Skattepligtigt'];
    var kol = [5, 11, 12, 13, 14];
    navne.forEach(function (nv, j) {
      var fejl = [];
      fr.forEach(function (f, i) {
        var a = sv[i][kol[j] - 1], b = f[j + 1];
        var ok = j === 4 ? String(a) === String(b) : ens(a, b);
        if (!ok) fejl.push([String(sv[i][1]) + ' (række ' + (SALG_START + i) + ')', a, b]);
      });
      tjek('Salg ' + aar, nv, fr.length, fejl);
    });
  });

  // Udgifter
  ['2025', '2026'].forEach(function (aar) {
    var sh = ss.getSheetByName(FANE['UDG' + aar.slice(2)]);
    var fr = F['udgifter' + aar];
    if (!sh || !fr.length) return;
    var uv = sh.getRange(START, 1, fr.length, 11).getValues();
    var fejl = [];
    fr.forEach(function (f, i) {
      if (!ens(uv[i][7], f[1])) fejl.push([uv[i][0] + ' Beløb DKK', uv[i][7], f[1]]);
      if (!ens(uv[i][10], f[2])) fejl.push([uv[i][0] + ' Fradrag DKK', uv[i][10], f[2]]);
    });
    tjek('Udgifter ' + aar, 'Beløb og fradrag', fr.length * 2, fejl);
  });

  // Skat
  ['2025', '2026'].forEach(function (aar) {
    var sh = ss.getSheetByName(FANE['SKAT' + aar.slice(2)]);
    if (!sh) return;
    var fs = F['skat' + aar], fejl = [];
    Object.keys(fs).forEach(function (r) {
      var a = sh.getRange(Number(r), 2).getValue();
      if (!ens(a, fs[r])) fejl.push([sh.getRange(Number(r), 1).getValue() + ' (B' + r + ')', a, fs[r]]);
    });
    tjek('Skat ' + aar, 'Alle poster inkl. nettoavance', Object.keys(fs).length, fejl);
  });

  // DB Salgspriser
  var dbs = ss.getSheetByName(FANE.DBS);
  var dl = Math.max(1, dbs.getLastRow() - 2);
  var dv = dbs.getRange(3, 1, dl, 6).getValues(), map = {};
  dv.forEach(function (r) { if (r[0] !== '') map[String(r[0])] = r; });
  var fejlD = [];
  F.dbSalgspriser.forEach(function (f) {
    var r = map[f[0]];
    if (!r) { fejlD.push([f[0], 'mangler', '']); return; }
    if (!ens(r[2], f[1]) || !ens(r[3], f[2], 0) || !ens(r[4], f[3]) || !ens(r[5], f[4])) fejlD.push([f[0], [r[2], r[3], r[4], r[5]].join(' / '), f.slice(1).join(' / ')]);
  });
  tjek('DB Salgspriser', 'Gns./antal/højeste/laveste', F.dbSalgspriser.length, fejlD);

  // eBay-afstemning
  var eb = ss.getSheetByName(FANE.EBAY);
  var ev = eb.getRange(START, 1, F.ebay.length, 11).getValues(), fejlE = [];
  F.ebay.forEach(function (f, i) { if (String(ev[i][10]) !== String(f[1])) fejlE.push([f[0], ev[i][10], f[1]]); });
  tjek('eBay-afstemning', 'Vurdering', F.ebay.length, fejlE);

  // Skriv fanen Kontrol
  var gl = ss.getSheetByName(FANE.KONTROL); if (gl) ss.deleteSheet(gl);
  var sh = nyFane_(ss, FANE.KONTROL, 'KONTROL MOD EXCEL — ' + Utilities.formatDate(new Date(), 'Europe/Copenhagen', 'dd-MM-yyyy HH:mm'),
    ['Område', 'Tjek', 'Antal', 'Stemmer', 'Afviger', ''], 2);
  sh.getRange(3, 1, linjer.length, 6).setValues(linjer);
  var r0 = 3 + linjer.length + 2;
  sh.getRange(r0, 1, 1, 5).setValues([['AFVIGELSER (højst 40 pr. tjek)', '', 'Hvad', 'Sheets', 'Excel']]).setFontWeight('bold');
  if (detaljer.length) sh.getRange(r0 + 1, 1, detaljer.length, 5).setValues(detaljer);
  else sh.getRange(r0 + 1, 1).setValue('Ingen afvigelser ✓');
  sh.setColumnWidth(1, 150); sh.setColumnWidth(2, 220); sh.setColumnWidth(3, 260); sh.setColumnWidths(4, 2, 150);
  var ok = 0, ialt = 0, afvig = 0;
  linjer.forEach(function (l) { ialt += l[2]; ok += l[3]; afvig += l[4]; });
  return { ok: ok, ialt: ialt, afvig: afvig };
}

// ======================================================================
//  SORTÉR GAMLE FOTOS  (CTS/Import-fotos → CTS/Lager/<købsdato>/<SKU>.NN.jpg)
// ======================================================================

function sorterFotos() {
  var ui = SpreadsheetApp.getUi(), ss = SpreadsheetApp.getActive();
  var res;
  ss.toast('Sorteringen kører (højst 4 minutter pr. runde) …', 'Sortér gamle fotos', 10);
  try { res = sorterFotos_(); } catch (e) { ui.alert('Sortér gamle fotos', e.message, ui.ButtonSet.OK); return; }
  ss.toast(res.flyttet + ' flyttet · ' + res.solgte + ' solgte i papirkurv · ' + res.ikke + ' ikke matchet' +
    (res.mere ? ' · fortsætter automatisk om 1 minut' : ' · færdig ✓'), 'Sortér gamle fotos', 30);
  return;
  ui.alert('Sortér gamle fotos',
    res.flyttet + ' fotos flyttet til købsmapperne, ' + res.solgte + ' fotos af solgte sæt lagt i papirkurven, ' +
    res.ikke + ' kunne ikke matches (se fanen Foto-import og mappen "_Ikke matchet").' +
    (res.mere ? '\n\nDer er flere fotos. Sorteringen fortsætter automatisk om lidt – du kan lukke regnearket.' : '\n\nAlle fotos er gennemgået ✓'),
    ui.ButtonSet.OK);
}

function sorterFotosFortsaet() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'sorterFotosFortsaet') ScriptApp.deleteTrigger(t); });
  sorterFotos_();
}

function sorterFotos_() {
  var start = Date.now();
  var ss = SpreadsheetApp.getActive();
  var cts = mappeForRegneark_(ss);
  var it = cts.getFoldersByName(FOTO_KILDE);
  if (!it.hasNext()) throw new Error('Mappen ' + FOTO_KILDE + ' findes ikke i ' + cts.getName() + '. Upload fotoene dertil først (se guiden).');
  var kilde = it.next();
  var ikkeMappe = underMappe_(kilde, '_Ikke matchet');
  var rod = rodMappe_();

  // SKU-opslag fra Indkøb
  var data = laesIndkoeb_();
  var eksakt = {}, norm = {}, raekkeFor = {};
  data.raekker.forEach(function (r) {
    var sku = String(r.v[K.SKU - 1]); if (!sku || /^#/.test(sku)) return;
    eksakt[sku.toUpperCase()] = sku;
    var nk = sku.toUpperCase().replace(/-/g, '');
    norm[nk] = norm[nk] === undefined ? sku : null; // null = tvetydig
    raekkeFor[sku] = r;
  });
  // Sætnummer uden variant/suffiks (7669-2 → 7669, 607-b → 607) → SKU'er
  var kerne = function (nr) { return String(nr).toUpperCase().replace(/-\d+$/, '').replace(/-?[A-Z]$/, ''); };
  var paaNr = {};
  data.raekker.forEach(function (r) {
    var sku = String(r.v[K.SKU - 1]), nr = String(r.v[K.SETNR - 1] || '');
    if (!nr || /^#/.test(sku)) return;
    (paaNr[kerne(nr)] = paaNr[kerne(nr)] || []).push(sku);
  });
  var findPaaNr = function (base) {
    var rest = base.indexOf('-') >= 0 ? base.slice(base.indexOf('-') + 1) : base;
    var l = paaNr[kerne(rest)];
    return l && l.length === 1 ? l[0] : null;
  };
  var find = function (base) {
    var b = base.toUpperCase();
    var kand = [b];
    if (/^00-/.test(b)) kand.push('250000-' + b.slice(3)); // gamle 00-sæt ligger i samlebatch 250000
    for (var i = 0; i < kand.length; i++) {
      if (eksakt[kand[i]]) return eksakt[kand[i]];
      var nk = kand[i].replace(/-/g, '');
      if (norm[nk]) return norm[nk];
    }
    return null;
  };

  var logFane = ss.getSheetByName(FANE.FOTOIMPORT) || nyFane_(ss, FANE.FOTOIMPORT, 'FOTO-IMPORT FRA ONEDRIVE', ['Tid', 'Original', 'Resultat', 'Ny placering'], 2);
  var logLinjer = [], mapper = {}, taelling = {}, fotoSku = {};
  var flyttet = 0, ikke = 0, solgte = 0, mere = false;

  var filer = [], iIkke = {};
  var saml = function (mappe, erIkke) {
    var f = mappe.getFiles(); while (f.hasNext()) { var x = f.next(); filer.push(x); if (erIkke) iIkke[x.getId()] = true; }
    var u = mappe.getFolders(); while (u.hasNext()) { var m = u.next(); saml(m, erIkke || m.getId() === ikkeMappe.getId()); }
  };
  saml(kilde, false);

  for (var i = 0; i < filer.length; i++) {
    if (Date.now() - start > 4 * 60 * 1000) { mere = true; break; }
    var fil = filer[i], navn = fil.getName();
    var m = /^(.+?)[-_ .](\d{1,3})\.(jpe?g|png|heic|heif|webp)$/i.exec(rensNavn_(navn));
    var sku = m ? find(m[1]) : null, note = '';
    if (m && !sku) { sku = findPaaNr(m[1]); if (sku) note = ' (matchet på sætnummer – filnavnet sagde ' + m[1] + ')'; }
    var tid = Utilities.formatDate(new Date(), 'Europe/Copenhagen', 'dd-MM HH:mm');
    if (!sku) {
      ikke++;
      if (!iIkke[fil.getId()]) {
        fil.moveTo(ikkeMappe);
        logLinjer.push([tid, navn, m ? 'Ingen entydig SKU i Indkøb for "' + m[1] + '"' : 'Navnet følger ikke mønstret <SKU>-NN', '_Ikke matchet']);
      }
      continue;
    }
    if (String(raekkeFor[sku].v[K.LAGERSTATUS - 1]) === 'Solgt') {
      fil.setTrashed(true); solgte++;
      logLinjer.push([tid, navn, 'Solgt – lagt i papirkurven' + note, sku]);
      continue;
    }
    var dato = String(raekkeFor[sku].v[K.DATO - 1]);
    var mappe = mapper[dato] || (mapper[dato] = batchMappe_(dato, true));
    var t = taelling[dato] || (taelling[dato] = fotoTaelling_(mappe));
    var ext = m[3].toLowerCase() === 'jpeg' ? 'jpg' : m[3].toLowerCase();
    var nr = Number(m[2]);
    var nyt = sku + '.' + pad2_(nr) + '.' + ext;
    if (t.navne[nyt.toUpperCase()]) { nr = (t.hoejeste[sku] || 0) + 1; nyt = sku + '.' + pad2_(nr) + '.' + ext; }
    fil.moveTo(mappe); fil.setName(nyt);
    t.navne[nyt.toUpperCase()] = true; t.antal[sku] = (t.antal[sku] || 0) + 1; t.hoejeste[sku] = Math.max(t.hoejeste[sku] || 0, nr);
    fotoSku[sku] = true; flyttet++;
    logLinjer.push([tid, navn, 'Flyttet' + note, dato + '/' + nyt]);
  }

  // Notér Foto-SKU og Fotos = sand for de matchede sæt
  Object.keys(fotoSku).forEach(function (sku) {
    var r = raekkeFor[sku];
    data.ark.getRange(r.raekke, K.FOTOSKU).setValue(sku);
    data.ark.getRange(r.raekke, K.FOTOS).setValue(true);
  });
  if (logLinjer.length) logFane.getRange(logFane.getLastRow() + 1, 1, logLinjer.length, 4).setValues(logLinjer);

  if (mere) ScriptApp.newTrigger('sorterFotosFortsaet').timeBased().after(60 * 1000).create();
  return { flyttet: flyttet, ikke: ikke, solgte: solgte, mere: mere };
}

function pad2_(n) { return n < 10 ? '0' + n : String(n); }

// ---------- Valgliste for fotos der ikke kunne matches ----------
var FANE_VALG = 'Ikke matchet';

// "251001 - 6044 - 01.jpeg" → "251001-6044-01.jpeg"
function rensNavn_(navn) { return String(navn).replace(/\s*-\s*/g, '-').replace(/\s+(?=\.)/g, '').trim(); }

function delNavn_(navn) {
  navn = rensNavn_(navn);
  var m = /^(.+?)[-_ .](\d{1,3})\.(jpe?g|png|heic|heif|webp)$/i.exec(navn);
  if (m) return { base: m[1], nr: Number(m[2]), ext: m[3].toLowerCase() === 'jpeg' ? 'jpg' : m[3].toLowerCase() };
  var x = /^(.+)\.(\w+)$/.exec(navn);
  return { base: x ? x[1] : navn, nr: 0, ext: x ? x[2].toLowerCase() : 'jpg' };
}

function ikkeMappe_() {
  var cts = mappeForRegneark_(SpreadsheetApp.getActive());
  var it = cts.getFoldersByName(FOTO_KILDE);
  if (!it.hasNext()) throw new Error('Mappen ' + FOTO_KILDE + ' findes ikke.');
  return underMappe_(it.next(), '_Ikke matchet');
}

function lavValgliste() {
  var ui = SpreadsheetApp.getUi(), ss = SpreadsheetApp.getActive();
  var mappe = ikkeMappe_(), it = mappe.getFiles(), grupper = {};
  while (it.hasNext()) {
    var f = it.next(), d = delNavn_(f.getName());
    var g = grupper[d.base] || (grupper[d.base] = { antal: 0, eks: [] });
    g.antal++; if (g.eks.length < 3) g.eks.push(f.getName());
  }
  var data = laesIndkoeb_(), paaNr = {};
  var kerne = function (nr) { return String(nr).toUpperCase().replace(/-\d+$/, '').replace(/-?[A-Z]$/, ''); };
  data.raekker.forEach(function (r) {
    var sku = String(r.v[K.SKU - 1]), nr = String(r.v[K.SETNR - 1] || '');
    if (!nr || /^#/.test(sku)) return;
    var sort = /Sort:\s*(\w+)/i.exec(String(r.v[K.NOTER - 1] || ''));
    (paaNr[kerne(nr)] = paaNr[kerne(nr)] || []).push({ sku: sku, status: String(r.v[K.LAGERSTATUS - 1] || 'ikke klar'), sort: sort ? sort[1].toUpperCase() : '' });
  });
  // Fotos pr. SKU i alle købsmapper (til forslag: eksemplar uden fotos foretrækkes)
  var fotosPr = {}, rodIt = rodMappe_().getFolders();
  while (rodIt.hasNext()) { var t = fotoTaelling_(rodIt.next()); Object.keys(t.antal).forEach(function (k) { fotosPr[k] = (fotosPr[k] || 0) + t.antal[k]; }); }
  // Kendte omlabeleringer fra noterne
  var kendte = { '250919-6023': '250831-6023', '250919-6039': '250831-6039' };
  var kendtGrund = { '250919-6023': 'din note siger, at 250919-6023 fik ny label 250831-6023', '250919-6039': 'formodet samme omlabelering som 6023 – TJEK' };
  var logDatoer = {};
  (function () { var lg = ark_(FANE.LOG), n = lg.getLastRow() - START + 1; if (n > 0) lg.getRange(START, 1, n, 1).getValues().forEach(function (r) { logDatoer[String(r[0])] = true; }); })();
  var foreslaa = function (base, kand) { var res = foreslaa0(base, kand); return res; };
  var foreslaa0 = function (base, kand) {
    if (kendte[base] && kand.some(function (k) { return k.sku === kendte[base]; })) return [kendte[base], 'Forslag: ' + kendtGrund[base]];
    // Gammel sorteringsdato (fx 250526, 250113B), som ikke er et køb → samlebatch 250000
    var pre0 = base.split('-')[0].toUpperCase(), gammel = '';
    if (/^25\d{4}[A-Z]?$/.test(pre0) && !logDatoer[pre0]) {
      var i250 = kand.filter(function (k) { return k.sku.indexOf('250000-') === 0; });
      if (i250.length) { kand = i250; gammel = ' (gammel sorteringsdato ' + pre0 + ' → samlebatch 250000)'; }
    }
    var effBase = gammel ? '250000-' + base.slice(base.indexOf('-') + 1) : base;
    // Foto uden bogstav, men sættet har fået -a/-b: fotoet er fra før dubletten → første eksemplar = -a
    var medA = kand.filter(function (k) { return k.sku.toUpperCase() === effBase.toUpperCase() + '-A'; });
    var praecis = kand.filter(function (k) { return k.sku.toUpperCase() === effBase.toUpperCase(); });
    if (praecis.length === 1) return [praecis[0].sku, 'Forslag: samme sæt' + gammel + (praecis[0].status === 'Solgt' ? ' (solgt → papirkurv)' : '')];
    if (medA.length === 1) return [medA[0].sku, 'Forslag: fotoet er fra før dubletten – første eksemplar blev til -a' + gammel + (medA[0].status === 'Solgt' ? ' (solgt → papirkurv)' : '')];
    var prefix = base.split('-')[0];
    // Filnavnet starter med en gammel sorteringskode (fx 00 eller 250113B), som står i sættets note
    var medSort = kand.filter(function (k) { return k.sort && k.sort === prefix.toUpperCase(); });
    if (medSort.length === 1) return [medSort[0].sku, 'Forslag: noten siger Sort: ' + medSort[0].sort + gammel + (medSort[0].status === 'Solgt' ? ' (solgt → papirkurv)' : '')];
    if (medSort.length > 1) {
      var sortUden = medSort.filter(function (k) { return !fotosPr[k.sku] && k.status !== 'Solgt'; });
      if (sortUden.length === 1) return [sortUden[0].sku, 'Forslag: Sort: ' + prefix + ' og eneste uden fotos'];
      if (medSort.every(function (k) { return k.status === 'Solgt'; })) return ['Slet', 'Forslag: alle med Sort: ' + prefix + ' er solgt'];
      kand = medSort;
    }
    var samme = kand.filter(function (k) { return k.sku.split('-')[0] === prefix; });
    var pulje = samme.length ? samme : kand;
    var hvor = (samme.length ? 'i batch ' + prefix : 'blandt alle') + gammel;
    if (pulje.length === 1) return [pulje[0].sku, 'Forslag: eneste ' + hvor + (pulje[0].status === 'Solgt' ? ' (solgt → papirkurv)' : '')];
    var udenFoto = pulje.filter(function (k) { return !fotosPr[k.sku] && k.status !== 'Solgt'; });
    if (udenFoto.length === 1) return [udenFoto[0].sku, 'Forslag: eneste ' + hvor + ' uden fotos og ikke solgt'];
    if (pulje.length && pulje.every(function (k) { return k.status === 'Solgt'; })) return ['Slet', 'Forslag: alle mulige sæt ' + hvor + ' er solgt'];
    return ['', 'Vælg selv (' + pulje.length + ' muligheder ' + hvor + ')'];
  };
  var baser = Object.keys(grupper).sort();
  var gl = ss.getSheetByName(FANE_VALG); if (gl) ss.deleteSheet(gl);
  var sh = nyFane_(ss, FANE_VALG, 'FOTOS DER IKKE KUNNE MATCHES – vælg SKU i kolonne D og kør CTS → Flyt valgte fotos',
    ['Filnavn starter med', 'Antal fotos', 'Mulige SKU\'er i Indkøb (status)', 'Dit valg', 'Resultat', 'Eksempler'], 2);
  if (!baser.length) { ui.alert('Der ligger ingen fotos i _Ikke matchet ✓'); return; }
  var rows = [], valg = [];
  baser.forEach(function (b) {
    var rest = b.indexOf('-') >= 0 ? b.slice(b.indexOf('-') + 1) : b;
    var kand = (paaNr[kerne(rest)] || []).filter(function (k) { return k.sku !== b; });
    var forslag = kand.length ? foreslaa(b, kand) : ['', 'Intet sæt med det nummer – vælg Slet eller skriv SKU'];
    rows.push([b, grupper[b].antal, kand.map(function (k) { return k.sku + ' (' + k.status + (fotosPr[k.sku] ? ', ' + fotosPr[k.sku] + ' fotos' : ', ingen fotos') + ')'; }).join(', ') || '– intet sæt med det nummer –', forslag[0], forslag[1], grupper[b].eks.join(', ')]);
    valg.push(kand.map(function (k) { return k.sku; }).concat(['Slet', 'Spring over']));
  });
  sh.getRange(3, 1, rows.length, 6).setValues(rows);
  valg.forEach(function (v, i) {
    sh.getRange(3 + i, 4).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(v.slice(0, 500), true).setAllowInvalid(true).build());
  });
  sh.setColumnWidth(1, 170); sh.setColumnWidth(3, 420); sh.setColumnWidth(4, 170); sh.setColumnWidth(5, 220); sh.setColumnWidth(6, 360);
  sh.getRange('D3:D').setBackground('#fff8dc');
  ss.setActiveSheet(sh);
  var medForslag = rows.filter(function (r) { return r[3]; }).length;
  ui.alert('Valgliste', baser.length + ' sæt (' + rows.reduce(function (a, r) { return a + r[1]; }, 0) + ' fotos).\n' +
    medForslag + ' har fået et forslag i kolonne D, ' + (baser.length - medForslag) + ' skal du vælge selv.\n\n' +
    'Gennemse kolonne D og ret det, der er forkert: et SKU, "Slet" eller "Spring over".\n' +
    'Intet flyttes, før du kører CTS → Flyt valgte fotos.', ui.ButtonSet.OK);
}

function flytValgte() {
  var ui = SpreadsheetApp.getUi(), ss = SpreadsheetApp.getActive(), start = Date.now();
  var sh = ss.getSheetByName(FANE_VALG);
  if (!sh) { ui.alert('Kør først CTS → Lav valgliste for ikke-matchede fotos.'); return; }
  var n = sh.getLastRow() - 2; if (n < 1) return;
  var v = sh.getRange(3, 1, n, 5).getValues();
  var data = laesIndkoeb_(), raekkeFor = {};
  data.raekker.forEach(function (r) { raekkeFor[String(r.v[K.SKU - 1])] = r; });
  // Filer i _Ikke matchet grupperet efter navnets start
  var filer = {}, it = ikkeMappe_().getFiles();
  while (it.hasNext()) { var f = it.next(), d = delNavn_(f.getName()); (filer[d.base] = filer[d.base] || []).push({ fil: f, d: d }); }
  var mapper = {}, taelling = {}, flyttet = 0, slettet = 0, fejl = 0, mere = false, log = [];
  var tid = Utilities.formatDate(new Date(), 'Europe/Copenhagen', 'dd-MM HH:mm');
  for (var i = 0; i < v.length; i++) {
    if (Date.now() - start > 4 * 60 * 1000) { mere = true; break; }
    var base = String(v[i][0]), valg = String(v[i][3]).trim(), res = String(v[i][4]);
    if (!valg || valg === 'Spring over' || /^Færdig/.test(res)) continue;
    var liste = filer[base] || [];
    if (valg === 'Slet') {
      liste.forEach(function (x) { x.fil.setTrashed(true); log.push([tid, x.fil.getName(), 'Valgt: slet – lagt i papirkurven', '']); });
      slettet += liste.length;
      sh.getRange(3 + i, 5).setValue('Færdig: ' + liste.length + ' lagt i papirkurven');
      continue;
    }
    var r = raekkeFor[valg];
    if (!r) { sh.getRange(3 + i, 5).setValue('FEJL: SKU ' + valg + ' findes ikke i Indkøb'); fejl++; continue; }
    if (String(r.v[K.LAGERSTATUS - 1]) === 'Solgt') {
      liste.forEach(function (x) { x.fil.setTrashed(true); log.push([tid, x.fil.getName(), 'Valgt ' + valg + ' (solgt) – lagt i papirkurven', '']); });
      slettet += liste.length;
      sh.getRange(3 + i, 5).setValue('Færdig: ' + valg + ' er solgt – ' + liste.length + ' lagt i papirkurven');
      continue;
    }
    var dato = String(r.v[K.DATO - 1]);
    var mappe = mapper[dato] || (mapper[dato] = batchMappe_(dato, true));
    var t = taelling[dato] || (taelling[dato] = fotoTaelling_(mappe));
    liste.sort(function (a, b) { return a.d.nr - b.d.nr; }).forEach(function (x) {
      var nr = x.d.nr || ((t.hoejeste[valg] || 0) + 1);
      var nyt = valg + '.' + pad2_(nr) + '.' + x.d.ext;
      if (t.navne[nyt.toUpperCase()]) { nr = (t.hoejeste[valg] || 0) + 1; nyt = valg + '.' + pad2_(nr) + '.' + x.d.ext; }
      x.fil.moveTo(mappe); x.fil.setName(nyt);
      t.navne[nyt.toUpperCase()] = true; t.hoejeste[valg] = Math.max(t.hoejeste[valg] || 0, nr);
      log.push([tid, x.fil.getName(), 'Valgt ' + valg + ' – flyttet', dato + '/' + nyt]);
    });
    flyttet += liste.length;
    data.ark.getRange(r.raekke, K.FOTOSKU).setValue(valg);
    data.ark.getRange(r.raekke, K.FOTOS).setValue(true);
    sh.getRange(3 + i, 5).setValue('Færdig: ' + liste.length + ' flyttet til ' + dato);
  }
  if (log.length) {
    var lf = ss.getSheetByName(FANE.FOTOIMPORT) || nyFane_(ss, FANE.FOTOIMPORT, 'FOTO-IMPORT FRA ONEDRIVE', ['Tid', 'Original', 'Resultat', 'Ny placering'], 2);
    lf.getRange(lf.getLastRow() + 1, 1, log.length, 4).setValues(log);
  }
  ui.alert('Flyt valgte fotos', flyttet + ' flyttet, ' + slettet + ' lagt i papirkurven' + (fejl ? ', ' + fejl + ' rækker med fejl (se kolonne E)' : '') +
    (mere ? '.\n\nIkke alle nåede med – kør CTS → Flyt valgte fotos igen.' : '.'), ui.ButtonSet.OK);
}

// Lægger fotos af solgte sæt i papirkurven (kan fortrydes i 30 dage)
function fjernSolgteFotos() {
  var ui = SpreadsheetApp.getUi();
  var svar = ui.alert('Fjern fotos af solgte sæt',
    'Alle fotos i CTS/Lager af sæt med Lagerstatus = Solgt lægges i papirkurven i Drive (kan fortrydes i 30 dage). Fortsæt?', ui.ButtonSet.YES_NO);
  if (svar !== ui.Button.YES) return;
  var data = laesIndkoeb_(), solgt = {};
  data.raekker.forEach(function (r) { if (String(r.v[K.LAGERSTATUS - 1]) === 'Solgt') solgt[String(r.v[K.SKU - 1])] = true; });
  var rod = rodMappe_(), mapper = rod.getFolders(), antal = 0, linjer = [];
  var tid = Utilities.formatDate(new Date(), 'Europe/Copenhagen', 'dd-MM HH:mm');
  while (mapper.hasNext()) {
    var filer = mapper.next().getFiles();
    while (filer.hasNext()) {
      var f = filer.next(), m = /^(.+)\.(\d{2,})\.(jpe?g|png|heic|heif|webp)$/i.exec(f.getName());
      if (m && solgt[m[1]]) { linjer.push([tid, f.getName(), 'Solgt – lagt i papirkurven', m[1]]); f.setTrashed(true); antal++; }
    }
  }
  if (linjer.length) {
    var ss = SpreadsheetApp.getActive();
    var lf = ss.getSheetByName(FANE.FOTOIMPORT) || nyFane_(ss, FANE.FOTOIMPORT, 'FOTO-IMPORT FRA ONEDRIVE', ['Tid', 'Original', 'Resultat', 'Ny placering'], 2);
    lf.getRange(lf.getLastRow() + 1, 1, linjer.length, 4).setValues(linjer);
  }
  ui.alert('Fjern fotos af solgte sæt', antal + ' fotos af solgte sæt er lagt i papirkurven.', ui.ButtonSet.OK);
}

// ======================================================================
//  API (kaldes fra appen)
// ======================================================================

function doGet() { return ContentService.createTextOutput('CTS maskinrum kører (version ' + VERSION + ').'); }

function doPost(e) {
  var svar;
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var noegle = PropertiesService.getScriptProperties().getProperty('API_NOEGLE');
    if (!noegle || body.noegle !== noegle) throw fejl_('Forkert eller manglende nøgle.');
    var h = HANDLINGER[body.handling];
    if (!h) throw fejl_('Ukendt handling: ' + body.handling);
    svar = { ok: true, data: h(body.data || {}) };
  } catch (err) {
    svar = { ok: false, fejl: (err && err.message) || String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(svar)).setMimeType(ContentService.MimeType.JSON);
}

function fejl_(t) { return new Error(t); }

var HANDLINGER = {
  ping: function () {
    var p = PropertiesService.getScriptProperties();
    return { version: VERSION, ark: SpreadsheetApp.getActive().getName(), tilstand: p.getProperty('TILSTAND') || '' };
  },
  slaaOp: function (d) { return slaaOp_(String(d.setnr || '').trim()); },
  opretBatch: function (d) { return medLaas_(function () { return opretBatch_(d); }); },
  hentBatch: function (d) { return hentBatch_(String(d.dato)); },
  gemKlargoering: function (d) { return medLaas_(function () { return gemKlargoering_(d); }); },
  uploadFoto: function (d) { return medLaas_(function () { return uploadFoto_(d); }); },
  hentLager: function () { return hentLager_(); },
  hentAlt: function () { return hentAlt_(); },
  registrerSalg: function (d) { return medLaas_(function () { return registrerSalg_(d); }); },
  tilfoejSaet: function (d) { return medLaas_(function () { return tilfoejSaet_(d); }); },
  nytKoeb: function (d) { return medLaas_(function () { return nytKoeb_(d); }); },
  nytFoto: function (d) { return medLaas_(function () { return nytFoto_(d); }); },
  nytLager: function () { return nytLager_(); },
  retSaet: function (d) { return medLaas_(function () { return retSaet_(d); }); },
  fjernSaet: function (d) { return medLaas_(function () { return fjernSaet_(d); }); },
  saetListet: function (d) { return medLaas_(function () { return saetListet_(d); }); },
  lavListings: function (d) { return medLaas_(function () { return lavListings_(d); }); },
  tilfoejDb: function (d) { return medLaas_(function () { return tilfoejDb_(d); }); },
  // Retro Design (eget regneark "CTS Retro")
  retroMaerker: function () { return retroMaerker_(); },
  retroOpretKoeb: function (d) { return medLaas_(function () { return retroOpretKoeb_(d); }); },
  retroHentKoeb: function (d) { return retroHentKoeb_(d.dato); },
  retroGemTing: function (d) { return medLaas_(function () { return retroGemTing_(d); }); },
  retroUploadFoto: function (d) { return medLaas_(function () { return retroUploadFoto_(d); }); },
  // Lego-sortering (2.4.0): sorteringsark pr. køb ud fra de rene lister i CTS/Lego/Sorteringslister
  lgHent: function (d) { return lgHent_(String(d.dato || '')); },
  lgStart: function (d) { return medLaas_(function () { return lgStart_(d); }); },
  lgGem: function (d) { return medLaas_(function () { return lgGem_(d); }); },
  lgGemAlle: function (d) { return medLaas_(function () { return lgGemAlle_(d); }); },
  lgFaerdig: function (d) { return medLaas_(function () { return lgFaerdig_(d); }); },
  // Pak i poser (2.9.0)
  lgPoseOpsaet: function (d) { return medLaas_(function () { return lgPoseOpsaet_(d); }); },
  lgPose: function (d) { return medLaas_(function () { return lgPose_(d); }); },
  lgPoseFaerdig: function (d) { return medLaas_(function () { return lgPoseFaerdig_(d); }); },
  lgUploadFoto: function (d) { return medLaas_(function () { return lgUploadFoto_(d); }); },
  lgBilleder: function (d) { return lgBilleder_(d); },
  // Løse dele (2.12.0)
  ldHent: function () { return ldHent_(); },
  ldGem: function (d) { return medLaas_(function () { return ldGem_(d); }); },
  ldBrug: function (d) { return medLaas_(function () { return ldBrug_(d); }); },
  // Fotos i appen (2.7.0): vis, slet, rediger, rækkefølge – Nyt LEGO, brugt LEGO, Retro
  fotoListe: function (d) { return fotoListe_(d); },
  fotoHent: function (d) { return fotoHent_(d); },
  fotoSlet: function (d) { return medLaas_(function () { return fotoSlet_(d); }); },
  fotoErstat: function (d) { return medLaas_(function () { return fotoErstat_(d); }); },
  fotoRaekkefoelge: function (d) { return medLaas_(function () { return fotoRaekkefoelge_(d); }); }
};

// ======================================================================
//  RET KØB: tilføj, ret og fjern sæt. Et køb er åbent, indtil alle sæt er klargjort eller solgt.
//  Batch 250000 (eget/familiens LEGO) er altid åben, og værdi er ikke påkrævet.
// ======================================================================

var PRIVAT_BATCH = '250000';

function batchRaekker_(data, dato) {
  return data.raekker.filter(function (r) { return String(r.v[K.DATO - 1]) === String(dato); });
}
function batchStatus_(rk, dato) {
  var mangler = rk.filter(function (r) { return r.v[K.KLAR - 1] !== true && String(r.v[K.LAGERSTATUS - 1]) !== 'Solgt'; }).length;
  return { aaben: String(dato) === PRIVAT_BATCH || mangler > 0 || rk.length === 0, mangler: mangler, ialt: rk.length, privat: String(dato) === PRIVAT_BATCH };
}
function tjekSaetData_(s, dato, i) {
  if (!String(s.setnr || '').trim()) throw fejl_('Sæt ' + (i + 1) + ' mangler sætnummer.');
  if (String(dato) === PRIVAT_BATCH) return;
  if (!(Number(s.vaerdi) > 0)) throw fejl_('Sæt ' + s.setnr + ' mangler værdi.');
  if (KILDER.indexOf(s.kilde) < 0) throw fejl_('Sæt ' + s.setnr + ' har ukendt kilde.');
}

function tilfoejSaet_(d) {
  var dato = String(d.dato || ''), saet = d.saet || [];
  if (!saet.length) throw fejl_('Ingen sæt at tilføje.');
  var log = ark_(FANE.LOG), findes = false;
  if (log.getLastRow() >= START) log.getRange(START, 1, log.getLastRow() - START + 1, 1).getValues().forEach(function (r) { if (String(r[0]) === dato) findes = true; });
  if (!findes) throw fejl_('Købet ' + dato + ' findes ikke i Indkøbslog.');
  saet.forEach(function (s, i) { tjekSaetData_(s, dato, i); });
  var data = laesIndkoeb_(), rk = batchRaekker_(data, dato), st = batchStatus_(rk, dato);
  if (!st.aaben && d.genaabn !== true) throw fejl_('LUKKET: Købet ' + dato + ' er lukket, fordi alle sæt er klargjort eller solgt.');
  var ind = data.ark, n = saet.length;
  // Nye sæt sættes ind EFTER købets sidste række, så det første eksemplar af et sæt forbliver -a
  var efter = rk.length ? Math.max.apply(null, rk.map(function (r) { return r.raekke; })) : START - 1;
  if (efter < START) ind.insertRowsBefore(START, n); else ind.insertRowsAfter(efter, n);
  var fra = efter < START ? START : efter + 1;
  ind.getRange(fra, 1, n, INDKOEB_KOLONNER).setBackground(null).setFontColor(null).setFontWeight('normal').setHorizontalAlignment(null).setWrap(false);
  var bc = [], e = [], gm = [], ov = [];
  saet.forEach(function (s) {
    var nr = String(s.setnr).trim();
    bc.push([Number(dato), /^\d+$/.test(nr) ? Number(nr) : tekst_(nr)]);
    e.push([Number(s.vaerdi) > 0 ? Number(s.vaerdi) : '']);
    gm.push(['', s.ovp ? 'Ja' : 'Nej', false, false, false, '', '']);
    ov.push(['', '', '', KILDER.indexOf(s.kilde) >= 0 ? s.kilde : '', false, false, '', '']);
  });
  ind.getRange(fra, K.DATO, n, 2).setValues(bc);
  ind.getRange(fra, K.VAERDI, n, 1).setValues(e);
  ind.getRange(fra, K.SALGFOR, n, 7).setValues(gm);
  ind.getRange(fra, K.SALGSDATO, n, 8).setValues(ov);
  ind.getRange(fra, K.LISTET, n, 1).setValue(false);
  saetValidering_(ind, fra, n);
  ind.getRange(fra, K.DATO, n, 2).setNumberFormat('0');
  ind.getRange(fra, K.VAERDI, n, 1).setNumberFormat('[$€]#,##0.00');
  SpreadsheetApp.flush();
  sorterKoeb_(dato);
  synkFotonavne_(dato);
  return hentBatch_(dato);
}

// ---------- Nyt LEGO: nye, forseglede sæt – ét lagernummer pr. sætnummer (2.6.0) ----------
// "Nyt LEGO køb": én række pr. ordrelinje (A Linje K001 … U Noter). "Nyt LEGO lager": én række pr. lagernummer N-<sætnr>.
// Salg: lagernummeret sælges; maskinrummet vælger den ældste købslinje med sæt tilbage (først købt, først solgt)
// og skriver SKU'en "N-<sætnr>.K012" i Salg, så indkøbsprisen kan slås op i købs-fanen.
var NK_FANE = 'Nyt LEGO køb', NL_FANE = 'Nyt LEGO lager', NYT_MAPPE = 'Nyt LEGO';
var NK = { ID: 1, DATO: 2, BUTIK: 3, ORDRE: 4, FAKTURA: 5, LAGERNR: 6, SETNR: 7, NAVN: 8, ANTAL: 9, STYK: 10, LINJE: 11, FRAGT: 12,
  CB: 13, IALT: 14, PRSTK: 15, POINT: 16, PVAERDI: 17, EFTERPOINT: 18, GAVE: 19, BILAG: 20, NOTER: 21,
  PBRUGT: 22, PBETALT: 23 };   // 2.6.2: V Point brugt, W Betalt med point (DKK) – købspris N = K + L − M + W
var NL = { LAGERNR: 1, SETNR: 2, NAVN: 3, TEMA: 4, UNDERTEMA: 5, AAR: 6, KOEBT: 7, SOLGT: 8, PAALAGER: 9, LAV: 10, HOEJ: 11,
  VEJLDKK: 12, VEJLEUR: 13, FOTOS: 18, NOTER: 19 };
function erNytSku_(sku) { return /^N-/i.test(String(sku || '')); }

function nytKoebRaekker_() {
  var sh = ark_(NK_FANE), n = sh.getLastRow() - START + 1;
  if (n < 1) return [];
  return sh.getRange(START, 1, n, NK.NOTER).getValues().map(function (v, i) {
    return { raekke: START + i, id: String(v[NK.ID - 1]), lagernr: String(v[NK.LAGERNR - 1]), antal: Number(v[NK.ANTAL - 1]) || 0, prStk: Number(v[NK.PRSTK - 1]) || 0 };
  }).filter(function (r) { return /^K\d+$/.test(r.id); });
}
// Solgte stk. pr. købslinje (SKU "N-21348.K015" i Salg 2025/2026)
function nytSolgtPrLinje_() {
  var res = {};
  ['SALG25', 'SALG26'].forEach(function (k) {
    var sh = SpreadsheetApp.getActive().getSheetByName(FANE[k]);
    if (!sh || sh.getLastRow() < SALG_START) return;
    sh.getRange(SALG_START, 2, sh.getLastRow() - SALG_START + 1, 1).getValues().forEach(function (r) {
      var m = /^N-.+\.(K\d+)$/i.exec(String(r[0])); if (m) res[m[1].toUpperCase()] = (res[m[1].toUpperCase()] || 0) + 1;
    });
  });
  return res;
}
// Ledige stk. pr. lagernummer i købsrækkefølge: { 'N-21348': ['K015', 'K070', 'K073'] }
function nytFifo_() {
  var solgt = nytSolgtPrLinje_(), res = {};
  nytKoebRaekker_().forEach(function (r) {
    var fri = r.antal - (solgt[r.id] || 0), l = res[r.lagernr] = res[r.lagernr] || [];
    for (var i = 0; i < fri; i++) l.push({ id: r.id, prStk: r.prStk });
  });
  return res;
}
function nytLager_() {
  var sh = ark_(NL_FANE), n = sh.getLastRow() - START + 1;
  if (n < 1) return [];
  var fifo = nytFifo_();
  return sh.getRange(START, 1, n, NL.NOTER).getValues().filter(function (v) { return /^N-/.test(String(v[0])); }).map(function (v) {
    var f = fifo[String(v[0])] || [];
    return { lagernr: String(v[0]), setnr: String(v[NL.SETNR - 1]), navn: String(v[NL.NAVN - 1]), tema: String(v[NL.TEMA - 1]),
      koebt: Number(v[NL.KOEBT - 1]) || 0, paaLager: f.length, fotos: Number(v[NL.FOTOS - 1]) || 0,
      naesteKoebspris: f.length ? Math.round(f[0].prStk * 100) / 100 : null, vejlEur: v[NL.VEJLEUR - 1] === '' ? null : Number(v[NL.VEJLEUR - 1]) };
  });
}

function nytKoeb_(d) {
  var dato = String(d.dato || '');
  if (!/^\d{6}$/.test(dato)) throw fejl_('Købsdato skal være ÅÅMMDD.');
  var butik = String(d.butik || '').trim(), ordre = String(d.ordrenr || '').trim(), faktura = String(d.fakturanr || '').trim();
  if (!butik && dato !== PRIVAT_BATCH) throw fejl_('Skriv hvilken butik.');   // 2.6.6: egen samling (250000) uden butik
  var pct = Number(d.cashbackPct); if (!(pct >= 0 && pct < 100)) pct = 0;
  var faktor = [1, 2, 4].indexOf(Number(d.pointFaktor)) >= 0 ? Number(d.pointFaktor) : 0;
  var linjer = (d.linjer || []).filter(function (l) { return String(l.setnr || '').trim(); });
  if (!linjer.length) throw fejl_('Tilføj mindst ét sæt.');
  var id = String(d.id || ''), props = PropertiesService.getScriptProperties();
  if (id && props.getProperty('NYT_' + id)) return { lager: nytLager_(), gentaget: true };   // allerede gemt (sendt igen)
  var db = {};
  linjer = linjer.map(function (l, i) {
    var nr = String(l.setnr).trim().replace(/-1$/, ''), antal = Math.round(Number(l.antal));
    if (!(antal >= 1)) throw fejl_('Sæt ' + nr + ': antal skal være mindst 1.');
    var gave = l.gave === true, styk = gave ? 0 : Number(l.styk);
    if (!gave && (l.styk === '' || l.styk == null || !(styk >= 0))) throw fejl_('Sæt ' + nr + ' mangler stykpris (eller markér det som gave).');   // 2.6.4: 0 kr tilladt
    var o = db[nr] = db[nr] || slaaOp_(nr);
    if (!o.fundet) throw fejl_('Sæt ' + nr + ' findes ikke i DB – tilføj det først.');
    var belob = Math.round(styk * antal * 100) / 100;
    var egen = String(l.note || '').trim().replace(/\s+/g, ' ').slice(0, 300);   // 2.6.3: egen note pr. sæt
    if (egen && !/[.!?]$/.test(egen)) egen += '.';
    return { nr: nr, antal: antal, styk: styk, belob: belob, gave: gave, cb: Math.round(belob * pct) / 100, egen: egen };
  });
  var kSh = ark_(NK_FANE), eks = nytKoebRaekker_();
  var naeste = eks.reduce(function (m, r) { return Math.max(m, Number(r.id.slice(1))); }, 0) + 1;
  var r0 = Math.max(kSh.getLastRow() + 1, START), n = linjer.length;
  if (kSh.getMaxRows() < r0 + n) kSh.insertRowsAfter(kSh.getMaxRows(), r0 + n - kSh.getMaxRows());
  var note = (faktor ? faktor + 'x point. ' : '') + 'Tilføjet fra appen ' + Utilities.formatDate(new Date(), 'Europe/Copenhagen', 'dd-MM-yyyy') + '.';
  var rows = linjer.map(function (l, j) {
    var r = r0 + j, pts = faktor && !l.gave ? Math.round(l.belob) * faktor : '';
    return ['K' + ('00' + (naeste + j)).slice(-3), Number(dato), butik, /^\d+$/.test(ordre) ? "'" + ordre : ordre, /^0/.test(faktura) ? "'" + faktura : faktura,
      'N-' + l.nr, /^\d+$/.test(l.nr) ? Number(l.nr) : l.nr, db[l.nr].navn, l.antal, l.styk, l.belob, '', l.cb || '',
      '=K' + r + '+L' + r + '-M' + r + '+N(W' + r + ')', '=N' + r + '/I' + r, pts, pts === '' ? '' : '=P' + r + '*5/100', pts === '' ? '' : '=(N' + r + '-Q' + r + ')/I' + r,
      l.gave ? 'Ja' : 'Nej', '', (/^[=+\-@]/.test(l.egen) ? "'" : '') + (l.egen ? l.egen + ' ' : '') + (l.gave ? 'Gave til ' + (ordre || butik) + '. ' : '') + note,
      '', '=IF(V' + r + '="","",V' + r + '*5/100)'];
  });
  // 2.6.5: formlerne har komma → skrives mens arket står på engelsk (ellers #ERROR! i W på et dansk ark)
  medEngelsk_(SpreadsheetApp.getActive(), function () { kSh.getRange(r0, 1, n, NK.PBETALT).setValues(rows); });
  kSh.getRange(r0, NK.DATO, n, 1).setNumberFormat('0');
  kSh.getRange(r0, NK.SETNR, n, 1).setNumberFormat('0');
  kSh.getRange(r0, NK.STYK, n, 6).setNumberFormat('#,##0.00');
  // Nye lagernumre: formlerne kopieres fra første lagerrække
  var lSh = ark_(NL_FANE), har = {};
  if (lSh.getLastRow() >= START) lSh.getRange(START, 1, lSh.getLastRow() - START + 1, 1).getValues().forEach(function (v) { har[String(v[0])] = true; });
  var nyeNr = Object.keys(db).filter(function (nr) { return !har['N-' + nr]; });
  if (nyeNr.length) {
    var l0 = Math.max(lSh.getLastRow() + 1, START);
    if (lSh.getMaxRows() < l0 + nyeNr.length) lSh.insertRowsAfter(lSh.getMaxRows(), l0 + nyeNr.length - lSh.getMaxRows());
    lSh.getRange(l0, 1, nyeNr.length, 6).setValues(nyeNr.map(function (nr) {
      var o = db[nr]; return ['N-' + nr, /^\d+$/.test(nr) ? Number(nr) : nr, o.navn, o.tema, o.undertema, o.aar === '' ? '' : Number(o.aar) || o.aar];
    }));
    if (l0 > START) {
      lSh.getRange(START, NL.KOEBT, 1, 5).copyTo(lSh.getRange(l0, NL.KOEBT, nyeNr.length, 5));
      lSh.getRange(START, 14, 1, 2).copyTo(lSh.getRange(l0, 14, nyeNr.length, 2));
    }
    lSh.getRange(l0, NL.FOTOS, nyeNr.length, 2).setValues(nyeNr.map(function () { return [0, 'Tilføjet fra appen; tema fra DB']; }));
    SpreadsheetApp.flush();
    lSh.getRange(START, 1, lSh.getLastRow() - START + 1, NL.NOTER).sort([{ column: NL.TEMA, ascending: true }, { column: NL.SETNR, ascending: true }]);
  }
  SpreadsheetApp.flush();
  if (id) props.setProperty('NYT_' + id, dato);
  return { lager: nytLager_(), gentaget: false };
}

// Fotos af kassen: CTS/Lager/Nyt LEGO/<lagernr>/<lagernr>.NN.jpg
function nytFoto_(d) {
  var lagernr = String(d.sku || '');
  if (!d.billede) throw fejl_('Intet billede.');
  var lSh = ark_(NL_FANE), rk = 0;
  if (lSh.getLastRow() >= START) lSh.getRange(START, 1, lSh.getLastRow() - START + 1, 1).getValues().forEach(function (v, i) { if (String(v[0]) === lagernr) rk = START + i; });
  if (!rk) throw fejl_('Lagernummer ' + lagernr + ' findes ikke.');
  var mappe = underMappe_(underMappe_(rodMappe_(), NYT_MAPPE), lagernr);
  var t = fotoTaelling_(mappe), uploadId = String(d.uploadId || '');
  if (uploadId) for (var i = 0; i < t.filer.length; i++) if (t.filer[i].getDescription() === uploadId) return { navn: t.filer[i].getName(), antalFotos: t.antal[lagernr] || 0, gentaget: true };
  var navn = lagernr + '.' + pad2_((t.hoejeste[lagernr] || 0) + 1) + '.jpg';
  var ny = mappe.createFile(Utilities.newBlob(Utilities.base64Decode(String(d.billede)), 'image/jpeg', navn));
  if (uploadId) ny.setDescription(uploadId);
  var antal = (t.antal[lagernr] || 0) + 1;
  lSh.getRange(rk, NL.FOTOS).setValue(antal);
  return { navn: navn, antalFotos: antal, gentaget: false };
}
function retSaet_(d) {
  var f = findRaekke_(String(d.sku || ''));
  if (String(f.r.v[K.LAGERSTATUS - 1]) === 'Solgt') throw fejl_('Sættet er solgt og kan ikke rettes.');
  var dato = String(f.r.v[K.DATO - 1]), ark = f.ark, rk = f.r.raekke;
  tjekSaetData_({ setnr: d.setnr, vaerdi: d.vaerdi, kilde: d.kilde }, dato, 0);
  var nr = String(d.setnr).trim();
  ark.getRange(rk, K.SETNR).setValue(/^\d+$/.test(nr) ? Number(nr) : tekst_(nr));
  ark.getRange(rk, K.OVP).setValue(d.ovp ? 'Ja' : 'Nej');
  ark.getRange(rk, K.VAERDI).setValue(Number(d.vaerdi) > 0 ? Number(d.vaerdi) : '');
  ark.getRange(rk, K.KILDE).setValue(KILDER.indexOf(d.kilde) >= 0 ? d.kilde : '');
  SpreadsheetApp.flush();
  sorterKoeb_(dato);
  synkFotonavne_(dato);
  return hentBatch_(dato);
}

function fjernSaet_(d) {
  var f = findRaekke_(String(d.sku || ''));
  if (String(f.r.v[K.LAGERSTATUS - 1]) === 'Solgt') throw fejl_('Sættet er solgt og kan ikke fjernes.');
  var dato = String(f.r.v[K.DATO - 1]);
  f.ark.deleteRow(f.r.raekke);
  SpreadsheetApp.flush();
  synkFotonavne_(dato);
  return hentBatch_(dato);
}

// ---------- Nummerorden: sættene i et køb står efter sætnummer ----------
// Hele rækker flyttes (moveRows), så noter, flueben og formater følger med. Ens sæt beholder
// deres indbyrdes rækkefølge, så -a/-b og fotonavne ikke skifter.
function saetNoegle_(nr) {
  var t = String(nr == null ? '' : nr).trim(), m = t.match(/^(\d+)(.*)$/);
  return m ? [0, Number(m[1]), m[2]] : [t === '' ? 2 : 1, 0, t];
}
function sammenlignSaet_(a, b) {
  for (var i = 0; i < 2; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : 0;
}
// Returnerer antal flyttede rækker, eller -1 hvis købets rækker ikke ligger samlet
function sorterKoeb_(dato, data) {
  data = data || laesIndkoeb_();
  var rk = batchRaekker_(data, dato), n = rk.length;
  if (n < 2) return 0;
  var start = rk[0].raekke;
  for (var i = 1; i < n; i++) if (rk[i].raekke !== start + i) return -1;
  var orden = rk.map(function (r, j) { return { j: j, k: saetNoegle_(r.v[K.SETNR - 1]) }; });
  orden.sort(function (a, b) { return sammenlignSaet_(a.k, b.k) || a.j - b.j; });
  var nu = rk.map(function (r, j) { return j; }), flyttet = 0, sh = data.ark;
  for (var t = 0; t < n; t++) {
    var p = nu.indexOf(orden[t].j);
    if (p === t) continue;
    sh.moveRows(sh.getRange(start + p, 1), start + t);
    nu.splice(p, 1); nu.splice(t, 0, orden[t].j);
    flyttet++;
  }
  if (flyttet) SpreadsheetApp.flush();
  return flyttet;
}
function sorterAlleKoeb() {
  var ui = SpreadsheetApp.getUi(), t0 = Date.now();
  var data = laesIndkoeb_(), set = {}, datoer = [];
  data.raekker.forEach(function (r) { var d = String(r.v[K.DATO - 1]); if (!set[d]) { set[d] = 1; datoer.push(d); } });
  var sorteret = [], spredt = [], ialt = 0;
  for (var i = 0; i < datoer.length; i++) {
    if (Date.now() - t0 > 240000) { ui.alert('Sortér køb', 'Tiden løb ud efter ' + i + ' af ' + datoer.length + ' køb. Kør menupunktet igen for at fortsætte.', ui.ButtonSet.OK); return; }
    var f = sorterKoeb_(datoer[i], data);
    if (f < 0) spredt.push(datoer[i]);
    else if (f > 0) { sorteret.push(datoer[i]); ialt += f; }
  }
  ui.alert('Sortér køb', 'Færdig. ' + datoer.length + ' køb tjekket.\n\n' +
    (sorteret.length ? 'Sorteret: ' + sorteret.join(', ') + ' (' + ialt + ' rækker flyttet).' : 'Alle køb stod allerede i nummerorden.') +
    (spredt.length ? '\n\nIkke sorteret, fordi rækkerne ikke ligger samlet: ' + spredt.join(', ') : ''), ui.ButtonSet.OK);
}

function saetListet_(d) {
  var f = findRaekke_(String(d.sku || ''));
  f.ark.getRange(f.r.raekke, K.LISTET).setValue(d.listet === true);
  SpreadsheetApp.flush();
  return tilSaet_(findRaekke_(String(d.sku)).r);
}

// ======================================================================
//  LISTINGS: én Google Doc pr. køb med alle klare, usolgte og ikke-listede sæt
// ======================================================================

var STAND_DE = { 10: 'neuwertig', 9: 'sehr gut', 8: 'sehr guter gebrauchter Zustand', 7: 'guter, altersgerechter Zustand',
  6: 'gebrauchter Zustand mit leichten Spuren', 5: 'deutliche Gebrauchsspuren' };
var STAND_EN = { 10: 'like new', 9: 'very good', 8: 'very good used condition', 7: 'good condition for its age',
  6: 'used condition with light wear', 5: 'clear signs of use' };
// Flag som tegnkoder, så de ikke ødelægges ved kopiering af koden
var FLAG_DE = '\uD83C\uDDE9\uD83C\uDDEA', FLAG_EN = '\uD83C\uDDEC\uD83C\uDDE7';

// Kort standbetegnelse til standbeskrivelsen (uden tal)
function standNavn_(stand) {
  var n = Number(stand) || 0;
  if (!n) return null;
  if (n >= 10) return ['Neuwertig', 'Like new'];
  if (n >= 8) return ['Sehr gut (SG)', 'Very good (SG)'];
  if (n >= 6) return ['Gut (G)', 'Good (G)'];
  if (n >= 4) return ['Akzeptabel', 'Acceptable'];
  return ['Stark gebraucht', 'Heavily used'];
}

var TEKST = {
  introDE: 'Schauen Sie sich auch meine anderen LEGO-Angebote an und lassen Sie mich wissen, falls Sie etwas Bestimmtes suchen! – nach dem ersten Kauf ist der Versand für weitere Sets kostenlos.',
  introEN: "Check out my other LEGO listings and let me know if you're looking for something specific! – free shipping on additional sets after your first purchase.",
  fragtDE: 'Versand per Sparversand über CoolRunner, in Zusammenarbeit mit Homerunner und Bring. Die Pakete werden in Dänemark gesammelt und ein- bis zweimal pro Woche von DHL und anderen Partnerspeditionen abgeholt und in Europa verteilt – die Sendungsverfolgung aktualisiert sich erst, sobald der finale Zusteller das Paket registriert hat, was in der Regel etwa eine Woche dauert.',
  fragtEN: 'Standard economy shipping (Sparversand) via CoolRunner, working with Homerunner and Bring. Parcels are collected in Denmark and picked up once or twice a week by DHL and other partner carriers for distribution across Europe — tracking only updates once the final carrier registers the parcel, which usually takes about a week.'
};

// Fjerner sorteringskoder og [interne bemærkninger] fra noter
// Deler noten i æskens stand ("Æske: …") og resten
function delNote_(note) {
  var tekst = rensNote_(note), aeske = '';
  tekst = tekst.replace(/(?:Æske|Aeske|Kasse|Karton|Box)\s*:\s*([^.;]*)[.;]?/i, function (_, x) { aeske = x.trim(); return ''; });
  return { aeske: aeske, rest: tekst.replace(/^[\s.;,–-]+|[\s;,–-]+$/g, '').replace(/\s{2,}/g, ' ').trim() };
}

function rensNote_(note) {
  return String(note || '').replace(/Sort:\s*[\w-]+[.;,]?/gi, '').replace(/\[[^\]]*\]/g, '').replace(/^[\s.;,–-]+|[\s;,–-]+$/g, '').replace(/\s{2,}/g, ' ').trim();
}

// Ren tekstgenerator (ingen Google-kald) – i: {setnr, navn, tema, undertema, aar, ovp, komplet, vejledning, stand, noteDE, noteEN, aarNu}
function listingTekst_(i) {
  var nr = String(i.setnr).replace(/-\d+$/, '');
  var aar = String(i.aar || ''), under = String(i.undertema || '');
  if (!/^\d{4}$/.test(aar) && /^\d{4}$/.test(under)) { aar = under; under = ''; } // kendt DB-fejl: år i undertema-kolonnen
  var tema = String(i.tema || '');
  var vintage = /^\d{4}$/.test(aar) && (Number(i.aarNu) - Number(aar)) >= 20;
  var kerne = function (medTema) { return ['LEGO', medTema ? tema : '', nr, i.navn, aar ? '(' + aar + ')' : ''].filter(Boolean).join(' '); };
  var ekstra = [i.ovp ? 'OVP' : '', i.komplet ? 'komplett' : ''].filter(Boolean).join(' ');
  var titel = [kerne(true), vintage ? 'Vintage' : '', ekstra].filter(Boolean).join(' ');
  if (titel.length > 80) titel = [kerne(true), ekstra].filter(Boolean).join(' ');
  if (titel.length > 80) titel = [kerne(false), ekstra].filter(Boolean).join(' ');
  if (titel.length > 80) titel = titel.slice(0, 80).trim();
  var stand = Number(i.stand) || 0;
  var vDE = stand ? (STAND_DE[stand] || 'starke Gebrauchsspuren') : '', vEN = stand ? (STAND_EN[stand] || 'heavy signs of use') : '';
  // Kun det positive skrives: komplett, OVP og Anleitung står der kun, når det er sandt. Mangler kommer fra noterne.
  var ovpDE = i.ovp ? 'Original-Verpackung (OVP) vorhanden' + (i.aeskeDE ? ' (' + i.aeskeDE + ')' : '') : '';
  var ovpEN = i.ovp ? 'Original box (OVP) included' + (i.aeskeEN ? ' (' + i.aeskeEN + ')' : '') : '';
  var sn = standNavn_(stand);
  var zDE = [sn ? sn[0] + ', siehe Fotos und Beschreibung.' : 'Siehe Fotos und Beschreibung.', i.komplet ? 'Komplett.' : '', ovpDE ? ovpDE + '.' : '',
    i.vejledning ? 'Anleitung vorhanden.' : '', i.noteDE ? 'Hinweis: ' + i.noteDE : ''].filter(Boolean).join(' ');
  var zEN = [sn ? sn[1] + ', see photos and description.' : 'See photos and description.', i.komplet ? 'Complete.' : '', ovpEN ? ovpEN + '.' : '',
    i.vejledning ? 'Building instructions included.' : '', i.noteEN ? 'Note: ' + i.noteEN : ''].filter(Boolean).join(' ');
  var zustand = FLAG_DE + ' ' + zDE + '\n\n' + FLAG_EN + ' ' + zEN;
  var serieDE = tema ? '* Aus der ' + tema + '-Reihe' + (under ? ' (' + under + ')' : '') + (aar ? ', ' + aar : '') : (aar ? '* Erscheinungsjahr ' + aar : '');
  var serieEN = tema ? '* From the ' + tema + ' line' + (under ? ' (' + under + ')' : '') + (aar ? ', ' + aar : '') : (aar ? '* Released ' + aar : '');
  var navnLinje = ['LEGO', tema, nr, i.navn].filter(Boolean).join(' ');
  // null = linjen udelades; '' = bevidst tom linje
  var de = ['>>> English description below <<<', '', TEKST.introDE, '', navnLinje, '', serieDE || null, i.komplet ? '* Komplett' : null, ovpDE ? '* ' + ovpDE : null, i.vejledning ? '* Anleitung vorhanden' : null, stand ? '* Zustand: ' + stand + '/10 – ' + vDE : null, i.noteDE ? '* Hinweis: ' + i.noteDE : null, '* ' + TEKST.fragtDE];
  var en = [TEKST.introEN, '', navnLinje, '', serieEN || null, i.komplet ? '* Complete' : null, ovpEN ? '* ' + ovpEN : null, i.vejledning ? '* Building instructions included' : null, stand ? '* Condition: ' + stand + '/10 — ' + vEN : null, i.noteEN ? '* Note: ' + i.noteEN : null, '* ' + TEKST.fragtEN];
  var rens = function (l) { return l.filter(function (x) { return x !== null; }); };
  return { titel: titel, zustand: zustand, beskrivelse: rens(de).join('\n') + '\n\n---\n\n' + rens(en).join('\n'), navnLinje: navnLinje };
}

function dbOpslag_() {
  var db = ark_(FANE.DB);
  var start = Number(PropertiesService.getScriptProperties().getProperty('DB_START')) || findDbStart_(db) || 3;
  var n = db.getLastRow() - start + 1, map = {};
  if (n > 0) db.getRange(start, 1, n, 5).getDisplayValues().forEach(function (r) { if (r[0] !== '' && !map[r[0]]) map[r[0]] = r; });
  return function (nr) { nr = String(nr); return map[nr] || map[nr + '-1'] || map[nr.replace(/-\d+$/, '')] || null; };
}

function oversaet_(tekst, sprog, cache) {
  if (!tekst) return '';
  var k = sprog + '|' + tekst;
  if (cache[k] === undefined) { try { cache[k] = LanguageApp.translate(tekst, '', sprog); } catch (e) { cache[k] = tekst; } cache[k] = ordliste_(cache[k], sprog); }
  return cache[k];
}

// Faste LEGO-ord efter oversættelse (Google oversætter fx "klodser" til "blocks"/"Blöcke")
var ORDLISTE = {
  en: [[/\b(?:instruction )?manuals?\b/gi, 'building instructions'], [/\binstructions? booklets?\b/gi, 'building instructions'],
    [/\bblocks\b/gi, 'bricks'], [/\bblock\b/gi, 'brick'], [/\bcubes\b/gi, 'bricks'], [/\blabels\b/gi, 'stickers'],
    [/\bmini ?figures?\b/gi, function (m) { return /s$/i.test(m) ? 'minifigures' : 'minifigure'; }],
    [/\bOVP vorhanden\b/g, 'original box included'], [/\bOVP\b/g, 'original box (OVP)']],
  de: [[/\b(?:Handbuch|Handbücher|Bedienungsanleitung(?:en)?|Anleitungsheft)\b/g, 'Bauanleitung'],
    [/\bBlöcke\b/g, 'Steine'], [/\bBlock\b/g, 'Stein'], [/\bKlötze\b/g, 'Steine'], [/\bKlotz\b/g, 'Stein'],
    [/\bEtiketten\b/g, 'Aufkleber'], [/\bMinifiguren?\b/g, function (m) { return m; }], [/\bBox\b/g, 'Karton']]
};
function ordliste_(t, sprog) {
  var l = ORDLISTE[sprog]; if (!l) return t;
  return l.reduce(function (x, r) { return x.replace(r[0], r[1]); }, String(t));
}

function lavListings_(d) {
  var dato = String(d.dato || '');
  var data = laesIndkoeb_();
  var rk = batchRaekker_(data, dato).filter(function (r) {
    return r.v[K.KLAR - 1] === true && String(r.v[K.LAGERSTATUS - 1]) !== 'Solgt' && r.v[K.LISTET - 1] !== true;
  }).sort(function (a, b) { return String(a.v[K.SKU - 1]).localeCompare(String(b.v[K.SKU - 1])); });
  if (!rk.length) return { antal: 0, url: '', saet: [], besked: 'Ingen sæt i købet er klar til salg og endnu ikke listet.' };
  var slaa = dbOpslag_(), cache = {}, aarNu = Number(Utilities.formatDate(new Date(), 'Europe/Copenhagen', 'yyyy'));
  var ud = rk.map(function (r) {
    var v = r.v, dbr = slaa(v[K.SETNR - 1]) || ['', v[K.NAVN - 1], '', '', ''];
    var note = delNote_(v[K.NOTER - 1]);
    var t = listingTekst_({
      setnr: String(v[K.SETNR - 1]), navn: String(v[K.NAVN - 1] || dbr[1]), tema: dbr[2], undertema: dbr[3], aar: dbr[4],
      ovp: v[K.OVP - 1] === 'Ja', komplet: v[K.KOMPLET - 1] === true, vejledning: v[K.VEJLEDNING - 1] === true,
      stand: v[K.STAND - 1], noteDE: oversaet_(note.rest, 'de', cache), noteEN: oversaet_(note.rest, 'en', cache),
      aeskeDE: oversaet_(note.aeske, 'de', cache), aeskeEN: oversaet_(note.aeske, 'en', cache), aarNu: aarNu
    });
    return { sku: String(v[K.SKU - 1]), navn: String(v[K.NAVN - 1]), titel: t.titel, zustand: t.zustand, beskrivelse: t.beskrivelse };
  });
  // Google Doc i købsmappen (erstattes hver gang)
  var mappe = batchMappe_(dato, true), navn = dato + ' Listings', doc;
  var it = mappe.getFilesByName(navn);
  if (it.hasNext()) { doc = DocumentApp.openById(it.next().getId()); doc.getBody().clear(); }
  else { doc = DocumentApp.create(navn); DriveApp.getFileById(doc.getId()).moveTo(mappe); }
  var body = doc.getBody();
  body.appendParagraph(navn).setHeading(DocumentApp.ParagraphHeading.TITLE);
  body.appendParagraph(ud.length + ' sæt · lavet ' + Utilities.formatDate(new Date(), 'Europe/Copenhagen', 'dd-MM-yyyy HH:mm'));
  ud.forEach(function (x) {
    body.appendHorizontalRule();
    body.appendParagraph(x.sku + ' · ' + x.navn).setHeading(DocumentApp.ParagraphHeading.HEADING2);
    [['TITEL', x.titel], ['ZUSTANDSBESCHREIBUNG', x.zustand], ['BESCHREIBUNG', x.beskrivelse]].forEach(function (del) {
      body.appendParagraph(del[0]).setHeading(DocumentApp.ParagraphHeading.HEADING4);
      del[1].split('\n').forEach(function (linje) { body.appendParagraph(linje).setHeading(DocumentApp.ParagraphHeading.NORMAL); });
    });
  });
  var foerste = body.getChild(0); if (foerste.getType() === DocumentApp.ElementType.PARAGRAPH && foerste.asParagraph().getText() === '' && body.getNumChildren() > 1) foerste.removeFromParent();
  doc.saveAndClose();
  return { antal: ud.length, url: doc.getUrl(), saet: ud };
}

// Menupunkt: lav listings for et køb (bruges også til at godkende adgang til Google Docs første gang)
function lavListingsMenu() {
  var ui = SpreadsheetApp.getUi();
  var svar = ui.prompt('Lav listings', 'Købsdato (fx 261028):', ui.ButtonSet.OK_CANCEL);
  if (svar.getSelectedButton() !== ui.Button.OK) return;
  try {
    var r = lavListings_({ dato: svar.getResponseText().trim() });
    ui.alert('Lav listings', r.antal ? r.antal + ' sæt er skrevet i dokumentet:\n' + r.url : r.besked, ui.ButtonSet.OK);
  } catch (e) { ui.alert('Lav listings', e.message, ui.ButtonSet.OK); }
}

// ---------- Salg: én ordre (samme dato + køber) indsættes øverst i Salg <år> ----------
// Fragt, gebyr, refusion, eBay-ordrenr. og bilagsnr. skrives kun på ordrens første række (som i Excel).
function registrerSalg_(d) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d.dato || ''));
  if (!m) throw fejl_('Salgsdato mangler.');
  var aar = m[1], fane = FANE['SALG' + aar.slice(2)];
  var sh = fane ? SpreadsheetApp.getActive().getSheetByName(fane) : null;
  if (!sh) throw fejl_('Fanen "Salg ' + aar + '" findes ikke.');
  var koeber = String(d.koeber || '').trim();
  if (!koeber) throw fejl_('Køber mangler.');
  var varer = (d.varer || []).filter(function (v) { return String(v.sku || '').trim(); });
  if (!varer.length) throw fejl_('Ingen varer i ordren.');
  // Tjek SKU'er mod Indkøb
  var data = laesIndkoeb_(), status = {};
  data.raekker.forEach(function (r) { status[String(r.v[K.SKU - 1])] = String(r.v[K.LAGERSTATUS - 1] || ''); });
  var set = {}, nyeVarer = [];
  varer.forEach(function (v) {
    var sku = String(v.sku).trim();
    if (erNytSku_(sku)) {   // Nyt LEGO: lagernummer – købslinjen vælges nedenfor
      if (!(Number(v.pris) >= 0)) throw fejl_('Pris mangler for ' + sku + '.');
      nyeVarer.push(v); return;
    }
    if (status[sku] === undefined) throw fejl_('SKU ' + sku + ' findes ikke i Indkøb.');
    if (status[sku] === 'Solgt') throw fejl_('SKU ' + sku + ' er allerede solgt.');
    if (set[sku]) throw fejl_('SKU ' + sku + ' står to gange i ordren.');
    set[sku] = true;
    if (!(Number(v.pris) >= 0)) throw fejl_('Pris mangler for ' + sku + '.');
  });
  if (nyeVarer.length) {   // først købt, først solgt
    var fifo = nytFifo_();
    nyeVarer.forEach(function (v) {
      var nr = String(v.sku).trim().toUpperCase().replace(/\..*$/, ''), l = fifo[nr];
      if (!l || !l.length) throw fejl_('Ingen flere ' + nr + ' på lager.');
      v.sku = nr + '.' + l.shift().id;
    });
  }
  var tal = function (x) { var n = Number(x); return x === '' || x === null || x === undefined || isNaN(n) || n === 0 ? '' : n; };
  var n = varer.length;
  sh.insertRowsBefore(SALG_START, n);
  sh.getRange(SALG_START, 1, n, 16).setBackground(null).setFontColor(null).setFontWeight('normal').setHorizontalAlignment(null).setWrap(false);
  var dato = Utilities.parseDate(m[1] + '-' + m[2] + '-' + m[3], SpreadsheetApp.getActive().getSpreadsheetTimeZone(), 'yyyy-MM-dd');
  var raekker = varer.map(function (v, i) {
    var f = i === 0;
    return {
      ad: [dato, tekst_(String(v.sku).trim()), koeber, d.platform || 'eBay'],
      fj: [f ? tal(d.fragtUd) : '', f ? tal(d.gebyr) : '', Number(v.pris), f ? tal(d.fragtInd) : '', f ? tal(d.refund) : ''],
      op: [f ? String(d.ordrenr || '') : '', f ? String(d.bilag || '') : '']
    };
  });
  sh.getRange(SALG_START, 1, n, 4).setValues(raekker.map(function (r) { return r.ad; }));
  sh.getRange(SALG_START, 6, n, 5).setValues(raekker.map(function (r) { return r.fj; }));
  sh.getRange(SALG_START, 15, n, 2).setValues(raekker.map(function (r) { return r.op; }));
  sh.getRange(SALG_START, 1, n, 1).setNumberFormat('dd-mm-yyyy');
  sh.getRange(SALG_START, 6, n, 1).setNumberFormat('#,##0.00');
  sh.getRange(SALG_START, 7, n, 4).setNumberFormat('[$€]#,##0.00');
  SpreadsheetApp.flush();
  // Resultat: fortjeneste pr. sæt og ordre som arket regner det
  var v = sh.getRange(SALG_START, 1, n, 13).getValues();
  var res = v.map(function (r) { return { sku: String(r[1]), indkoebspris: Number(r[4]) || 0, fortjeneste: r[11] === '' ? null : Math.round(Number(r[11]) * 100) / 100 }; });
  var ordre = v[0][12] === '' ? null : Math.round(Number(v[0][12]) * 100) / 100;
  var lager = laesIndkoeb_().raekker.filter(function (r) { return set[String(r.v[K.SKU - 1])]; }).map(tilSaet_);
  return { aar: aar, raekker: res, fortjenesteOrdre: ordre, saet: lager, nyt: nyeVarer.length ? nytLager_() : null };
}

function medLaas_(fn) {
  var laas = LockService.getScriptLock();
  if (!laas.tryLock(30000)) throw fejl_('Arket er optaget. Prøv igen om lidt.');
  try { return fn(); } finally { laas.releaseLock(); }
}

// Alt hvad appen skal bruge for at kunne arbejde uden net
function hentAlt_() {
  var db = ark_(FANE.DB);
  var start = Number(PropertiesService.getScriptProperties().getProperty('DB_START')) || findDbStart_(db) || 3;
  var n = db.getLastRow() - start + 1;
  var dbRaekker = n > 0 ? db.getRange(start, 1, n, 5).getDisplayValues().filter(function (r) { return r[0] !== ''; }) : [];
  var dbs = ark_(FANE.DBS);
  var m = dbs.getLastRow() - 2;
  var salg = m > 0 ? dbs.getRange(3, 1, m, 6).getValues()
    .filter(function (r) { return r[0] !== '' && Number(r[3]) > 0; })
    .map(function (r) { return [String(r[0]), Number(r[2]), Number(r[3]), Number(r[4]), Number(r[5])]; }) : [];
  var log = ark_(FANE.LOG);
  var l = log.getLastRow() - START + 1;
  var logRaekker = l > 0 ? log.getRange(START, 1, l, 2).getValues()
    .filter(function (r) { return r[0] !== ''; })
    .map(function (r) { return [String(r[0]), Number(r[1])]; }) : [];
  var kurs = {};
  ['SALG25', 'SALG26'].forEach(function (k) { var sh = SpreadsheetApp.getActive().getSheetByName(FANE[k]); if (sh) kurs['20' + k.slice(4)] = Number(sh.getRange('R2').getValue()) || 7.46; });
  var nyt = []; try { nyt = nytLager_(); } catch (e) { /* fanerne findes ikke endnu */ }
  return { db: dbRaekker, salg: salg, lager: hentLager_(), log: logRaekker, kurs: kurs, nyt: nyt };
}

// ---------- Tilføj et sæt til DB fra appen ----------
// Sætnummer som på Rebrickable: "31100-1" gemmes som 31100; andre endelser ("7236-2") bevares.
function dbNummer_(nr) { return String(nr == null ? '' : nr).trim().replace(/-1$/, ''); }
function tilfoejDb_(d) {
  var nr = dbNummer_(d.setnr), navn = String(d.navn || '').trim(), tema = String(d.tema || '').trim();
  var undertema = String(d.undertema || '').trim(), aar = String(d.aar || '').trim();
  if (!nr) throw fejl_('Sætnummer mangler.');
  if (!navn) throw fejl_('Navn mangler.');
  if (!tema) throw fejl_('Tema mangler.');
  if (!/^(19[4-9]\d|20\d\d)$/.test(aar)) throw fejl_('År skal være et årstal, fx 1992.');
  var db = ark_(FANE.DB);
  var start = Number(PropertiesService.getScriptProperties().getProperty('DB_START')) || findDbStart_(db) || 3;
  var sidste = db.getLastRow(), n = sidste - start + 1;
  var v = n > 0 ? db.getRange(start, 1, n, 2).getDisplayValues() : [];
  for (var i = 0; i < v.length; i++) {
    if (v[i][0] === nr || v[i][0] === nr + '-1') {
      // Samme sæt sendt igen fra udbakken (genforsøg) → ok; ellers findes det allerede
      if (v[i][1] === navn) return { setnr: nr, navn: navn, tema: tema, undertema: undertema, aar: aar, gentaget: true };
      throw fejl_('Sæt ' + nr + ' findes allerede i DB som "' + v[i][1] + '".');
    }
  }
  var hoved = db.getRange(start - 1, 6);
  if (!hoved.getValue()) hoved.setValue('Tilføjet').setFontWeight('bold');
  var r = sidste + 1;
  if (r > db.getMaxRows()) db.insertRowsAfter(db.getMaxRows(), 1);
  var dato = Utilities.formatDate(new Date(), SpreadsheetApp.getActive().getSpreadsheetTimeZone(), 'dd-MM-yyyy');
  var txt = function (x) { return /^[=+\-@]/.test(x) ? "'" + x : x; }; // tekst må aldrig blive til en formel
  db.getRange(r, 1, 1, 6).setValues([[/^\d+$/.test(nr) ? Number(nr) : tekst_(nr), txt(navn), txt(tema), txt(undertema), Number(aar), 'Tilføjet i appen ' + dato]]);
  SpreadsheetApp.flush();
  return { setnr: nr, navn: navn, tema: tema, undertema: undertema, aar: aar, gentaget: false };
}

function slaaOp_(setnr) {
  if (!setnr) throw fejl_('Intet sætnummer.');
  var db = ark_(FANE.DB);
  var start = Number(PropertiesService.getScriptProperties().getProperty('DB_START')) || findDbStart_(db) || 3;
  var n = db.getLastRow() - start + 1;
  var res = { setnr: setnr, fundet: false, navn: 'Sæt findes ikke', tema: '', undertema: '', aar: '', salg: null };
  if (n > 0) {
    var v = db.getRange(start, 1, n, 5).getDisplayValues(), hit = null;
    for (var i = 0; i < v.length; i++) { if (v[i][0] === setnr) { hit = v[i]; break; } }
    if (!hit) for (var j = 0; j < v.length; j++) { if (v[j][0] === setnr + '-1') { hit = v[j]; break; } }
    if (hit) { res.fundet = true; res.navn = hit[1]; res.tema = hit[2]; res.undertema = hit[3]; res.aar = hit[4]; }
  }
  var dbs = ark_(FANE.DBS), m = dbs.getLastRow() - 2;
  if (m > 0) {
    var s = dbs.getRange(3, 1, m, 6).getValues();
    for (var k = 0; k < s.length; k++) {
      if (String(s[k][0]) === setnr && Number(s[k][3]) > 0) { res.salg = { gns: Number(s[k][2]), antal: Number(s[k][3]), hoejeste: Number(s[k][4]), laveste: Number(s[k][5]) }; break; }
    }
  }
  return res;
}

// ---------- Batch ----------
function opretBatch_(d) {
  var dato = String(d.dato || '');
  if (!/^\d{6}$/.test(dato)) throw fejl_('Købsdato skal være ÅÅMMDD.');
  var pris = Number(d.pris);
  if (!(pris > 0)) throw fejl_('Samlet pris skal være over 0.');
  var saet = d.saet || [];
  if (!saet.length) throw fejl_('Ingen sæt i batchen.');
  saet.forEach(function (s, i) {
    if (!String(s.setnr || '').trim()) throw fejl_('Sæt ' + (i + 1) + ' mangler sætnummer.');
    if (!(Number(s.vaerdi) > 0)) throw fejl_('Sæt ' + s.setnr + ' mangler værdi.');
    if (KILDER.indexOf(s.kilde) < 0) throw fejl_('Sæt ' + s.setnr + ' har ukendt kilde.');
  });
  var log = ark_(FANE.LOG), ind = ark_(FANE.INDKOEB), datoNr = Number(dato);
  if (log.getLastRow() >= START) {
    var eks = log.getRange(START, 1, log.getLastRow() - START + 1, 1).getValues();
    for (var i = 0; i < eks.length; i++) if (String(eks[i][0]) === dato) throw fejl_('Batch ' + dato + ' findes allerede i Indkøbslog.');
  }
  // Indkøbslog: ny række øverst
  log.insertRowsBefore(START, 1);
  log.getRange(START, 1, 1, 13).setBackground(null).setFontColor(null).setFontWeight('normal').setHorizontalAlignment(null).setWrap(false);
  log.getRange(START, 1, 1, 4).setValues([[datoNr, pris, 'Ja', d.noter || '']]);
  log.getRange(START, 1).setNumberFormat('0');
  log.getRange(START, 2).setNumberFormat('#,##0.00');

  // Indkøb: n nye rækker øverst, i den rækkefølge sættene blev tastet
  var n = saet.length;
  ind.insertRowsBefore(START, n);
  ind.getRange(START, 1, n, INDKOEB_KOLONNER).setBackground(null).setFontColor(null).setFontWeight('normal').setHorizontalAlignment(null).setWrap(false);
  var bc = [], e = [], gm = [], ov = [];
  saet.forEach(function (s) {
    var nr = String(s.setnr).trim();
    bc.push([datoNr, /^\d+$/.test(nr) ? Number(nr) : tekst_(nr)]);
    e.push([Number(s.vaerdi)]);
    gm.push(['', s.ovp ? 'Ja' : 'Nej', false, false, false, '', '']);
    ov.push(['', '', '', s.kilde, false, false, '', '']);
  });
  ind.getRange(START, K.DATO, n, 2).setValues(bc);
  ind.getRange(START, K.VAERDI, n, 1).setValues(e);
  ind.getRange(START, K.SALGFOR, n, 7).setValues(gm);
  ind.getRange(START, K.SALGSDATO, n, 8).setValues(ov);
  ind.getRange(START, K.LISTET, n, 1).setValue(false);
  saetValidering_(ind, START, n);
  ind.getRange(START, K.DATO, n, 2).setNumberFormat('0');
  ind.getRange(START, K.VAERDI, n, 1).setNumberFormat('[$€]#,##0.00');
  ind.getRange(START, K.KOEBSPRIS, n, 2).setNumberFormat('#,##0.00');
  SpreadsheetApp.flush();
  sorterKoeb_(dato);
  return hentBatch_(dato);
}

// Kolonnen "Listet" (W) kom til i version 1.4.0 – tilføjes til ark, der er importeret før
function sikrListet_(ind) {
  if (sikrListet_.ok) return;
  if (ind.getMaxColumns() < K.LISTET) ind.insertColumnsAfter(ind.getMaxColumns(), K.LISTET - ind.getMaxColumns());
  var h = ind.getRange(2, K.LISTET);
  if (h.getValue() !== 'Listet') {
    h.setValue('Listet').setBackground(NAVY).setFontColor('#ffffff').setFontWeight('bold').setHorizontalAlignment('center');
    ind.getRange(START, K.LISTET, ind.getMaxRows() - START + 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
  }
  sikrListet_.ok = true;
}

function laesIndkoeb_() {
  var ind = ark_(FANE.INDKOEB);
  sikrListet_(ind);
  var n = ind.getLastRow() - START + 1;
  if (n < 1) return { ark: ind, raekker: [] };
  var v = ind.getRange(START, 1, n, INDKOEB_KOLONNER).getValues(), raekker = [];
  for (var i = 0; i < v.length; i++) {
    if (v[i][K.DATO - 1] === '' || v[i][K.DATO - 1] === null) continue;
    raekker.push({ raekke: START + i, v: v[i] });
  }
  return { ark: ind, raekker: raekker };
}

function tilSaet_(r) {
  var v = r.v, b = function (x) { return x === true; };
  return {
    sku: String(v[K.SKU - 1]), dato: String(v[K.DATO - 1]), setnr: String(v[K.SETNR - 1]), navn: String(v[K.NAVN - 1]),
    vaerdi: Number(v[K.VAERDI - 1]) || 0, koebspris: Math.round((Number(v[K.KOEBSPRIS - 1]) || 0) * 100) / 100,
    ovp: v[K.OVP - 1] === 'Ja', sorteret: b(v[K.SORTERET - 1]), fotos: b(v[K.FOTOS - 1]), klar: b(v[K.KLAR - 1]),
    stand: v[K.STAND - 1] === '' ? '' : String(v[K.STAND - 1]), platform: String(v[K.PLATFORM - 1] || ''),
    lagerstatus: String(v[K.LAGERSTATUS - 1] || ''), noter: String(v[K.NOTER - 1] || ''), kilde: String(v[K.KILDE - 1] || ''),
    vejledning: b(v[K.VEJLEDNING - 1]), komplet: b(v[K.KOMPLET - 1]), listet: b(v[K.LISTET - 1])
  };
}

function hentBatch_(dato) {
  var data = laesIndkoeb_(), saet = [];
  var mappe = batchMappe_(dato, false);
  var t = mappe ? fotoTaelling_(mappe) : { antal: {} };
  data.raekker.forEach(function (r) {
    if (String(r.v[K.DATO - 1]) !== dato) return;
    var s = tilSaet_(r); s.antalFotos = t.antal[s.sku] || 0; saet.push(s);
  });
  var pris = 0, log = ark_(FANE.LOG);
  if (log.getLastRow() >= START) {
    var lv = log.getRange(START, 1, log.getLastRow() - START + 1, 2).getValues();
    for (var i = 0; i < lv.length; i++) if (String(lv[i][0]) === dato) { pris = Number(lv[i][1]); break; }
  }
  return { dato: dato, pris: pris, saet: saet, status: batchStatus_(batchRaekker_(data, dato), dato) };
}

function hentLager_() { return laesIndkoeb_().raekker.map(tilSaet_); }

function findRaekke_(sku) {
  if (/^#/.test(sku)) throw fejl_('SKU-formlen viser en fejl i arket. Kør CTS → Opdatér formler.');
  var data = laesIndkoeb_();
  for (var i = 0; i < data.raekker.length; i++) if (String(data.raekker[i].v[K.SKU - 1]) === sku) return { ark: data.ark, r: data.raekker[i] };
  throw fejl_('SKU ' + sku + ' findes ikke i Indkøb.');
}

// ---------- Klargøring ----------
function gemKlargoering_(d) {
  var f = findRaekke_(String(d.sku || ''));
  var ark = f.ark, rk = f.r.raekke, sku = String(d.sku);
  var stand = d.stand === '' || d.stand === null || d.stand === undefined ? '' : Number(d.stand);
  if (stand !== '' && !(stand >= 1 && stand <= 10)) throw fejl_('Stand skal være 1–10.');
  if (d.platform && PLATFORME.indexOf(d.platform) < 0) throw fejl_('Ukendt salgsplatform.');
  var mappe = batchMappe_(String(f.r.v[K.DATO - 1]), false);
  var antal = mappe ? (fotoTaelling_(mappe).antal[sku] || 0) : 0;
  var fotos = f.r.v[K.FOTOS - 1] === true || antal > 0;
  var klar = d.klar === true;
  if (klar && !(d.sorteret === true && stand !== '' && fotos)) throw fejl_('Klar til salg kræver: sorteret, stand og mindst ét foto.');
  ark.getRange(rk, K.SORTERET, 1, 5).setValues([[d.sorteret === true, fotos, klar, stand, d.platform || '']]);
  ark.getRange(rk, K.NOTER).setValue(d.noter || '');
  ark.getRange(rk, K.VEJLEDNING, 1, 2).setValues([[d.vejledning === true, d.komplet === true]]);
  SpreadsheetApp.flush();
  var s = tilSaet_(findRaekke_(sku).r);
  s.antalFotos = antal;
  return s;
}

// ---------- Fotos: én mappe pr. købsdato, fotos navngivet <SKU>.NN.jpg ----------
function rodMappe_() {
  var id = PropertiesService.getScriptProperties().getProperty('ROD_MAPPE_ID');
  if (!id) throw fejl_('Fotomappe er ikke sat. Kør CTS → Importér fra Excel.');
  return DriveApp.getFolderById(id);
}

// Købsmappen for en dato: id gemmes i Indkøbslog (skjult kolonne M)
function batchMappe_(dato, opret) {
  var log = ark_(FANE.LOG), n = log.getLastRow() - START + 1, rk = 0;
  if (n > 0) {
    var v = log.getRange(START, 1, n, LK.MAPPEID).getValues();
    for (var i = 0; i < v.length; i++) {
      if (String(v[i][0]) === String(dato)) {
        rk = START + i;
        var id = v[i][LK.MAPPEID - 1];
        if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* slettet – find/opret igen */ } }
        break;
      }
    }
  }
  var rod = rodMappe_(), it = rod.getFoldersByName(String(dato));
  var mappe = it.hasNext() ? it.next() : (opret ? rod.createFolder(String(dato)) : null);
  if (mappe && rk) log.getRange(rk, LK.MAPPEID).setValue(mappe.getId());
  return mappe;
}

// Tæller fotos pr. SKU i en købsmappe
function fotoTaelling_(mappe) {
  var res = { antal: {}, hoejeste: {}, navne: {}, filer: [] };
  var it = mappe.getFiles();
  while (it.hasNext()) {
    var f = it.next(), navn = f.getName();
    res.navne[navn.toUpperCase()] = true; res.filer.push(f);
    var m = /^(.+)\.(\d{2,})\.(jpe?g|png|heic|heif|webp)$/i.exec(navn);
    if (!m) continue;
    res.antal[m[1]] = (res.antal[m[1]] || 0) + 1;
    res.hoejeste[m[1]] = Math.max(res.hoejeste[m[1]] || 0, Number(m[2]));
  }
  return res;
}

// Hvis et SKU har skiftet navn (fx -a/-b), omdøbes fotoene i købsmappen
function synkFotonavne_(dato) {
  var data = laesIndkoeb_(), mappe = batchMappe_(dato, false);
  if (!mappe) return;
  var t = null;
  data.raekker.forEach(function (r) {
    if (String(r.v[K.DATO - 1]) !== String(dato)) return;
    var sku = String(r.v[K.SKU - 1]), gl = String(r.v[K.FOTOSKU - 1] || '');
    if (!gl || gl === sku || /^#/.test(sku)) return;
    t = t || fotoTaelling_(mappe);
    t.filer.forEach(function (f) { var n = f.getName(); if (n.indexOf(gl + '.') === 0) f.setName(sku + n.substring(gl.length)); });
    data.ark.getRange(r.raekke, K.FOTOSKU).setValue(sku);
  });
}

function uploadFoto_(d) {
  var sku = String(d.sku || '');
  if (!d.billede) throw fejl_('Intet billede.');
  var f = findRaekke_(sku);
  var dato = String(f.r.v[K.DATO - 1]);
  var mappe = batchMappe_(dato, true);
  var t = fotoTaelling_(mappe), uploadId = String(d.uploadId || '');
  // Samme upload sendt igen (genforsøg)? Så returneres den eksisterende fil.
  if (uploadId) {
    for (var i = 0; i < t.filer.length; i++) {
      if (t.filer[i].getDescription() === uploadId) return { navn: t.filer[i].getName(), antalFotos: t.antal[sku] || 0, gentaget: true };
    }
  }
  var nr = (t.hoejeste[sku] || 0) + 1;
  var navn = sku + '.' + pad2_(nr) + '.jpg';
  var ny = mappe.createFile(Utilities.newBlob(Utilities.base64Decode(String(d.billede)), 'image/jpeg', navn));
  if (uploadId) ny.setDescription(uploadId);
  f.ark.getRange(f.r.raekke, K.FOTOS).setValue(true);
  if (!f.r.v[K.FOTOSKU - 1]) f.ark.getRange(f.r.raekke, K.FOTOSKU).setValue(sku);
  return { navn: navn, antalFotos: (t.antal[sku] || 0) + 1, gentaget: false };
}

// ======================================================================
//  FOTOS I APPEN (2.7.0): vis, slet, rediger (beskær/drej) og ændr rækkefølge
//  type 'brugt' = Indkøb (CTS/Lager/<købsdato>), 'nyt' = Nyt LEGO lager (CTS/Lager/Nyt LEGO/<lagernr>),
//  'retro' = CTS Retro (CTS/Retro/Lager/<købsdato>). Fotos hedder <SKU>.NN.jpg.
//  Slettede/erstattede fotos lægges i Drives papirkurv (kan hentes tilbage i 30 dage).
//  Efter sletning/flytning nummereres fotoene igen 01, 02, 03 … (01 = forside).
// ======================================================================
var FOTO_TYPER = ['brugt', 'nyt', 'retro'];

// Hvor ligger fotoene for et SKU, og hvordan opdateres arkets foto-kolonne
function fotoSted_(type, sku) {
  sku = String(sku || '');
  if (!sku) throw fejl_('SKU mangler.');
  if (FOTO_TYPER.indexOf(type) < 0) throw fejl_('Ukendt fototype: ' + type);
  if (type === 'brugt') {
    var f = findRaekke_(sku);
    return { sku: sku, mappe: batchMappe_(String(f.r.v[K.DATO - 1]), false), opdater: function (antal) {
      f.ark.getRange(f.r.raekke, K.FOTOS).setValue(antal > 0);
    } };
  }
  if (type === 'nyt') {
    var lSh = ark_(NL_FANE), rk = 0;
    if (lSh.getLastRow() >= START) lSh.getRange(START, 1, lSh.getLastRow() - START + 1, 1).getValues().forEach(function (v, i) { if (String(v[0]) === sku) rk = START + i; });
    if (!rk) throw fejl_('Lagernummer ' + sku + ' findes ikke.');
    var nm = underMappe_(rodMappe_(), NYT_MAPPE), it = nm.getFoldersByName(sku);
    return { sku: sku, mappe: it.hasNext() ? it.next() : null, opdater: function (antal) { lSh.getRange(rk, NL.FOTOS).setValue(antal); } };
  }
  var ss = retroArk_(), g = retroFindTing_(ss, sku);
  return { sku: sku, mappe: retroKoebMappe_(ss, String(g.v[RK.DATO - 1]), false), opdater: function (antal) {
    g.ark.getRange(g.raekke, RK.FOTOS).setValue(antal > 0);
  } };
}

// Fotoene for SKU'et i mappen, sorteret efter nummer: [{fil, nr, ext}]
function fotoFiler_(sted) {
  var ud = [];
  if (!sted.mappe) return ud;
  var it = sted.mappe.getFiles();
  while (it.hasNext()) {
    var f = it.next(), m = /^(.+)\.(\d{2,})\.(jpe?g|png|heic|heif|webp)$/i.exec(f.getName());
    if (m && m[1] === sted.sku) ud.push({ fil: f, nr: Number(m[2]), ext: m[3].toLowerCase() });
  }
  return ud.sort(function (a, b) { return a.nr - b.nr; });
}

function fotoFind_(filer, id) {
  for (var i = 0; i < filer.length; i++) if (filer[i].fil.getId() === String(id || '')) return i;
  return -1;
}

// Giv fotoene numrene 01, 02, 03 … i den givne rækkefølge
function fotoNummerer_(sted, filer) {
  filer.forEach(function (x, i) {
    var navn = sted.sku + '.' + pad2_(i + 1) + '.' + x.ext;
    if (x.fil.getName() !== navn) x.fil.setName(navn);
    x.nr = i + 1;
  });
}

// Svar til appen: liste med små miniaturer (Drives egne) + antal; arkets foto-kolonne opdateres
function fotoSvar_(sted, filer, opdater) {
  if (opdater) sted.opdater(filer.length);
  return { sku: sted.sku, antal: filer.length, fotos: filer.map(function (x) {
    var thumb = '';
    try { var b = x.fil.getThumbnail(); if (b) thumb = 'data:' + (b.getContentType() || 'image/png') + ';base64,' + Utilities.base64Encode(b.getBytes()); } catch (e) { /* ingen miniature endnu */ }
    return { id: x.fil.getId(), navn: x.fil.getName(), nr: x.nr, thumb: thumb, upload: String(x.fil.getDescription() || '') };
  }) };
}

// d: {type, sku}
function fotoListe_(d) {
  var sted = fotoSted_(d.type, d.sku);
  return fotoSvar_(sted, fotoFiler_(sted), false);
}

// d: {type, sku, id} → hele fotoet (til redigering)
function fotoHent_(d) {
  var sted = fotoSted_(d.type, d.sku), filer = fotoFiler_(sted), i = fotoFind_(filer, d.id);
  if (i < 0) throw fejl_('Fotoet findes ikke længere. Tryk "Hent fotos igen".');
  var b = filer[i].fil.getBlob();
  return { id: filer[i].fil.getId(), mime: b.getContentType(), billede: Utilities.base64Encode(b.getBytes()) };
}

// d: {type, sku, id} → fotoet i papirkurven, resten nummereres igen
function fotoSlet_(d) {
  var sted = fotoSted_(d.type, d.sku), filer = fotoFiler_(sted), i = fotoFind_(filer, d.id);
  if (i >= 0) {   // allerede væk (fx sendt to gange) = ingen fejl
    filer[i].fil.setTrashed(true);
    filer.splice(i, 1);
    fotoNummerer_(sted, filer);
  }
  return fotoSvar_(sted, filer, true);
}

// d: {type, sku, id, billede (base64 JPG), uploadId} → nyt foto på samme plads, det gamle i papirkurven
function fotoErstat_(d) {
  if (!d.billede) throw fejl_('Intet billede.');
  var sted = fotoSted_(d.type, d.sku), filer = fotoFiler_(sted), uploadId = String(d.uploadId || '');
  for (var j = 0; uploadId && j < filer.length; j++) if (filer[j].fil.getDescription() === uploadId) return fotoSvar_(sted, filer, true);
  var i = fotoFind_(filer, d.id);
  if (i < 0) throw fejl_('Fotoet findes ikke længere. Tryk "Hent fotos igen".');
  var navn = sted.sku + '.' + pad2_(filer[i].nr) + '.jpg';
  var ny = sted.mappe.createFile(Utilities.newBlob(Utilities.base64Decode(String(d.billede)), 'image/jpeg', navn));
  if (uploadId) ny.setDescription(uploadId);
  filer[i].fil.setTrashed(true);
  filer[i] = { fil: ny, nr: filer[i].nr, ext: 'jpg' };
  return fotoSvar_(sted, filer, true);
}

// d: {type, sku, ids:[id i ny rækkefølge]} → fotoene omdøbes 01, 02, 03 …
function fotoRaekkefoelge_(d) {
  var sted = fotoSted_(d.type, d.sku), filer = fotoFiler_(sted), ids = (d.ids || []).map(String);
  var ny = ids.map(function (id) { var i = fotoFind_(filer, id); return i < 0 ? null : filer[i]; });
  if (ids.length !== filer.length || ny.some(function (x) { return !x; }) || ids.some(function (id, i) { return ids.indexOf(id) !== i; })) {
    throw fejl_('Fotoene er ændret i mellemtiden. Tryk "Hent fotos igen".');
  }
  fotoNummerer_(sted, ny);
  return fotoSvar_(sted, ny, false);
}

// ======================================================================
//  RETRO DESIGN – eget regneark "CTS Retro" i Drive-mappen CTS/Retro (2.2.0)
//  Faner: Indkøbslog, Indkøb, Mærker. Fotos: CTS/Retro/Lager/<ÅÅMMDD>/<SKU>.NN.jpg
//  SKU-regel og prisfordeling er de samme som i appen (js/retro.js) – testes i tests/retro.test.js.
// ======================================================================

var RETRO_NAVN = 'CTS Retro', RETRO_MAPPE = 'Retro';
var RF = { LOG: 'Indkøbslog', INDKOEB: 'Indkøb', MAERKER: 'Mærker' };
// Indkøb: række 1 titel, række 2 overskrift, data fra række 3 (START)
var RK = { SKU: 1, DATO: 2, TYPE: 3, PRODUCENT: 4, DESIGNER: 5, MODEL: 6, FARVE: 7, KENDETEGN: 8, STAND: 9, ARBEJDE: 10,
  KOEBSPRIS: 11, FOTOS: 12, KLAR: 13, LAGERSTATUS: 14, NOTER: 15 };
var RETRO_KOL = 15;
var RETRO_INDKOEB_KOL = ['SKU', 'Købsdato', 'Type', 'Producent', 'Designer', 'Model', 'Farve', 'Særligt kendetegn', 'Stand (1-10)',
  'Udført arbejde', 'Købspris (DKK)', 'Fotos', 'Klar', 'Lagerstatus', 'Noter'];
// Indkøbslog: A dato, B samlet pris, C hvor købt, D antal ting, E noter, F mappe-id (skjult)
var RL = { DATO: 1, PRIS: 2, HVOR: 3, ANTAL: 4, NOTER: 5, MAPPEID: 6 };
var RETRO_LOG_KOL = ['Købsdato', 'Samlet pris (DKK)', 'Hvor købt', 'Antal ting', 'Noter', 'MappeID'];

function retro_() {
  var id = PropertiesService.getScriptProperties().getProperty('RETRO_ID');
  if (!id) return null;
  try { var f = DriveApp.getFileById(id); if (f.isTrashed()) return null; return SpreadsheetApp.openById(id); } catch (e) { return null; }
}
function retroArk_() {
  var ss = retro_();
  if (!ss) throw fejl_('Retro-arket findes ikke endnu. Kør CTS → Opret Retro-ark i regnearket cts-app.');
  return ss;
}
function retroFane_(ss, navn) {
  var sh = ss.getSheetByName(navn);
  if (!sh) throw fejl_('Fanen "' + navn + '" findes ikke i ' + RETRO_NAVN + '.');
  return sh;
}

function opretRetroMenu() {
  var ui = SpreadsheetApp.getUi(), r = retro_();
  if (r) { ui.alert('Retro-arket findes allerede', r.getUrl(), ui.ButtonSet.OK); return; }
  try {
    var ss = opretRetro_();
    ui.alert('Retro-arket er oprettet', ss.getUrl() + '\n\nArket ligger i Drive-mappen CTS/Retro. Fotos gemmes i CTS/Retro/Lager.', ui.ButtonSet.OK);
  } catch (e) { ui.alert('Oprettelsen stoppede', String(e.message || e) + '\n\nSend et skærmbillede til Claude.', ui.ButtonSet.OK); }
}

function opretRetro_() {
  var lego = SpreadsheetApp.getActive();
  var mappe = underMappe_(mappeForRegneark_(lego), RETRO_MAPPE);   // CTS/Retro (ved siden af cts-app)
  underMappe_(mappe, 'Lager');
  var ss = SpreadsheetApp.create(RETRO_NAVN);
  DriveApp.getFileById(ss.getId()).moveTo(mappe);
  ss.setSpreadsheetLocale('da_DK');
  ss.setSpreadsheetTimeZone(lego.getSpreadsheetTimeZone());
  var forste = ss.getSheets()[0];

  var log = nyFane_(ss, RF.LOG, RETRO_NAVN + ' – Indkøbslog', RETRO_LOG_KOL, 2);
  log.setColumnWidths(1, 5, 130);
  log.hideColumns(RL.MAPPEID);
  var ind = nyFane_(ss, RF.INDKOEB, RETRO_NAVN + ' – Indkøb', RETRO_INDKOEB_KOL, 2);
  ind.setColumnWidths(1, RETRO_KOL, 120);
  ind.setColumnWidth(RK.SKU, 170);
  var mk = ss.insertSheet(ss.getSheets().length);
  mk.setName(RF.MAERKER);
  mk.getRange(1, 1, 1, 2).setValues([['Producent', 'Kode']]).setBackground(NAVY).setFontColor('#ffffff').setFontWeight('bold');
  mk.setFrozenRows(1);
  mk.getRange('A:B').setNumberFormat('@');
  mk.setColumnWidth(1, 180);
  ss.deleteSheet(forste);
  ss.setActiveSheet(ind);
  PropertiesService.getScriptProperties().setProperty('RETRO_ID', ss.getId());
  return ss;
}

// ---------- Rene funktioner (samme som js/retro.js) ----------
function retroRens_(t) {
  return String(t == null ? '' : t).toUpperCase()
    .replace(/Æ/g, 'AE').replace(/Ø/g, 'OE').replace(/Å/g, 'AA')
    .replace(/[ÄÁÀÂ]/g, 'A').replace(/[ÖÓÒÔ]/g, 'O').replace(/[ÜÚÙÛ]/g, 'U').replace(/[ÉÈÊË]/g, 'E')
    .replace(/[^A-Z0-9]/g, '');
}
function retroDel_(kode, model, type) {
  var k = retroRens_(kode), m = retroRens_(model);
  if (m) return k + m;
  if (k) return k;
  return retroRens_(type) || 'TING';
}
function retroBogstav_(n) {
  var s = '';
  while (n > 0) { var r = (n - 1) % 26; s = String.fromCharCode(97 + r) + s; n = Math.floor((n - 1) / 26); }
  return s;
}
function retroBogstavNr_(s) {
  var n = 0;
  for (var i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 96);
  return n;
}
function retroSkuFraDel_(dato, del, nr, antalEns) { return 'R' + dato + '-' + del + (antalEns > 1 ? '-' + retroBogstav_(nr) : ''); }
// "R" + ÅÅMMDD + "-" + del (+ -a/-b/-c, når der er flere ens i købet)
function retroSku_(datoYYMMDD, kode, model, type, nr, antalEns) { return retroSkuFraDel_(datoYYMMDD, retroDel_(kode, model, type), nr, antalEns); }
// SKU'er for nye ting + omdøbning af en ting, der stod alene og nu får følgeskab (→ -a)
function retroPlan_(dato, eksisterende, nyeDele) {
  var info = {};
  (eksisterende || []).forEach(function (sku) {
    var m = /^R\d{6}-([A-Z0-9]+)(?:-([a-z]+))?$/.exec(String(sku));
    if (!m) return;
    var i = info[m[1]] = info[m[1]] || { antal: 0, hoejeste: 0, alene: null };
    i.antal++;
    if (m[2]) i.hoejeste = Math.max(i.hoejeste, retroBogstavNr_(m[2])); else i.alene = String(sku);
  });
  var nyeAntal = {};
  nyeDele.forEach(function (d) { nyeAntal[d] = (nyeAntal[d] || 0) + 1; });
  var taeller = {}, omdoeb = [], total = {};
  Object.keys(nyeAntal).forEach(function (d) {
    var i = info[d] || { antal: 0, hoejeste: 0, alene: null };
    total[d] = i.antal + nyeAntal[d];
    taeller[d] = i.hoejeste;
    if (total[d] > 1 && i.alene) { taeller[d]++; omdoeb.push([i.alene, retroSkuFraDel_(dato, d, taeller[d], total[d])]); }
  });
  var skuer = nyeDele.map(function (d) {
    if (total[d] > 1) { taeller[d]++; return retroSkuFraDel_(dato, d, taeller[d], total[d]); }
    return retroSkuFraDel_(dato, d, 1, 1);
  });
  return { skuer: skuer, omdoeb: omdoeb };
}
// Samlet pris delt ligeligt, 2 decimaler; sidste ting får resten
function retroPriser_(pris, n) {
  if (!(n > 0)) return [];
  var oere = Math.round((Number(pris) || 0) * 100), hver = Math.floor(oere / n), res = [];
  for (var i = 0; i < n - 1; i++) res.push(hver / 100);
  res.push((oere - hver * (n - 1)) / 100);
  return res;
}
function retroDato_(s) {
  s = String(s == null ? '' : s).trim();
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) return m[1].slice(2) + m[2] + m[3];
  return /^\d{6}$/.test(s) ? s : '';
}
function retroTekst_(x) { x = String(x == null ? '' : x).trim(); return /^[=+\-@]/.test(x) ? "'" + x : x; }   // aldrig en formel

// ---------- Læsning ----------
function retroMaerkerLaes_(ss) {
  var sh = retroFane_(ss, RF.MAERKER), n = sh.getLastRow() - 1, liste = [];
  if (n > 0) {
    sh.getRange(2, 1, n, 2).getDisplayValues().forEach(function (r) {
      if (String(r[0]).trim()) liste.push({ producent: String(r[0]).trim(), kode: String(r[1]).trim().toUpperCase() });
    });
  }
  return { ark: sh, liste: liste };
}
function retroMaerker_() { return retroMaerkerLaes_(retroArk_()).liste; }

function retroLaesIndkoeb_(ind) {
  var n = ind.getLastRow() - START + 1, raekker = [];
  if (n < 1) return raekker;
  var v = ind.getRange(START, 1, n, RETRO_KOL).getValues();
  for (var i = 0; i < v.length; i++) if (v[i][RK.SKU - 1] !== '' && v[i][RK.DATO - 1] !== '') raekker.push({ raekke: START + i, v: v[i] });
  return raekker;
}
function retroLogRaekke_(log, dato) {
  var n = log.getLastRow() - START + 1;
  if (n < 1) return null;
  var v = log.getRange(START, 1, n, RETRO_LOG_KOL.length).getValues();
  for (var i = 0; i < v.length; i++) if (String(v[i][RL.DATO - 1]) === String(dato)) return { raekke: START + i, v: v[i] };
  return null;
}
function retroTing_(v, antal) {
  var s = function (x) { return x == null ? '' : String(x); }, sku = s(v[RK.SKU - 1]);
  return {
    sku: sku, dato: s(v[RK.DATO - 1]), type: s(v[RK.TYPE - 1]), producent: s(v[RK.PRODUCENT - 1]), designer: s(v[RK.DESIGNER - 1]),
    model: s(v[RK.MODEL - 1]), farve: s(v[RK.FARVE - 1]), kendetegn: s(v[RK.KENDETEGN - 1]),
    stand: v[RK.STAND - 1] === '' ? '' : s(v[RK.STAND - 1]), arbejde: s(v[RK.ARBEJDE - 1]),
    koebspris: Math.round((Number(v[RK.KOEBSPRIS - 1]) || 0) * 100) / 100,
    fotos: v[RK.FOTOS - 1] === true, klar: v[RK.KLAR - 1] === true, lagerstatus: s(v[RK.LAGERSTATUS - 1]), noter: s(v[RK.NOTER - 1]),
    antalFotos: (antal && antal[sku]) || 0
  };
}
function retroFindTing_(ss, sku) {
  var ind = retroFane_(ss, RF.INDKOEB), rk = retroLaesIndkoeb_(ind);
  for (var i = 0; i < rk.length; i++) if (String(rk[i].v[RK.SKU - 1]) === sku) return { ark: ind, raekke: rk[i].raekke, v: rk[i].v };
  throw fejl_('SKU ' + sku + ' findes ikke i ' + RETRO_NAVN + ' → Indkøb.');
}

// Købets fotomappe CTS/Retro/Lager/<ÅÅMMDD>; id gemmes i Indkøbslog (skjult kolonne F)
function retroKoebMappe_(ss, dato, opret) {
  var log = retroFane_(ss, RF.LOG), lr = retroLogRaekke_(log, dato);
  if (lr && lr.v[RL.MAPPEID - 1]) { try { return DriveApp.getFolderById(String(lr.v[RL.MAPPEID - 1])); } catch (e) { /* slettet – find/opret igen */ } }
  var lager = underMappe_(mappeForRegneark_(ss), 'Lager');
  var it = lager.getFoldersByName(String(dato));
  var mappe = it.hasNext() ? it.next() : (opret ? lager.createFolder(String(dato)) : null);
  if (mappe && lr) log.getRange(lr.raekke, RL.MAPPEID).setValue(mappe.getId());
  return mappe;
}

// Fælles foto-gem: <SKU>.NN.jpg i mappen; samme uploadId to gange (genforsøg) gemmes kun én gang
function gemFoto_(mappe, sku, billede, uploadId) {
  var t = fotoTaelling_(mappe);
  uploadId = String(uploadId || '');
  if (uploadId) {
    for (var i = 0; i < t.filer.length; i++) {
      if (t.filer[i].getDescription() === uploadId) return { navn: t.filer[i].getName(), antalFotos: t.antal[sku] || 0, gentaget: true };
    }
  }
  var nr = (t.hoejeste[sku] || 0) + 1;
  var navn = sku + '.' + pad2_(nr) + '.jpg';
  var ny = mappe.createFile(Utilities.newBlob(Utilities.base64Decode(String(billede)), 'image/jpeg', navn));
  if (uploadId) ny.setDescription(uploadId);
  return { navn: navn, antalFotos: (t.antal[sku] || 0) + 1, gentaget: false };
}

// ---------- API ----------
function retroHentKoeb_(datoInd, ss) {
  ss = ss || retroArk_();
  var dato = retroDato_(datoInd);
  if (!dato) throw fejl_('Købsdato mangler eller er forkert.');
  var lr = retroLogRaekke_(retroFane_(ss, RF.LOG), dato);
  if (!lr) throw fejl_('Køb ' + dato + ' findes ikke i ' + RETRO_NAVN + '.');
  var mappe = retroKoebMappe_(ss, dato, false), t = mappe ? fotoTaelling_(mappe) : { antal: {} };
  var ting = retroLaesIndkoeb_(retroFane_(ss, RF.INDKOEB))
    .filter(function (r) { return String(r.v[RK.DATO - 1]) === dato; })
    .map(function (r) { return retroTing_(r.v, t.antal); });
  return { dato: dato, pris: Number(lr.v[RL.PRIS - 1]) || 0, hvorKoebt: String(lr.v[RL.HVOR - 1] || ''), antal: ting.length,
    noter: String(lr.v[RL.NOTER - 1] || ''), ting: ting };
}

// d: {dato:'YYYY-MM-DD', pris, hvorKoebt, noter, ting:[{type, producent, kode, model, antal}], tilfoej, id}
// Ved tilfoej lægges pris til købets samlede pris, og hele prisen fordeles igen ligeligt på alle ting i købet.
function retroOpretKoeb_(d) {
  var ss = retroArk_();
  var dato = retroDato_(d.dato);
  if (!dato) throw fejl_('Købsdato mangler eller er forkert.');
  var tilfoej = d.tilfoej === true, pris = Number(d.pris);
  if (isNaN(pris) || pris < 0 || (!tilfoej && !(pris > 0))) throw fejl_('Samlet pris skal være over 0.');
  var linjer = d.ting || [];
  if (!linjer.length) throw fejl_('Ingen ting i købet.');
  var log = retroFane_(ss, RF.LOG), ind = retroFane_(ss, RF.INDKOEB);
  var lr = retroLogRaekke_(log, dato), id = String(d.id || '');
  // Samme køb sendt igen fra udbakken (genforsøg)? Så svares med købet, som det er.
  if (lr && id && String(log.getRange(lr.raekke, RL.DATO).getNote()).split(/\s+/).indexOf(id) >= 0) {
    var gl = retroHentKoeb_(dato, ss); gl.gentaget = true; gl.nye = []; gl.omdoeb = []; return gl;
  }
  if (lr && !tilfoej) throw fejl_('Køb ' + dato + ' findes allerede.');

  // Mærker: kendt producent → dens kode; ny producent → kode (2–4 store bogstaver), unik
  var mk = retroMaerkerLaes_(ss), kendt = {}, kodeEjer = {}, nyeMaerker = [], ting = [];
  mk.liste.forEach(function (m) { kendt[m.producent.toLowerCase()] = m; kodeEjer[m.kode] = m.producent; });
  linjer.forEach(function (l, i) {
    var type = String(l.type || '').trim(), antal = Number(l.antal);
    if (!type) throw fejl_('Linje ' + (i + 1) + ' mangler type.');
    if (!(antal >= 1 && antal <= 99 && Math.floor(antal) === antal)) throw fejl_('Linje ' + (i + 1) + ': antal skal være et helt tal fra 1 til 99.');
    var producent = String(l.producent || '').trim(), kode = String(l.kode || '').trim().toUpperCase(), model = String(l.model || '').trim();
    if (producent) {
      var k = kendt[producent.toLowerCase()];
      if (k) {
        if (kode && kode !== k.kode) throw fejl_('Producent ' + k.producent + ' har koden ' + k.kode + ' i Mærker (ikke ' + kode + ').');
        kode = k.kode; producent = k.producent;
      } else {
        if (!/^[A-Z]{2,4}$/.test(kode)) throw fejl_('Ny producent ' + producent + ': koden skal være 2–4 store bogstaver.');
        if (kodeEjer[kode]) throw fejl_('Koden ' + kode + ' bruges allerede af ' + kodeEjer[kode] + '.');
        var ny = { producent: producent, kode: kode };
        kendt[producent.toLowerCase()] = ny; kodeEjer[kode] = producent; nyeMaerker.push(ny);
      }
    } else kode = '';
    for (var j = 0; j < antal; j++) ting.push({ type: type, producent: producent, kode: kode, model: model });
  });

  var eks = retroLaesIndkoeb_(ind).filter(function (r) { return String(r.v[RK.DATO - 1]) === dato; });
  var plan = retroPlan_(dato, eks.map(function (r) { return String(r.v[RK.SKU - 1]); }),
    ting.map(function (t) { return retroDel_(t.kode, t.model, t.type); }));

  // Mærker
  if (nyeMaerker.length) {
    var mr = mk.ark.getLastRow() + 1;
    mk.ark.getRange(mr, 1, nyeMaerker.length, 2).setNumberFormat('@')
      .setValues(nyeMaerker.map(function (m) { return [retroTekst_(m.producent), m.kode]; }));
  }

  // Indkøbslog
  var antalIalt = eks.length + ting.length, hvor = String(d.hvorKoebt || '').trim(), noter = String(d.noter || '').trim();
  var total = lr ? Math.round(((Number(lr.v[RL.PRIS - 1]) || 0) + pris) * 100) / 100 : pris;
  var logRk;
  if (lr) {
    logRk = lr.raekke;
    log.getRange(logRk, RL.PRIS).setValue(total);
    log.getRange(logRk, RL.ANTAL).setValue(antalIalt);
    if (hvor && !lr.v[RL.HVOR - 1]) log.getRange(logRk, RL.HVOR).setValue(retroTekst_(hvor));
    if (noter) log.getRange(logRk, RL.NOTER).setValue(retroTekst_(lr.v[RL.NOTER - 1] ? lr.v[RL.NOTER - 1] + '; ' + noter : noter));
  } else {
    logRk = START;
    log.insertRowsBefore(START, 1);
    log.getRange(START, 1, 1, RETRO_LOG_KOL.length).setBackground(null).setFontColor(null).setFontWeight('normal')
      .setHorizontalAlignment(null).setWrap(false).clearDataValidations();
    log.getRange(START, RL.HVOR, 1, 1).setNumberFormat('@');
    log.getRange(START, RL.NOTER, 1, 1).setNumberFormat('@');
    log.getRange(START, 1, 1, 5).setValues([[Number(dato), pris, retroTekst_(hvor), antalIalt, retroTekst_(noter)]]);
    log.getRange(START, RL.DATO).setNumberFormat('0');
    log.getRange(START, RL.PRIS).setNumberFormat('#,##0.00');
  }
  if (id) { var c = log.getRange(logRk, RL.DATO); c.setNote(String(c.getNote() || '').trim() ? c.getNote() + ' ' + id : id); }

  // Indkøb: nye rækker øverst (nyt køb) eller efter købets sidste række (tilføjelse)
  var n = ting.length, foerste;
  if (eks.length) { var sidste = eks[eks.length - 1].raekke; ind.insertRowsAfter(sidste, n); foerste = sidste + 1; }
  else { ind.insertRowsBefore(START, n); foerste = START; }
  var priser = retroPriser_(total, antalIalt);
  var blok = ind.getRange(foerste, 1, n, RETRO_KOL);
  blok.setBackground(null).setFontColor(null).setFontWeight('normal').setHorizontalAlignment(null).setWrap(false).clearDataValidations();
  ind.getRange(foerste, RK.SKU, n, 1).setNumberFormat('@');
  ind.getRange(foerste, RK.TYPE, n, 6).setNumberFormat('@');      // Type … Særligt kendetegn
  ind.getRange(foerste, RK.ARBEJDE, n, 1).setNumberFormat('@');
  ind.getRange(foerste, RK.LAGERSTATUS, n, 2).setNumberFormat('@');
  blok.setValues(ting.map(function (t, i) {
    return [plan.skuer[i], Number(dato), retroTekst_(t.type), retroTekst_(t.producent), '', retroTekst_(t.model), '', '', '', '',
      priser[eks.length + i], false, false, 'På lager', ''];
  }));
  ind.getRange(foerste, RK.DATO, n, 1).setNumberFormat('0');
  ind.getRange(foerste, RK.KOEBSPRIS, n, 1).setNumberFormat('#,##0.00');
  ind.getRange(foerste, RK.FOTOS, n, 2).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
  ind.getRange(foerste, RK.STAND, n, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireNumberBetween(1, 10).setAllowInvalid(false).build());

  // Eksisterende ting i købet: ny købspris og evt. nyt SKU (alene → -a); fotos omdøbes med
  var omdoeb = {}; plan.omdoeb.forEach(function (o) { omdoeb[o[0]] = o[1]; });
  var mappe = retroKoebMappe_(ss, dato, true);
  var filer = plan.omdoeb.length ? fotoTaelling_(mappe).filer : [];
  eks.forEach(function (r, i) {
    ind.getRange(r.raekke, RK.KOEBSPRIS).setValue(priser[i]);
    var gl = String(r.v[RK.SKU - 1]), nyt = omdoeb[gl];
    if (!nyt) return;
    ind.getRange(r.raekke, RK.SKU).setValue(nyt);
    filer.forEach(function (f) { var fn = f.getName(); if (fn.indexOf(gl + '.') === 0) f.setName(nyt + fn.substring(gl.length)); });
  });
  SpreadsheetApp.flush();

  var res = retroHentKoeb_(dato, ss);
  res.nye = ting.map(function (t, i) { return { sku: plan.skuer[i], type: t.type, producent: t.producent, model: t.model }; });
  res.omdoeb = plan.omdoeb;
  res.gentaget = false;
  return res;
}

// d: {sku, designer, farve, kendetegn, stand, arbejde, noter, klar}
function retroGemTing_(d) {
  var ss = retroArk_(), sku = String(d.sku || ''), f = retroFindTing_(ss, sku);
  var stand = d.stand === '' || d.stand === null || d.stand === undefined ? '' : Number(d.stand);
  if (stand !== '' && !(stand >= 1 && stand <= 10 && Math.floor(stand) === stand)) throw fejl_('Stand skal være 1–10.');
  f.ark.getRange(f.raekke, RK.DESIGNER, 1, 1).setNumberFormat('@').setValue(retroTekst_(d.designer));
  f.ark.getRange(f.raekke, RK.FARVE, 1, 2).setNumberFormat('@').setValues([[retroTekst_(d.farve), retroTekst_(d.kendetegn)]]);
  f.ark.getRange(f.raekke, RK.STAND).setValue(stand);
  f.ark.getRange(f.raekke, RK.ARBEJDE).setNumberFormat('@').setValue(retroTekst_(d.arbejde));
  f.ark.getRange(f.raekke, RK.KLAR).setValue(d.klar === true);
  f.ark.getRange(f.raekke, RK.NOTER).setNumberFormat('@').setValue(retroTekst_(d.noter));
  SpreadsheetApp.flush();
  var g = retroFindTing_(ss, sku), mappe = retroKoebMappe_(ss, String(g.v[RK.DATO - 1]), false);
  return retroTing_(g.v, mappe ? fotoTaelling_(mappe).antal : {});
}

// d: {sku, billede (base64), uploadId}
function retroUploadFoto_(d) {
  var ss = retroArk_(), sku = String(d.sku || '');
  if (!d.billede) throw fejl_('Intet billede.');
  var f = retroFindTing_(ss, sku);
  var mappe = retroKoebMappe_(ss, String(f.v[RK.DATO - 1]), true);
  var r = gemFoto_(mappe, sku, d.billede, d.uploadId);
  f.ark.getRange(f.raekke, RK.FOTOS).setValue(true);
  return r;
}

// ======================================================================
//  LEGO-SORTERING (2.4.0)
//  Rene lister (aldrig udfyldt): ét regneark pr. sæt i CTS/Lego/Sorteringslister, navn "<setnr> <navn>",
//  fane "Liste": A Item No · B Beskrivelse (BrickLink) · C Antal · D Type (Del/Minifigur).
//  Pr. køb: regnearket "<købsdato> Sortering" i købsmappen/Sorteringslister, fane "Dele" (data fra række 2):
//  A SKU · B Item No · C Del · D Skal være · E Fundet · F ✓ · G Type · H Note. Et sæt kopieres ind første gang, der trykkes "Sortér dele".
//  Fotos af dele: samme mappe, navn <SKU>-<ITEMNO>-<DEL>.NN.jpg
// ======================================================================

var LG_LISTER_STANDARD_ID = '1PsC1QepXfrHJKbfdNQJYR9RGjY77y4IR', LG_START = 2, LG_KOL = 8;
var LG_OVERSKRIFT = ['SKU', 'Item No', 'Del (BrickLink)', 'Skal være', 'Fundet', '✓', 'Type', 'Note'];

function lgListeMappe_() {
  var id = PropertiesService.getScriptProperties().getProperty('LEGO_LISTER_ID') || LG_LISTER_STANDARD_ID;
  try { return DriveApp.getFolderById(id); } catch (e) { throw fejl_('Mappen CTS/Lego/Sorteringslister kan ikke åbnes.'); }
}
// setnr → {id, navn} for alle rene lister (navn starter med sætnummeret)
function lgListeOversigt_() {
  var res = {}, it = lgListeMappe_().getFilesByType(MimeType.GOOGLE_SHEETS);
  while (it.hasNext()) {
    var f = it.next(), m = /^(\d+(?:-\d+)?)\s+(.+)$/.exec(f.getName());
    if (m && !res[m[1]]) res[m[1]] = { id: f.getId(), navn: f.getName() };
  }
  return res;
}
function lgRenListe_(setnr, oversigt) {
  oversigt = oversigt || lgListeOversigt_();
  var nr = String(setnr).replace(/-1$/, ''), info = oversigt[nr] || oversigt[nr + '-1'];
  if (!info) return null;
  var ss = SpreadsheetApp.openById(info.id), sh = ss.getSheetByName('Liste') || ss.getSheets()[0];
  if (sh.getLastRow() < 2) return { id: info.id, navn: info.navn, raekker: [] };
  var v = sh.getRange(2, 1, sh.getLastRow() - 1, 4).getDisplayValues();
  return { id: info.id, navn: info.navn, raekker: v.filter(function (r) { return String(r[0]).trim(); }).map(function (r) {
    return { nr: String(r[0]).trim(), del: String(r[1]).trim(), skal: Number(r[2]) || 0, type: String(r[3]).trim() || 'Del' };
  }) };
}
function lgUnderMappe_(dato, opret) {
  var m = batchMappe_(dato, opret);
  if (!m) return null;
  var it = m.getFoldersByName('Sorteringslister');
  if (it.hasNext()) return it.next();
  return opret ? m.createFolder('Sorteringslister') : null;
}
function lgArk_(dato, opret) {
  var mappe = lgUnderMappe_(dato, opret);
  if (!mappe) return null;
  var navn = dato + ' Sortering', it = mappe.getFilesByName(navn), ss;
  if (it.hasNext()) ss = SpreadsheetApp.openById(it.next().getId());
  else {
    if (!opret) return null;
    ss = SpreadsheetApp.create(navn);
    DriveApp.getFileById(ss.getId()).moveTo(mappe);
    var sh0 = ss.getSheets()[0];
    sh0.setName('Dele');
    sh0.getRange(1, 1, 1, LG_KOL).setValues([LG_OVERSKRIFT]).setFontWeight('bold');
    sh0.setFrozenRows(1);
    sh0.getRange('A:B').setNumberFormat('@');
  }
  return { ss: ss, sh: ss.getSheetByName('Dele') || ss.getSheets()[0], mappe: mappe };
}
function lgRaekke_(r, vis, val) {
  return { r: r, sku: String(vis[0]).trim(), nr: String(vis[1]).trim(), del: String(vis[2]), skal: Number(val[3]) || 0,
    fundet: val[4] === '' ? null : Number(val[4]), ok: val[5] === true, type: String(vis[6] || 'Del'), note: String(vis[7]) };
}
function lgLaes_(sh) {
  var n = sh.getLastRow() - LG_START + 1;
  if (n < 1) return [];
  var rg = sh.getRange(LG_START, 1, n, LG_KOL), vis = rg.getDisplayValues(), val = rg.getValues(), res = [];
  for (var i = 0; i < n; i++) { var x = lgRaekke_(LG_START + i, vis[i], val[i]); if (x.sku) res.push(x); }
  return res;
}
function lgFotoNavn_(sku, nr, del) { return sku + '-' + retroRens_(nr) + '-' + retroRens_(del).slice(0, 30); }

function lgHent_(dato) {
  if (!dato) throw fejl_('Købsdato mangler.');
  var b = hentBatch_(dato), a = lgArk_(dato, false), dele = a ? lgLaes_(a.sh) : [];
  var t = a ? fotoTaelling_(a.mappe) : { antal: {} }, oversigt = lgListeOversigt_();
  dele.forEach(function (d) { d.antalFotos = t.antal[lgFotoNavn_(d.sku, d.nr, d.del)] || 0; });
  var p = a ? lgpLaes_(a.ss) : { poser: [], ops: {} };
  var saet = b.saet.map(function (s) {
    var nr = String(s.setnr).replace(/-1$/, '');
    return { sku: s.sku, setnr: s.setnr, navn: s.navn, sorteret: s.sorteret, komplet: s.komplet,
      harListe: !!(oversigt[nr] || oversigt[nr + '-1']), startet: dele.some(function (d) { return d.sku === s.sku; }), poser: !!p.ops[s.sku] };
  });
  return { dato: dato, saet: saet, dele: dele, poser: lgpUd_(p.poser), opsaet: lgpOpsUd_(p.ops), plan: a ? lgpPlan_(a.ss) : [] };
}
// d: {sku} – kopierer sættets rene liste ind i købets sorteringsark (kun første gang)
function lgStart_(d) {
  var f = findRaekke_(String(d.sku || '')), s = tilSaet_(f.r);
  if (s.lagerstatus === 'Solgt') throw fejl_('Sættet er solgt.');
  var liste = lgRenListe_(s.setnr);
  if (!liste || !liste.raekker.length) throw fejl_('Ingen sorteringsliste for ' + s.setnr + ' ' + s.navn + '. Kopiér listen fra BrickLink (List) og sæt den ind i samtalen med Claude.');
  var a = lgArk_(s.dato, true);
  if (!lgLaes_(a.sh).some(function (x) { return x.sku === s.sku; })) {
    var start = Math.max(a.sh.getLastRow() + 1, LG_START);
    var rk = liste.raekker.map(function (x) { return [s.sku, x.nr, x.del, x.skal, '', false, x.type, '']; });
    a.sh.getRange(start, 1, rk.length, 2).setNumberFormat('@');
    a.sh.getRange(start, 1, rk.length, LG_KOL).setValues(rk);
    a.sh.getRange(start, 6, rk.length, 1).insertCheckboxes();
    SpreadsheetApp.flush();
  }
  lgpPlanSikr_(a.ss, s.sku, liste);   // 2.10.0: antal pr. pose fra manualen, hvis listen har fanen "Poser"
  try { lgHentBilleder_(s.setnr, 40 * 1000); } catch (e) { /* billeder er ikke kritiske – tages i nat */ }
  return lgHent_(s.dato);
}
function lgFind_(sh, d) {
  var sku = String(d.sku || ''), nr = String(d.nr || '').trim(), del = String(d.del || ''), r = Number(d.r);
  function passer(x) { return x.sku === sku && x.nr === nr && x.del === del; }
  if (r >= LG_START && r <= sh.getLastRow()) {
    var rg = sh.getRange(r, 1, 1, LG_KOL), x = lgRaekke_(r, rg.getDisplayValues()[0], rg.getValues()[0]);
    if (passer(x)) return x;
  }
  var fund = lgLaes_(sh).filter(passer);
  if (fund.length !== 1) throw fejl_('Delen ' + nr + ' (' + del + ') i ' + sku + ' findes ikke i sorteringsarket.');
  return fund[0];
}
// d: {dato, r, sku, nr, del, fundet?, ok?, note?}
function lgGem_(d) {
  var a = lgArk_(String(d.dato || ''), false);
  if (!a) throw fejl_('Sorteringsarket for køb ' + d.dato + ' findes ikke.');
  var x = lgFind_(a.sh, d);
  if ((d.fundet !== undefined || d.ok !== undefined) && lgpPakkes_(a.ss, x.sku)) throw fejl_(LGP_PAKKES);
  if (d.fundet !== undefined) {
    var f = d.fundet === null || d.fundet === '' ? '' : Number(d.fundet);
    if (f !== '' && !(f >= 0 && Math.floor(f) === f)) throw fejl_('Fundet skal være et helt tal (0 eller mere).');
    a.sh.getRange(x.r, 5).setValue(f);
  }
  if (d.ok !== undefined) a.sh.getRange(x.r, 6).setValue(d.ok === true);
  if (d.note !== undefined) a.sh.getRange(x.r, 8).setNumberFormat('@').setValue(retroTekst_(d.note));
  SpreadsheetApp.flush();
  var rg = a.sh.getRange(x.r, 1, 1, LG_KOL), y = lgRaekke_(x.r, rg.getDisplayValues()[0], rg.getValues()[0]);
  return y;
}
// 2.5.3 "Alt i orden – kryds resten af": d {dato, sku}. Alle dele i sættet, der ikke er krydset af, får Fundet = Skal være og ✓.
// Allerede afkrydsede dele og noter røres ikke. Skrives i én omgang (kolonne E:F). Svar = hele købet (som lgHent).
function lgGemAlle_(d) {
  var dato = String(d.dato || ''), sku = String(d.sku || '');
  var a = lgArk_(dato, false);
  if (!a) throw fejl_('Sorteringsarket for køb ' + dato + ' findes ikke.');
  if (lgpPakkes_(a.ss, sku)) throw fejl_(LGP_PAKKES);
  var n = a.sh.getLastRow() - LG_START + 1;
  if (n < 1) throw fejl_('Sættet ' + sku + ' er ikke startet i sorteringen.');
  var rg = a.sh.getRange(LG_START, 1, n, LG_KOL), vis = rg.getDisplayValues(), val = rg.getValues();
  var ef = a.sh.getRange(LG_START, 5, n, 2), ny = ef.getValues(), fundet = 0, rettet = 0;
  for (var i = 0; i < n; i++) {
    var x = lgRaekke_(LG_START + i, vis[i], val[i]);
    if (x.sku !== sku) continue;
    fundet++;
    if (x.ok) continue;
    ny[i] = [x.skal, true]; rettet++;
  }
  if (!fundet) throw fejl_('Sættet ' + sku + ' er ikke startet i sorteringen.');
  if (rettet) { ef.setValues(ny); SpreadsheetApp.flush(); }
  return lgHent_(dato);
}
// Tekst til Noter: mangler (Skal − Fundet) + noter pr. del. Tomt Fundet = ikke talt (tæller ikke som mangel).
function lgNoteTekst_(dele) {
  var mangler = [], noter = [];
  dele.forEach(function (x) {
    var m = x.fundet === null ? 0 : x.skal - x.fundet;
    if (m > 0) mangler.push(m + ' x ' + x.del + ' (' + x.nr + ')');
    if (String(x.note).trim()) noter.push(x.del + ' (' + x.nr + '): ' + String(x.note).trim());
  });
  var t = [];
  if (mangler.length) t.push('Missing: ' + mangler.join(', '));
  if (noter.length) t.push(noter.join('; '));
  return { tekst: t.join('\n'), mangler: mangler.length };
}
// d: {sku, vis} – vis=true: kun forhåndsvisning. Ellers: Sorteret ✓, Komplet ✓ hvis intet mangler, tekst tilføjes Noter.
function lgFaerdig_(d) {
  var f = findRaekke_(String(d.sku || '')), s = tilSaet_(f.r), a = lgArk_(s.dato, false);
  if (!a) throw fejl_('Sættet er ikke startet i sorteringen.');
  var dele = lgLaes_(a.sh).filter(function (x) { return x.sku === s.sku; });
  if (!dele.length) throw fejl_('Sættet er ikke startet i sorteringen.');
  if (lgpPakkes_(a.ss, s.sku)) throw fejl_(LGP_PAKKES);
  var mangl = dele.filter(function (x) { return !x.ok; }).length;
  if (mangl) throw fejl_('Ikke alle dele er krydset af (' + mangl + ' tilbage).');
  var n = lgNoteTekst_(dele), komplet = n.mangler === 0;
  if (d.vis === true) return { sku: s.sku, tekst: n.tekst, komplet: komplet, mangler: n.mangler };
  return lgOverfoer_(f, s, n.tekst, komplet);
}
// Fælles for "Færdig – overfør": Indkøb Sorteret ✓, Komplet ✓ hvis intet mangler, teksten tilføjes Noter (eksisterende noter bevares)
function lgOverfoer_(f, s, tekst, komplet) {
  var n = { tekst: tekst };
  var gl = String(f.r.v[K.NOTER - 1] || ''), ny = gl;
  if (n.tekst && gl.indexOf(n.tekst) < 0) ny = gl ? gl + '\n' + n.tekst : n.tekst;
  f.ark.getRange(f.r.raekke, K.SORTERET).setValue(true);
  f.ark.getRange(f.r.raekke, K.KOMPLET).setValue(komplet);
  f.ark.getRange(f.r.raekke, K.NOTER).setValue(ny);
  SpreadsheetApp.flush();
  var res = tilSaet_(findRaekke_(s.sku).r), mappe = batchMappe_(s.dato, false);
  res.antalFotos = mappe ? (fotoTaelling_(mappe).antal[s.sku] || 0) : 0;
  return res;
}
// ---------- Pak i poser (2.9.0, Thomas 16-12) ----------
// Et bygget sæt skilles ad baglæns og pakkes i nummererede poser, der passer til vejledningen.
// Købets sorteringsark får to faner:
//  "Poser": A SKU · B Item No · C Del (BrickLink) · D Pose · E Antal – én række pr. del pr. pose.
//  "Poser opsætning": A SKU · B Antal poser · C Diverse-pose (✓) · D Løse dele (✓ = start med pose 1; ellers bygget = start med sidste pose).
//  "Poser plan" (2.10.0): A SKU · B Item No · C Del · D Pose · E Skal i posen – kopieret fra den rene listes fane "Poser", når sættet startes.
// Den rene liste kan have fanen "Poser" (talt op efter manualen): A Item No · B Beskrivelse · derefter kolonnerne "Pose 1".."Pose n" og evt. "Diverse".
// 2.11.0: poser, der åbnes sammen i manualen, er én pose med navn som i manualen: kolonnen "Pose 1+2" → pose "1+2".
// Planen er vejledende: der må lægges flere i en pose end planen siger (appen advarer), men aldrig mere end Skal være i alt.
// Pose = "1".."n" (eller "1+2"), "Diverse" (hvis valgt) eller "Monteret" (kun mærkatark – mærkaterne sidder på klodserne).
// Fundet i "Dele" = summen af delens poser; ✓ = alt fordelt. En del kan ikke fordeles mere end Skal være.
// Et sæt, der pakkes i poser, kan ikke samtidig tælles i den almindelige sortering (Fundet/✓ skrives kun herfra).
var LGP_FANE = 'Poser', LGP_OPS_FANE = 'Poser opsætning', LGP_PLAN_FANE = 'Poser plan', LGP_MAKS = 60;
var LGP_PAKKES = 'Sættet pakkes i poser – brug "Pak i poser".';
function lgpFaner_(ss, opret) {
  var p = ss.getSheetByName(LGP_FANE), o = ss.getSheetByName(LGP_OPS_FANE);
  if (opret && !p) {
    p = ss.insertSheet(LGP_FANE);
    p.getRange(1, 1, 1, 5).setValues([['SKU', 'Item No', 'Del (BrickLink)', 'Pose', 'Antal']]).setFontWeight('bold');
    p.setFrozenRows(1); p.getRange('A:D').setNumberFormat('@');
  }
  if (opret && !o) {
    o = ss.insertSheet(LGP_OPS_FANE);
    o.getRange(1, 1, 1, 4).setValues([['SKU', 'Antal poser', 'Diverse-pose', 'Løse dele']]).setFontWeight('bold');
    o.setFrozenRows(1); o.getRange('A:A').setNumberFormat('@');
  }
  return { p: p, o: o };
}
function lgpLaes_(ss) {
  var f = lgpFaner_(ss, false), poser = [], ops = {};
  if (f.p && f.p.getLastRow() >= 2) f.p.getRange(2, 1, f.p.getLastRow() - 1, 5).getDisplayValues().forEach(function (v, i) {
    if (String(v[0]).trim()) poser.push({ r: i + 2, sku: String(v[0]).trim(), nr: String(v[1]).trim(), del: String(v[2]), pose: String(v[3]).trim(), antal: Number(v[4]) || 0 });
  });
  if (f.o && f.o.getLastRow() >= 2) f.o.getRange(2, 1, f.o.getLastRow() - 1, 4).getValues().forEach(function (v, i) {
    var sku = String(v[0]).trim();
    if (sku) ops[sku] = { r: i + 2, antal: Number(v[1]) || 0, diverse: v[2] === true, loes: v[3] === true };
  });
  return { faner: f, poser: poser, ops: ops };
}
// ---- Plan: antal pr. pose efter manualen (2.10.0) ----
function lgpPlan_(ss) {
  var sh = ss.getSheetByName(LGP_PLAN_FANE);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 5).getDisplayValues().filter(function (v) { return String(v[0]).trim(); }).map(function (v) {
    return { sku: String(v[0]).trim(), nr: String(v[1]).trim(), del: String(v[2]), pose: String(v[3]).trim(), antal: Number(v[4]) || 0 };
  });
}
// Fanen "Poser" i den rene liste → [{nr, del, pose, antal}]. Findes den ikke: []. Passer den ikke med listen: fejl (så bruges den ikke).
function lgpPlanLaes_(vaerdier, raekker) {
  if (!vaerdier.length) return [];
  var kol = [], ud = [], sum = {};
  vaerdier[0].forEach(function (h, i) { var m = /^Pose (\d+(?:\+\d+)*)$/.exec(String(h).trim()); if (m) kol.push({ i: i, pose: m[1].split('+').map(Number).join('+') }); else if (String(h).trim() === 'Diverse') kol.push({ i: i, pose: 'Diverse' }); });
  vaerdier.slice(1).forEach(function (v) {
    var nr = String(v[0]).trim(), del = String(v[1]).trim();
    if (!nr) return;
    var i = raekker.findIndex(function (x) { return x.nr === nr && x.del === del; });
    if (i < 0) throw fejl_('Fanen Poser: ' + nr + ' (' + del + ') står ikke i listen.');
    kol.forEach(function (k) {
      var t = String(v[k.i] === undefined ? '' : v[k.i]).trim(); if (!t) return;
      var n = Number(t);
      if (!(n >= 0 && Math.floor(n) === n)) throw fejl_('Fanen Poser: ' + nr + ' har et ugyldigt antal.');
      if (!n) return;
      sum[i] = (sum[i] || 0) + n;
      if (sum[i] > raekker[i].skal) throw fejl_('Fanen Poser: ' + nr + ' (' + del + ') har flere end listen.');
      ud.push({ nr: nr, del: raekker[i].del, pose: k.pose, antal: n });
    });
  });
  return ud;
}
// Kopiér planen ind i købets sorteringsark (kun én gang pr. sæt). En plan må aldrig stoppe sorteringen: fejl → sættet pakkes uden plan.
function lgpPlanSikr_(ss, sku, liste) {
  try {
    if (!liste || !liste.id || lgpPlan_(ss).some(function (x) { return x.sku === sku; })) return;
    var kilde = SpreadsheetApp.openById(liste.id).getSheetByName(LGP_FANE);
    if (!kilde || kilde.getLastRow() < 2) return;
    var plan = lgpPlanLaes_(kilde.getRange(1, 1, kilde.getLastRow(), kilde.getLastColumn()).getDisplayValues(), liste.raekker);
    if (!plan.length) return;
    var sh = ss.getSheetByName(LGP_PLAN_FANE);
    if (!sh) {
      sh = ss.insertSheet(LGP_PLAN_FANE);
      sh.getRange(1, 1, 1, 5).setValues([['SKU', 'Item No', 'Del (BrickLink)', 'Pose', 'Skal i posen']]).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
    var start = Math.max(sh.getLastRow() + 1, 2);
    sh.getRange(start, 1, plan.length, 4).setNumberFormat('@');
    sh.getRange(start, 1, plan.length, 5).setValues(plan.map(function (x) { return [sku, x.nr, x.del, x.pose, x.antal]; }));
    SpreadsheetApp.flush();
  } catch (e) { console.warn('Poser plan ' + sku + ': ' + (e && e.message)); }
}
function lgpUd_(poser) { return poser.map(function (x) { return { sku: x.sku, nr: x.nr, del: x.del, pose: x.pose, antal: x.antal }; }); }
function lgpOpsUd_(ops) { var u = {}; Object.keys(ops).forEach(function (k) { u[k] = { antal: ops[k].antal, diverse: ops[k].diverse, loes: ops[k].loes }; }); return u; }
function lgpPakkes_(ss, sku) { var o = ss.getSheetByName(LGP_OPS_FANE); return !!o && !!lgpLaes_(ss).ops[sku]; }
function lgpErMaerkat_(d) { return /sticker sheet/i.test(String(d.del)) || /stk\d*$/i.test(String(d.nr)); }
function lgpSamme_(x, d) { return x.sku === d.sku && x.nr === d.nr && x.del === d.del; }
// Poserne i fast orden: 1..n, Diverse, Monteret
function lgpOrden_(pose) { return pose === 'Diverse' ? 1000 : pose === 'Monteret' ? 1001 : parseInt(pose, 10) || 999; }
// Højeste nummer i en pose ("37+38+39" → 39; Diverse/Monteret → 0)
function lgpHoej_(pose) { return /^\d+(\+\d+)*$/.test(pose) ? Math.max.apply(null, String(pose).split('+').map(Number)) : 0; }
// Poser, der åbnes sammen efter planen: { "1": "1+2", "2": "1+2" }
function lgpGrupper_(plan, sku) {
  var g = {};
  plan.forEach(function (x) { if (x.sku === sku && x.pose.indexOf('+') > 0) x.pose.split('+').forEach(function (n) { g[n] = x.pose; }); });
  return g;
}
function lgpGyldig_(pose, ops, del, grupper) {
  if (pose === 'Monteret') return lgpErMaerkat_(del);
  if (pose === 'Diverse') return ops.diverse;
  if (pose.indexOf('+') > 0) return Object.keys(grupper).some(function (n) { return grupper[n] === pose; });
  var n = Number(pose);
  return /^\d+$/.test(pose) && n >= 1 && n <= ops.antal && !grupper[pose];
}
// Dele (kopier) med Fundet = summen af poserne (null = intet lagt i poser endnu) og ✓ = alt fordelt
function lgpSummer_(dele, poser) {
  return dele.map(function (x) {
    var sum = 0, har = false;
    poser.forEach(function (p) { if (lgpSamme_(p, x)) { sum += p.antal; har = true; } });
    return Object.assign({}, x, { fundet: har ? sum : null, ok: sum === x.skal });
  });
}
// Indhold pr. pose (til "Vis pose" og Færdig)
function lgpIndhold_(dele, poser, sku) {
  var res = {}, type = {};
  dele.forEach(function (x) { type[x.nr + '|' + x.del] = x.type; });
  poser.filter(function (p) { return p.sku === sku && p.antal > 0; }).forEach(function (p) {
    var b = res[p.pose] = res[p.pose] || { pose: p.pose, stk: 0, dele: [] };
    b.stk += p.antal; b.dele.push({ nr: p.nr, del: p.del, antal: p.antal, type: type[p.nr + '|' + p.del] || 'Del' });
  });
  return Object.keys(res).map(function (k) { return res[k]; }).sort(function (a, b) { return lgpOrden_(a.pose) - lgpOrden_(b.pose); });
}
// Tekst til Noter: Missing + del-noter (som sorteringen) + linjen om poserne
function lgpTekst_(dele, ops, grupper) {
  var n = lgNoteTekst_(dele), t = n.tekst ? [n.tekst] : [];
  var sammen = Object.keys(grupper).length, fysiske = ops.antal - sammen + Object.keys(grupper).filter(function (n) { return grupper[n].split('+')[0] === n; }).length;
  t.push((sammen ? 'Packed in ' + fysiske + ' bags, numbered 1–' : 'Packed in numbered bags 1–') + ops.antal + ' matching the instructions' + (sammen ? ' (bags opened together share one bag)' : '') + (ops.diverse ? ' (+ misc bag)' : ''));
  return { tekst: t.join('\n'), mangler: n.mangler };
}

// d: {dato, sku, antal, diverse, loes?} – vælg/ret antal poser. Sættet skal være startet i sorteringen.
// Har sættet en plan, bruges mindst planens antal poser (og Diverse, hvis planen har den).
function lgPoseOpsaet_(d) {
  var dato = String(d.dato || ''), sku = String(d.sku || ''), antal = Number(d.antal), diverse = d.diverse === true;
  if (!(antal >= 1 && antal <= LGP_MAKS && Math.floor(antal) === antal)) throw fejl_('Antal poser skal være et helt tal fra 1 til ' + LGP_MAKS + '.');
  var a = lgArk_(dato, false);
  if (!a || !lgLaes_(a.sh).some(function (x) { return x.sku === sku; })) throw fejl_('Sættet ' + sku + ' er ikke startet i sorteringen.');
  var L = lgpLaes_(a.ss), gl = L.ops[sku];
  if (!gl) { try { lgpPlanSikr_(a.ss, sku, lgRenListe_(tilSaet_(findRaekke_(sku).r).setnr)); } catch (e) { /* uden plan */ } }   // sæt startet før planen fandtes
  lgpPlan_(a.ss).forEach(function (x) {
    if (x.sku !== sku) return;
    if (x.pose === 'Diverse') diverse = true; else antal = Math.max(antal, lgpHoej_(x.pose));
  });
  var loes = typeof d.loes === 'boolean' ? d.loes : !!(gl && gl.loes);
  var brugt = L.poser.filter(function (p) { return p.sku === sku && p.antal > 0; });
  brugt.forEach(function (p) {
    if (lgpHoej_(p.pose) > antal) throw fejl_('Pose ' + p.pose + ' har allerede dele – tøm den først.');
    if (p.pose === 'Diverse' && !diverse) throw fejl_('Diverse-posen har allerede dele – tøm den først.');
  });
  var f = lgpFaner_(a.ss, true);
  if (d.loes !== undefined) f.o.getRange(1, 4).setValue('Løse dele').setFontWeight('bold');   // ark fra 2.9.0 har kun tre kolonner
  if (gl) f.o.getRange(gl.r, 2, 1, 3).setValues([[antal, diverse, loes]]);
  else {
    var r = Math.max(f.o.getLastRow() + 1, 2);
    f.o.getRange(r, 1).setNumberFormat('@').setValue(sku);
    f.o.getRange(r, 2, 1, 3).setValues([[antal, diverse, loes]]);
    f.o.getRange(r, 3, 1, 2).insertCheckboxes();
    lgpSkrivDele_(a, sku, L.poser);   // Fundet/✓ følger poserne fra start (nulstiller en tidligere optælling)
  }
  SpreadsheetApp.flush();
  return lgHent_(dato);
}
// Skriv Fundet (E) og ✓ (F) i "Dele" for alle sættets dele ud fra poserne. alleOk: ✓ på alle (ved Færdig).
function lgpSkrivDele_(a, sku, poser, alleOk) {
  var n = a.sh.getLastRow() - LG_START + 1;
  if (n < 1) return;
  var rg = a.sh.getRange(LG_START, 1, n, LG_KOL), vis = rg.getDisplayValues(), val = rg.getValues();
  var ef = a.sh.getRange(LG_START, 5, n, 2), ny = ef.getValues();
  for (var i = 0; i < n; i++) {
    var x = lgRaekke_(LG_START + i, vis[i], val[i]);
    if (x.sku !== sku) continue;
    var y = lgpSummer_([x], poser)[0];
    ny[i] = [y.fundet === null ? '' : y.fundet, alleOk ? true : y.ok];
  }
  ef.setValues(ny);
}
// d: {dato, sku, r?, nr, del, pose, antal} – antal = hvor mange af delen der ligger i posen (absolut tal, så genforsøg er sikre)
function lgPose_(d) {
  var a = lgArk_(String(d.dato || ''), false);
  if (!a) throw fejl_('Sorteringsarket for køb ' + d.dato + ' findes ikke.');
  var x = lgFind_(a.sh, d), L = lgpLaes_(a.ss), ops = L.ops[x.sku], pose = String(d.pose || '').trim(), antal = Number(d.antal);
  if (!ops) throw fejl_('Vælg først antal poser for ' + x.sku + '.');
  if (!lgpGyldig_(pose, ops, x, lgpGrupper_(lgpPlan_(a.ss), x.sku))) throw fejl_(pose === 'Monteret' ? 'Kun mærkatark kan markeres som monteret.' : 'Posen "' + pose + '" findes ikke for ' + x.sku + '.');
  if (!(antal >= 0 && Math.floor(antal) === antal)) throw fejl_('Antal skal være et helt tal (0 eller mere).');
  var mine = L.poser.filter(function (p) { return lgpSamme_(p, x); }), her = mine.filter(function (p) { return p.pose === pose; });
  var andre = mine.reduce(function (s, p) { return s + (p.pose === pose ? 0 : p.antal); }, 0);
  if (andre + antal > x.skal) throw fejl_(x.del + ' (' + x.nr + '): kun ' + Math.max(0, x.skal - andre) + ' tilbage at lægge i pose ' + pose + ' (skal være ' + x.skal + ').');
  var p = L.faner.p || lgpFaner_(a.ss, true).p;
  // Dubletter af samme del+pose (bør ikke ske) lægges sammen i den første række
  for (var i = her.length - 1; i >= 1; i--) p.deleteRow(her[i].r);
  if (her.length && antal === 0) p.deleteRow(her[0].r);
  else if (her.length) p.getRange(her[0].r, 5).setValue(antal);
  else if (antal > 0) {
    var r = Math.max(p.getLastRow() + 1, 2);
    p.getRange(r, 1, 1, 4).setNumberFormat('@');
    p.getRange(r, 1, 1, 5).setValues([[x.sku, x.nr, x.del, pose, antal]]);
  }
  var nye = mine.filter(function (q) { return q.pose !== pose; }).concat(antal > 0 ? [{ sku: x.sku, nr: x.nr, del: x.del, pose: pose, antal: antal }] : []);
  var y = lgpSummer_([x], nye)[0];
  a.sh.getRange(x.r, 5, 1, 2).setValues([[y.fundet === null ? '' : y.fundet, y.ok]]);
  SpreadsheetApp.flush();
  var rg = a.sh.getRange(x.r, 1, 1, LG_KOL);
  return { del: lgRaekke_(x.r, rg.getDisplayValues()[0], rg.getValues()[0]), poser: lgpUd_(nye) };
}
// d: {sku, vis} – "Færdig – tjek mod listen". vis=true: kun visning (ikke lagt i pose + indhold pr. pose + tekst til Noter).
// Ellers: Fundet = summen og ✓ på alle sættets dele i "Dele"; Indkøb Sorteret ✓, Komplet ✓ hvis intet mangler, tekst i Noter.
function lgPoseFaerdig_(d) {
  var f = findRaekke_(String(d.sku || '')), s = tilSaet_(f.r), a = lgArk_(s.dato, false);
  if (!a) throw fejl_('Sættet er ikke startet i sorteringen.');
  var L = lgpLaes_(a.ss), ops = L.ops[s.sku];
  if (!ops) throw fejl_('Sættet pakkes ikke i poser.');
  var raa = lgLaes_(a.sh).filter(function (x) { return x.sku === s.sku; });
  if (!raa.length) throw fejl_('Sættet er ikke startet i sorteringen.');
  var poser = L.poser.filter(function (p) { return p.sku === s.sku; });
  var dele = lgpSummer_(raa, poser).map(function (x) { if (x.fundet === null) x.fundet = 0; return x; });
  var t = lgpTekst_(dele, ops, lgpGrupper_(lgpPlan_(a.ss), s.sku)), komplet = t.mangler === 0;
  if (d.vis === true) {
    var ikke = dele.filter(function (x) { return x.skal - x.fundet > 0; }).map(function (x) { return { nr: x.nr, del: x.del, mangler: x.skal - x.fundet, type: x.type }; });
    return { sku: s.sku, tekst: t.tekst, komplet: komplet, mangler: t.mangler, ikkeLagt: ikke, poser: lgpIndhold_(raa, poser, s.sku), antal: ops.antal, diverse: ops.diverse };
  }
  lgpSkrivDele_(a, s.sku, poser, true);
  SpreadsheetApp.flush();
  return lgOverfoer_(f, s, t.tekst, komplet);
}
// d: {sku, nr, del, billede, uploadId}
// ---------- Billeder af dele (2.5.0) ----------
// Fælles mappe CTS/Lego/Sorteringslister/Billeder af dele: ét billede pr. del og farve, navn "<item no>-<BL farve-id>.<ext>",
// minifigurer "<nr>-MN.<ext>". Kilde-adressen (Rebrickable, kort form fx "parts/elements/306901.jpg") skriver Claude i kolonne F i de rene lister; maskinrummet henter
// kun de billeder, der mangler (hver nat sammen med noterne, når et sæt startes i sorteringen, og via menuen).
var LG_BILLED_MAPPE = 'Billeder af dele', LG_BILLED_KILDE = 'https://cdn.rebrickable.com/media/';
function lgBilledMappe_() {
  var rod = lgListeMappe_(), it = rod.getFoldersByName(LG_BILLED_MAPPE);
  return it.hasNext() ? it.next() : rod.createFolder(LG_BILLED_MAPPE);
}
function lgBilledNavn_(nr, type, farveId) {
  return String(nr).replace(/\(inv\)$/i, '').trim() + '-' + (type === 'Minifigur' ? 'MN' : String(farveId === '' || farveId == null ? 0 : farveId));
}
// Er bytes et rigtigt billede? (JPEG, PNG, GIF eller WEBP) – Rebrickable kan sende en "Not Found"-side med status 200 (20-11)
function lgErBillede_(b) {
  if (!b || b.length < 12) return false;
  var x = function (i) { return (b[i] + 256) % 256; };
  return (x(0) === 0xFF && x(1) === 0xD8) || (x(0) === 0x89 && x(1) === 0x50 && x(2) === 0x4E && x(3) === 0x47) ||
    (x(0) === 0x47 && x(1) === 0x49 && x(2) === 0x46) || (x(0) === 0x52 && x(1) === 0x49 && x(2) === 0x46 && x(3) === 0x46 && x(8) === 0x57);
}
// navn → fil. Rydder samtidig op (2.5.1): dubletter og filer, der ikke er billeder, lægges i papirkurven.
function lgBilledFiler_(mappe, ryd) {
  var res = {}, it = mappe.getFiles();
  while (it.hasNext()) {
    var f = it.next(), n = f.getName().replace(/\.[a-z]+$/i, '');
    if (res[n]) { if (ryd) { f.setTrashed(true); ryd.dubletter++; } continue; }
    if (ryd && f.getSize() < 2000 && !lgErBillede_(f.getBlob().getBytes())) { f.setTrashed(true); ryd.fejlbilleder++; continue; }
    res[n] = f;
  }
  return res;
}
// setnr: kun dette sæt (ellers alle rene lister). Stopper pænt før Googles tidsgrænse; resten tages næste gang.
// Kun én kørsel ad gangen (2.5.1) – to samtidige kørsler gav dubletter 20-11.
function lgHentBilleder_(setnr, maxMs, fremdrift) {
  var props = PropertiesService.getScriptProperties(), igang = Number(props.getProperty('LG_BILLEDER_IGANG')) || 0;
  if (Date.now() - igang < 6 * 60 * 1000) return { hentet: 0, mangler: 0, fejl: [], dubletter: 0, fejlbilleder: 0, optaget: true };
  props.setProperty('LG_BILLEDER_IGANG', String(Date.now()));
  try { return lgHentBillederKoer_(setnr, maxMs, fremdrift); } finally { props.deleteProperty('LG_BILLEDER_IGANG'); }
}
function lgHentBillederKoer_(setnr, maxMs, fremdrift) {
  var vis = fremdrift || function () {};
  vis('Rydder op og finder manglende billeder …');
  var ryd = { dubletter: 0, fejlbilleder: 0 };
  var start = Date.now(), mappe = lgBilledMappe_(), findes = lgBilledFiler_(mappe, ryd), oversigt = lgListeOversigt_(), mangler = [], set = {};
  Object.keys(oversigt).forEach(function (nr) {
    if (setnr && nr !== String(setnr).replace(/-1$/, '')) return;
    var ss = SpreadsheetApp.openById(oversigt[nr].id), sh = ss.getSheetByName('Liste') || ss.getSheets()[0];
    if (sh.getLastRow() < 2 || sh.getLastColumn() < 6) return;
    sh.getRange(2, 1, sh.getLastRow() - 1, 6).getDisplayValues().forEach(function (r) {
      var url = String(r[5]).trim(), navn = lgBilledNavn_(r[0], String(r[3]).trim(), String(r[4]).trim());
      if (url && !/^https:\/\//.test(url)) url = LG_BILLED_KILDE + url.replace(/^\/+/, '');   // kort form: "parts/elements/306901.jpg"
      if (!/^https:\/\//.test(url) || !String(r[0]).trim() || findes[navn] || set[navn]) return;
      set[navn] = true; mangler.push({ navn: navn, url: url });
    });
  });
  if (!setnr) {   // 2.12.0: også billeder til fanen "Løse dele"
    var ldSh = SpreadsheetApp.getActive().getSheetByName(LD_FANE);
    (ldSh ? ldLaes_(ldSh) : []).forEach(function (x) {
      var url = x.billede, navn = lgBilledNavn_(x.nr, x.type, x.farveId);
      if (url && !/^https:\/\//.test(url)) url = LG_BILLED_KILDE + url.replace(/^\/+/, '');
      if (!/^https:\/\//.test(url) || findes[navn] || set[navn]) return;
      set[navn] = true; mangler.push({ navn: navn, url: url });
    });
  }
  var hentet = 0, fejl = [];
  if (!mangler.length) vis('Ingen billeder mangler.');
  for (var i = 0; i < mangler.length; i += 25) {
    if (Date.now() - start > (maxMs || 4.5 * 60 * 1000)) break;
    vis('Henter billeder af dele: ' + i + ' af ' + mangler.length + ' …');
    var bid = mangler.slice(i, i + 25);
    var svar = UrlFetchApp.fetchAll(bid.map(function (m) { return { url: m.url, muteHttpExceptions: true }; }));
    svar.forEach(function (r, j) {
      if (r.getResponseCode() !== 200) { fejl.push(bid[j].navn + ' (' + r.getResponseCode() + ')'); return; }
      var blob = r.getBlob();
      if (!lgErBillede_(blob.getBytes())) { fejl.push(bid[j].navn + ' (ikke et billede)'); return; }
      var ext = (/\.(png|jpe?g|gif|webp)(\?|$)/i.exec(bid[j].url) || [0, 'jpg'])[1].toLowerCase();
      mappe.createFile(blob.setName(bid[j].navn + '.' + ext)); hentet++;
    });
  }
  return { hentet: hentet, mangler: Math.max(0, mangler.length - hentet - fejl.length), fejl: fejl, dubletter: ryd.dubletter, fejlbilleder: ryd.fejlbilleder };
}
// Menu (2.5.2): små beskeder nederst til højre undervejs og til sidst – ingen OK-boks
function lgHentBillederMenu() {
  var ss = SpreadsheetApp.getActive(), titel = 'Billeder af dele';
  var r = lgHentBilleder_(null, null, function (t) { ss.toast(t, titel, 60); });
  if (r.optaget) { ss.toast('Maskinrummet henter allerede billeder lige nu. Prøv igen om et par minutter.', titel, 30); return; }
  var dele = ['Færdig: ' + r.hentet + ' hentet'];
  if (r.mangler) dele.push(r.mangler + ' mangler (tages i nat eller næste gang)');
  if (r.dubletter || r.fejlbilleder) dele.push('ryddet ' + r.dubletter + ' dubletter og ' + r.fejlbilleder + ' fejlbilleder');
  if (r.fejl.length) dele.push(r.fejl.length + ' kunne ikke hentes (' + r.fejl.slice(0, 5).join(', ') + ')');
  ss.toast(dele.join(' · '), titel, 30);
}
// Til appen: d.navne = ["3004-11", ...] → { "3004-11": "data:image/png;base64,..." } for dem, der findes (højst 60 pr. kald)
function lgBilleder_(d) {
  var navne = (d.navne || []).slice(0, 60).map(String), filer = lgBilledFiler_(lgBilledMappe_()), res = {};
  navne.forEach(function (n) {
    var f = filer[n]; if (!f) return;
    var b = f.getBlob(); res[n] = 'data:' + (b.getContentType() || 'image/jpeg') + ';base64,' + Utilities.base64Encode(b.getBytes());
  });
  return { billeder: res };
}

// ---------- Løse dele (2.12.0, Thomas 25-12) ----------
// Fanen "Løse dele" i cts-app: A Køb · B Delnr. (BrickLink) · C Navn · D Farve (BrickLink) · E Type (Del/Minifigur) · F Antal · G Stand (1–10) ·
// H Placering · I Note · J Farve-id (BrickLink) · K Billede (Rebrickable). Data fra række 3. Én linje pr. køb + del + farve + type + stand.
// Fanen "Løse dele log": A Dato · B Køb · C Delnr. · D Navn · E Farve · F Antal · G Til sæt (SKU) · H Note · I Id – dele flyttet til et sæt.
var LD_FANE = 'Løse dele', LD_LOG = 'Løse dele log', LD_START = 3, LD_KOL = 11, LD_STAND = 8;

function ldRaekke_(r, vis, val) {
  return { r: r, koeb: String(vis[0]).trim(), nr: String(vis[1]).trim(), navn: String(vis[2]).trim(), farve: String(vis[3]).trim(), type: String(vis[4]).trim() || 'Del',
    antal: Number(val[5]) || 0, stand: Number(val[6]) || LD_STAND, placering: String(vis[7]), note: String(vis[8]), farveId: val[9] === '' ? '' : Number(val[9]), billede: String(vis[10]).trim() };
}
function ldLaes_(sh) {
  var n = sh.getLastRow() - LD_START + 1;
  if (n < 1) return [];
  var rg = sh.getRange(LD_START, 1, n, LD_KOL), vis = rg.getDisplayValues(), val = rg.getValues(), res = [];
  for (var i = 0; i < n; i++) { var x = ldRaekke_(LD_START + i, vis[i], val[i]); if (x.nr) res.push(x); }
  return res;
}
function ldHent_() { return { dele: ldLaes_(ark_(LD_FANE)) }; }
function ldSamme_(x, d, stand) {
  return x.koeb === String(d.koeb || '').trim() && x.nr === String(d.nr || '').trim() && x.farve === String(d.farve || '').trim() && x.type === (d.type === 'Minifigur' ? 'Minifigur' : 'Del') && x.stand === stand;
}
function ldStand_(v) {
  var n = v === undefined || v === null || v === '' ? LD_STAND : Number(v);
  if (!(n >= 1 && n <= 10 && Math.floor(n) === n)) throw fejl_('Stand skal være et helt tal fra 1 til 10.');
  return n;
}
// d: {koeb, nr, navn, farve, type, stand, farveId, billede, antal?, placering?, note?, nyStand?} – antal er det nye antal (ikke en forskel), så et gentaget kald gør ingen skade.
function ldGem_(d) {
  var sh = ark_(LD_FANE), nr = String(d.nr || '').trim(), stand = ldStand_(d.stand), type = d.type === 'Minifigur' ? 'Minifigur' : 'Del';
  if (!nr) throw fejl_('Delnummer mangler.');
  if (!String(d.koeb || '').trim()) throw fejl_('Vælg hvilket køb delen kommer fra.');
  if (type === 'Del' && !String(d.farve || '').trim()) throw fejl_('Vælg en farve.');
  var antal = d.antal === undefined ? undefined : Number(d.antal);
  if (antal !== undefined && !(antal >= 0 && Math.floor(antal) === antal)) throw fejl_('Antal skal være et helt tal (0 eller mere).');
  var alle = ldLaes_(sh), x = alle.filter(function (y) { return ldSamme_(y, d, stand); })[0];
  if (d.nyStand !== undefined) {
    var ny = ldStand_(d.nyStand), maal = alle.filter(function (y) { return ldSamme_(y, d, ny); })[0];
    if (!x && maal) return ldHent_();   // allerede flyttet (gentaget kald)
    if (!x) throw fejl_('Delen ' + nr + ' findes ikke i Løse dele.');
    if (ny !== stand) {
      if (maal) {   // samme del findes med den stand: læg sammen
        sh.getRange(maal.r, 6).setValue(maal.antal + x.antal);
        sh.deleteRow(x.r);
      } else sh.getRange(x.r, 7).setValue(ny);
      SpreadsheetApp.flush();
    }
    return ldHent_();
  }
  if (!x) {
    var r = Math.max(sh.getLastRow() + 1, LD_START);
    if (r > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
    sh.getRange(r, 1, 1, 5).setNumberFormat('@'); sh.getRange(r, 8, 1, 2).setNumberFormat('@');
    sh.getRange(r, 1, 1, LD_KOL).setValues([[String(d.koeb).trim(), nr, retroTekst_(d.navn), retroTekst_(d.farve), type, antal || 0, stand,
      retroTekst_(d.placering), retroTekst_(d.note), d.farveId === undefined || d.farveId === null ? '' : d.farveId, retroTekst_(d.billede)]]);
  } else {
    if (antal !== undefined) sh.getRange(x.r, 6).setValue(antal);
    if (d.placering !== undefined) sh.getRange(x.r, 8).setNumberFormat('@').setValue(retroTekst_(d.placering));
    if (d.note !== undefined) sh.getRange(x.r, 9).setNumberFormat('@').setValue(retroTekst_(d.note));
  }
  SpreadsheetApp.flush();
  return ldHent_();
}
// Hører den løse del til denne linje i sorteringslisten? Samme nummer og farve (BrickLink-navnet i listen starter med farven). Figurer: samme nummer.
function ldPasser_(x, del) {
  if (x.nr.toLowerCase() !== del.nr.toLowerCase() || x.type !== del.type) return false;
  return x.type === 'Minifigur' || (!!x.farve && del.del.indexOf(x.farve + ' ') === 0);
}
// "Brug fra lager": d {id, dato, r, sku, nr, del, antal, vare: {koeb, nr, farve, type, stand}} – lager −antal, Fundet +antal, linje i loggen. Samme id tæller kun én gang.
function ldBrug_(d) {
  var sh = ark_(LD_FANE), log = ark_(LD_LOG), id = String(d.id || ''), antal = Number(d.antal), v = d.vare || {};
  if (!id) throw fejl_('Id mangler.');
  var a = lgArk_(String(d.dato || ''), false);
  if (!a) throw fejl_('Sorteringsarket for køb ' + d.dato + ' findes ikke.');
  var x = lgFind_(a.sh, d), n = log.getLastRow() - LD_START + 1;
  if (n > 0 && log.getRange(LD_START, 9, n, 1).getDisplayValues().some(function (r) { return r[0] === id; })) return { del: x, dele: ldLaes_(sh), gentaget: true };
  if (!(antal >= 1 && Math.floor(antal) === antal)) throw fejl_('Antal skal være et helt tal (1 eller mere).');
  if (lgpPakkes_(a.ss, x.sku)) throw fejl_(LGP_PAKKES);
  var vare = ldLaes_(sh).filter(function (y) { return ldSamme_(y, v, ldStand_(v.stand)); })[0];
  if (!vare || vare.antal < antal) throw fejl_('Der er kun ' + (vare ? vare.antal : 0) + ' stk. ' + x.del + ' (' + x.nr + ') på lager.');
  if (!ldPasser_(vare, x)) throw fejl_('Delen på lager passer ikke til ' + x.del + ' (' + x.nr + ').');
  var fundet = x.fundet || 0;
  if (fundet + antal > x.skal) throw fejl_(x.del + ' (' + x.nr + '): der mangler kun ' + Math.max(0, x.skal - fundet) + '.');
  sh.getRange(vare.r, 6).setValue(vare.antal - antal);
  a.sh.getRange(x.r, 5).setValue(fundet + antal);
  var r = Math.max(log.getLastRow() + 1, LD_START);
  if (r > log.getMaxRows()) log.insertRowsAfter(log.getMaxRows(), 200);
  log.getRange(r, 1, 1, 5).setNumberFormat('@'); log.getRange(r, 7, 1, 3).setNumberFormat('@');
  log.getRange(r, 1, 1, 9).setValues([[Utilities.formatDate(new Date(), 'Europe/Copenhagen', 'dd-MM-yyyy'), vare.koeb, vare.nr, vare.navn, vare.farve, antal, x.sku, 'Stand ' + vare.stand, id]]);
  SpreadsheetApp.flush();
  x.fundet = fundet + antal;
  return { del: x, dele: ldLaes_(sh) };
}

function lgUploadFoto_(d) {
  if (!d.billede) throw fejl_('Intet billede.');
  var f = findRaekke_(String(d.sku || '')), s = tilSaet_(f.r), a = lgArk_(s.dato, false);
  if (!a) throw fejl_('Sættet er ikke startet i sorteringen.');
  lgFind_(a.sh, d);
  var r = gemFoto_(a.mappe, lgFotoNavn_(s.sku, String(d.nr || ''), String(d.del || '')), d.billede, d.uploadId);
  r.sku = s.sku; r.nr = String(d.nr || ''); r.del = String(d.del || '');
  return r;
}
