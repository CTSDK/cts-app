// Data og synkronisering.
//  - Lokal kopi (fra sidste gang der var net): sæt-database, egne salgspriser, lager, indkøbslog.
//  - Udbakke: alt hvad der laves (nyt køb, klargøring, fotos) gemmes først på telefonen og
//    sendes derefter i rækkefølge. Uden net venter det og sendes automatisk senere.
//  - Det, appen viser, er den lokale kopi + det der venter i udbakken.
(function (rod) {
  'use strict';

  var B = rod.Beregn, Api = rod.Api, Lokal = rod.Lokal;
  var kopi = { db: null, salg: {}, lager: [], log: {}, hentet: 0, kurs: {}, nyt: [] };
  var listings = { saet: {}, doc: {} }; // sku → {titel, zustand, beskrivelse}; dato → dokument-url
  var udbakke = [];
  var lyttere = [], haendelser = [];
  var status = { online: navigator.onLine, sender: false, henter: false, fejl: '' };
  var sendteFotos = {}; // sku → [{thumb, navn}] for fotos sendt i denne session
  // Retro Design: lokal kopi af de køb/ting, telefonen kender, og kendte mærker (producent → kode)
  function nyRetro() { return { ting: [], log: {}, maerker: [] }; }
  var retro = nyRetro();
  // Playmobil (under Retro): lokal kopi af arket "Playmobil alle sæt"
  var pm = { dele: [], fotos: {}, navne: {}, hentet: 0 };
  // Lego-sortering: købsdato → { saet, dele, hentet } (kopi af købets sorteringsark)
  var lg = {};
  // Løse dele (v46): kopi af fanen "Løse dele" + delkatalog (Rebrickable) til søgning efter nye dele
  var ld = { dele: [], hentet: 0 }, katalog = null, katalogIgang = null, KATALOG = 'katalog/dele-v1.json';
  // Billeder af Lego-dele: navn (fx 3004-11) → data-URL, gemt på enheden (v27)
  var lgb = {}, lgbForsoegt = {}, lgbIgang = false, lgbKoe = [];

  function fyr() { lyttere.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } }); }
  function haendelse(type, info) { haendelser.forEach(function (fn) { try { fn(type, info); } catch (e) { console.error(e); } }); }

  async function start() {
    try {
      var v = await Promise.all(['db', 'salg', 'lager', 'log', 'hentet', 'kurs', 'nyt'].map(function (k) { return Lokal.hent(k); }));
      kopi.db = v[0] || null; kopi.salg = v[1] || {}; kopi.lager = v[2] || []; kopi.log = v[3] || {}; kopi.hentet = v[4] || 0; kopi.kurs = v[5] || {}; kopi.nyt = v[6] || [];
      listings = (await Lokal.hent('listings')) || { saet: {}, doc: {} };
      retro = (await Lokal.hent('retro')) || nyRetro();
      pm = (await Lokal.hent('pm')) || pm;
      lg = (await Lokal.hent('lg')) || {};
      lgb = (await Lokal.hent('lgb')) || {};
      ld = (await Lokal.hent('ld')) || ld;
      udbakke = (await Lokal.udbakke.alle()) || [];
      udbakke.forEach(function (p) { if (p.status === 'sender') p.status = 'venter'; });
    } catch (e) { status.fejl = 'Lokal lagring virker ikke: ' + e.message; }
    fyr();
    koer();
    hentAlt();
  }

  // ---------------- Visning: kopi + ventende ----------------
  function lokaleRaekker(d, meta) {
    var nr = d.saet.map(function (s) { return String(s.setnr); });
    var skuer = B.skuer(d.dato, nr);
    var kp = B.koebspriser(Number(d.pris), d.saet.map(function (s) { return Number(s.vaerdi); }));
    return d.saet.map(function (s, i) {
      return {
        sku: skuer[i], dato: String(d.dato), setnr: nr[i], navn: (meta && meta.navne && meta.navne[i]) || nr[i],
        vaerdi: Number(s.vaerdi), koebspris: Math.round(kp[i] * 100) / 100, ovp: !!s.ovp, kilde: s.kilde,
        sorteret: false, fotos: false, klar: false, stand: '', platform: '', lagerstatus: '', noter: '',
        vejledning: false, komplet: false, antalFotos: 0, lokal: true
      };
    });
  }

  function anvend(raekker, poster) {
    var res = raekker.map(function (r) { return Object.assign({}, r, { ventendeFotos: 0, ikkeSendteFotos: 0, ventende: false }); });
    var idx = {}; res.forEach(function (r) { idx[r.sku] = r; });
    poster.forEach(function (p) {
      if (p.type === 'opretBatch') {
        if (res.some(function (r) { return r.dato === String(p.data.dato); })) return;
        var nye = lokaleRaekker(p.data, p.meta);
        nye.forEach(function (r) { r.ventende = true; idx[r.sku] = r; });
        res = nye.concat(res);
      } else if (p.type === 'gemKlargoering') {
        var r = idx[p.data.sku]; if (!r) return;
        ['sorteret', 'klar', 'stand', 'platform', 'noter', 'vejledning', 'komplet'].forEach(function (k) { r[k] = p.data[k]; });
        if (r.lagerstatus !== 'Solgt') r.lagerstatus = r.klar ? 'På lager' : '';
        r.ventende = true;
      } else if (p.type === 'uploadFoto') {
        var f = idx[p.data.sku]; if (!f) return;
        if (p.status === 'kladde') { f.ikkeSendteFotos = (f.ikkeSendteFotos || 0) + 1; return; }
        f.fotos = true; f.ventendeFotos++;
      } else if (p.type === 'saetListet') {
        var li = idx[p.data.sku]; if (li) { li.listet = p.data.listet; li.ventende = true; }
      } else if (p.type === 'registrerSalg') {
        (p.data.varer || []).forEach(function (v) { var x = idx[v.sku]; if (x) { x.lagerstatus = 'Solgt'; x.ventende = true; } });
      }
    });
    return res;
  }

  function lager() { return anvend(kopi.lager, udbakke).slice().sort(B.saetOrden); }
  function batch(dato) { return lager().filter(function (r) { return r.dato === String(dato); }); }
  function batchFindes(dato) {
    if (kopi.log[String(dato)] !== undefined) return true;
    return udbakke.some(function (p) { return p.type === 'opretBatch' && String(p.data.dato) === String(dato); });
  }

  // ---------------- Opslag i den lokale sæt-database ----------------
  function harDb() { return !!kopi.db; }
  function slaaOp(nr) {
    nr = String(nr || '').trim();
    var r = kopi.db && (kopi.db[nr] || kopi.db[nr + '-1'] || kopi.db[nr.replace(/-1$/, '')]);
    return {
      setnr: nr, fundet: !!r, navn: r ? r[0] : 'Sæt findes ikke', tema: r ? r[1] : '', undertema: r ? r[2] : '', aar: r ? r[3] : '',
      salg: kopi.salg[nr] || null
    };
  }

  // ---------------- Tilføj sæt til DB (virker også uden net) ----------------
  function dbNummer(nr) { return String(nr == null ? '' : nr).trim().replace(/-1$/, ''); }
  function temaer() {
    var t = {}; Object.keys(kopi.db || {}).forEach(function (k) { var x = kopi.db[k][1]; if (x) t[x] = 1; });
    return Object.keys(t).sort(function (a, b) { return a.localeCompare(b); });
  }
  // Sæt i udbakken lægges ind i den lokale DB-kopi (også efter en ny kopi fra Sheets)
  function anvendDb() {
    udbakke.forEach(function (p) {
      if (p.type !== 'tilfoejDb') return;
      var d = p.data; if (kopi.db && !kopi.db[d.setnr]) kopi.db[d.setnr] = [d.navn, d.tema, d.undertema || '', d.aar];
    });
  }
  async function tilfoejDb(d) {
    var nr = dbNummer(d.setnr), navn = String(d.navn || '').trim(), tema = String(d.tema || '').trim(), aar = String(d.aar || '').trim();
    if (!nr) throw new Error('Sætnummer mangler.');
    if (!navn) throw new Error('Skriv sættets navn.');
    if (!tema) throw new Error('Skriv et tema.');
    if (!/^(19[4-9]\d|20\d\d)$/.test(aar)) throw new Error('År skal være et årstal, fx 1992.');
    if (!kopi.db) throw new Error('Sæt-databasen er ikke hentet til telefonen endnu. Åbn appen med net én gang.');
    var fandtes = kopi.db[nr] || kopi.db[nr + '-1'];
    if (fandtes) throw new Error('Sæt ' + nr + ' findes allerede i DB som "' + fandtes[0] + '".');
    var data = { setnr: nr, navn: navn, tema: tema, undertema: String(d.undertema || '').trim(), aar: aar };
    kopi.db[nr] = [data.navn, data.tema, data.undertema, data.aar];
    await Lokal.saet('db', kopi.db);
    await tilfoej('tilfoejDb', data, { setnr: nr });
    return slaaOp(nr);
  }

  // ---------------- Udbakke ----------------
  // valg.kladde (v41): fotoet bliver på telefonen som "ikke sendt", til Thomas trykker "Send alle".
  async function tilfoej(type, data, meta, valg) {
    var kladde = !!(valg && valg.kladde);
    var post = { type: type, data: data, meta: meta || {}, status: kladde ? 'kladde' : 'venter', fejl: '', tid: Date.now() };
    post.seq = await Lokal.udbakke.tilfoej(post);
    udbakke.push(post);
    fyr();
    if (!kladde) koer();
    return post;
  }

  // ---------------- Fotos der ikke er sendt endnu (kladder, v41) ----------------
  function kladder(type, sku) {
    return udbakke.filter(function (p) { return p.status === 'kladde' && (!type || p.type === type) && (sku === undefined || p.data.sku === sku); })
      .sort(function (a, b) { return a.seq - b.seq; });
  }
  async function kladdeOpdater(seq, data, meta) {
    var p = udbakke.find(function (x) { return x.seq === seq && x.status === 'kladde'; }); if (!p) return;
    Object.assign(p.data, data || {}); Object.assign(p.meta, meta || {});
    await Lokal.udbakke.opdater(p); fyr();
  }
  // Flyt foto nr. fra → til blandt kladderne for ét sæt. Rækkefølgen i udbakken (seq) beholdes; indholdet byttes rundt.
  async function kladdeFlyt(type, sku, fra, til) {
    var l = kladder(type, sku); if (fra === til || !l[fra] || !l[til]) return;
    var ind = l.map(function (p) { return { data: p.data, meta: p.meta }; });
    ind.splice(til, 0, ind.splice(fra, 1)[0]);
    for (var i = 0; i < l.length; i++) { l[i].data = ind[i].data; l[i].meta = ind[i].meta; await Lokal.udbakke.opdater(l[i]); }
    fyr();
  }
  // Send alle kladder for ét sæt. klargoer(post) laver det færdige billede, hvis det mangler (sker i app.js).
  async function kladdeSend(type, sku, klargoer) {
    var l = kladder(type, sku);
    for (var i = 0; i < l.length; i++) {
      var p = l[i];
      if (klargoer) await klargoer(p, i, l.length);
      if (!p.data.billede) throw new Error('Foto ' + (i + 1) + ' kunne ikke gøres klar.');
      delete p.meta.raa; delete p.meta.ramme;
      p.status = 'venter';
      await Lokal.udbakke.opdater(p);
    }
    fyr(); koer();
    return l.length;
  }

  function venter() { return udbakke.filter(function (p) { return p.status !== 'fejl' && p.status !== 'kladde'; }); }
  function fejlede() { return udbakke.filter(function (p) { return p.status === 'fejl'; }); }
  function poster() { return udbakke.slice(); }

  var koerer = false, timer = null;
  function planlaeg(ms) { clearTimeout(timer); timer = setTimeout(koer, ms); }

  async function koer() {
    if (koerer) return;
    koerer = true; status.sender = true; fyr();
    var sendt = 0;
    try {
      for (;;) {
        var p = udbakke.find(function (x) { return x.status === 'venter'; });
        if (!p) break;
        p.status = 'sender'; fyr();
        try {
          var svar = await Api.kald(p.type, p.data, 1);
          status.online = true;
          await efterSucces(p, svar);
          await Lokal.udbakke.slet(p.seq);
          udbakke = udbakke.filter(function (x) { return x !== p; });
          sendt++;
          fyr();
        } catch (e) {
          if (e.fraServer) {
            p.status = 'fejl'; p.fejl = e.message;
            await Lokal.udbakke.opdater(p);
            haendelse('fejl', p);
            fyr();
            continue;
          }
          p.status = 'venter';
          status.online = false;
          fyr();
          planlaeg(20000);
          break;
        }
      }
    } finally { koerer = false; status.sender = false; fyr(); }
    if (sendt && !udbakke.some(function (x) { return x.status === 'venter'; })) haendelse('altSendt', sendt);
  }

  async function efterSucces(p, svar) {
    var ft = FOTO_POST[p.type];
    if (ft) {
      if (p.data.uploadId && p.meta.thumb) lokaleThumbs[p.data.uploadId] = p.meta.thumb;
      var fkey = fk(ft, p.data.sku);
      if (fotoDrive[fkey] && !udbakke.some(function (x) { return x !== p && x.type === p.type && x.data.sku === p.data.sku; })) setTimeout(function () { fotoHentListe(ft, p.data.sku); }, 0);
    }
    if (p.type === 'opretBatch') {
      var dato = String(svar.dato);
      var lokal = lokaleRaekker(p.data, p.meta);
      kopi.lager = svar.saet.map(function (s) { s.antalFotos = s.antalFotos || 0; return s; })
        .concat(kopi.lager.filter(function (r) { return r.dato !== dato; }));
      kopi.log[dato] = svar.pris;
      var afvig = svar.saet.filter(function (s, i) { return lokal[i] && Math.abs(s.koebspris - lokal[i].koebspris) > 0.01; });
      await Promise.all([Lokal.saet('lager', kopi.lager), Lokal.saet('log', kopi.log)]);
      haendelse('batchGemt', { dato: dato, antal: svar.saet.length, afvig: afvig.length });
    } else if (p.type === 'nytKoeb') {
      kopi.nyt = svar.lager || kopi.nyt;
      await Lokal.saet('nyt', kopi.nyt);
      haendelse('nytGemt', { antal: (p.data.linjer || []).length });
    } else if (p.type === 'gemKlargoering') {
      erstat(svar);
      await Lokal.saet('lager', kopi.lager);
    } else if (p.type === 'saetListet') {
      erstat(svar);
      await Lokal.saet('lager', kopi.lager);
    } else if (p.type === 'nytFoto') {
      var nf = kopi.nyt.find(function (x) { return x.lagernr === p.data.sku; });
      if (nf) nf.fotos = svar.antalFotos;
      (sendteFotos[p.data.sku] = sendteFotos[p.data.sku] || []).push({ thumb: p.meta.thumb, navn: svar.navn });
      await Lokal.saet('nyt', kopi.nyt);
    } else if (p.type === 'registrerSalg') {
      if (svar.nyt) { kopi.nyt = svar.nyt; await Lokal.saet('nyt', kopi.nyt); }
      (svar.saet || []).forEach(erstat);
      await Lokal.saet('lager', kopi.lager);
      haendelse('salgGemt', { antal: (svar.raekker || []).length, fortjeneste: svar.fortjenesteOrdre });
    } else if (p.type === 'tilfoejDb') {
      if (kopi.db) { kopi.db[svar.setnr] = [svar.navn, svar.tema, svar.undertema || '', svar.aar]; await Lokal.saet('db', kopi.db); }
    } else if (p.type === 'retroOpretKoeb') {
      p.sendt = true;
      retroErstatKoeb(svar);
      (p.data.ting || []).forEach(function (l) {
        if (l.producent && l.kode && !retro.maerker.some(function (m) { return m.producent.toLowerCase() === String(l.producent).toLowerCase(); })) retro.maerker.push({ producent: l.producent, kode: l.kode });
      });
      await Lokal.saet('retro', retro);
      haendelse('retroKoebGemt', { dato: svar.dato, antal: (svar.nye || []).length });
    } else if (p.type === 'retroGemTing') {
      var ri = retro.ting.findIndex(function (x) { return x.sku === svar.sku; });
      if (ri >= 0) retro.ting[ri] = svar;
      await Lokal.saet('retro', retro);
    } else if (p.type === 'retroUploadFoto') {
      var rt = retro.ting.find(function (x) { return x.sku === p.data.sku; });
      if (rt) { rt.antalFotos = svar.antalFotos; rt.fotos = true; }
      (sendteFotos[p.data.sku] = sendteFotos[p.data.sku] || []).push({ thumb: p.meta.thumb, navn: svar.navn });
      await Lokal.saet('retro', retro);
    } else if (p.type === 'lgGem') {
      var lk = lg[String(p.data.dato)];
      if (lk) { var li = lk.dele.findIndex(function (x) { return lgNoegle(x) === lgNoegle(svar); }); if (li >= 0) { svar.antalFotos = lk.dele[li].antalFotos; lk.dele[li] = svar; } }
      await Lokal.saet('lg', lg);
    } else if (p.type === 'ldGem' || p.type === 'ldBrug') {
      p.sendt = true;
      if (p.type === 'ldBrug') {
        var bk = lg[String(p.data.dato)], bi = bk ? bk.dele.findIndex(function (x) { return lgNoegle(x) === lgNoegle(svar.del); }) : -1;
        if (bi >= 0) { svar.del.antalFotos = bk.dele[bi].antalFotos; bk.dele[bi] = svar.del; }
        await Lokal.saet('lg', lg);
      }
      await ldGemKopi(svar);
    } else if (p.type === 'lgGemAlle') {
      // Hele købet kommer tilbage; antal fotos bevares fra kopien, hvis svaret mangler dem
      var la = lg[String(p.data.dato)], gf = {};
      if (la) la.dele.forEach(function (x) { gf[lgNoegle(x)] = x.antalFotos; });
      (svar.dele || []).forEach(function (x) { if (x.antalFotos === undefined) x.antalFotos = gf[lgNoegle(x)] || 0; });
      await lgGemKopi(svar);
    } else if (p.type === 'lgPoseOpsaet') {
      var lo = lg[String(p.data.dato)], of = {};
      if (lo) lo.dele.forEach(function (x) { of[lgNoegle(x)] = x.antalFotos; });
      (svar.dele || []).forEach(function (x) { if (x.antalFotos === undefined) x.antalFotos = of[lgNoegle(x)] || 0; });
      await lgGemKopi(svar);
    } else if (p.type === 'lgPose') {
      var lp = lg[String(p.data.dato)];
      if (lp) {
        var pi = lp.dele.findIndex(function (x) { return lgNoegle(x) === lgNoegle(svar.del); });
        if (pi >= 0) { svar.del.antalFotos = lp.dele[pi].antalFotos; lp.dele[pi] = svar.del; }
        lp.poser = (lp.poser || []).filter(function (x) { return !lgSamme(x, svar.del); }).concat(svar.poser || []);
      }
      await Lokal.saet('lg', lg);
    } else if (p.type === 'lgUploadFoto') {
      var lf = lg[String(p.data.dato)];
      if (lf) { var ld = lf.dele.find(function (x) { return lgNoegle(x) === lgNoegle(p.data); }); if (ld) ld.antalFotos = svar.antalFotos; }
      (sendteFotos[p.data.sku + '|' + p.data.nr + '|' + p.data.del] = sendteFotos[p.data.sku + '|' + p.data.nr + '|' + p.data.del] || []).push({ thumb: p.meta.thumb, navn: svar.navn });
      await Lokal.saet('lg', lg);
    } else if (p.type === 'lgFaerdig' || p.type === 'lgPoseFaerdig') {
      erstat(svar);
      var ls = lg[String(svar.dato)];
      if (ls) ls.saet.forEach(function (x) { if (x.sku === svar.sku) { x.sorteret = svar.sorteret; x.komplet = svar.komplet; } });
      await Promise.all([Lokal.saet('lager', kopi.lager), Lokal.saet('lg', lg)]);
      haendelse('lgFaerdig', { sku: svar.sku, komplet: svar.komplet });
    } else if (p.type === 'pmGem') {
      pmErstat(svar);
      await Lokal.saet('pm', pm);
    } else if (p.type === 'pmNytSaet') {
      pm.dele = svar.dele || pm.dele; pm.fotos = svar.fotos || pm.fotos; pm.hentet = Date.now();
      await Lokal.saet('pm', pm);
      haendelse('pmSaetOprettet', { navn: p.data.navn });
    } else if (p.type === 'pmUploadFoto') {
      if (p.data.nr) { var pd = pm.dele.find(function (d) { return d.saet === p.data.saet && d.nr === p.data.nr; }); if (pd) pd.antalFotos = svar.antalFotos; }
      else pm.fotos[p.data.saet] = svar.antalFotos;
      (sendteFotos[p.data.sku] = sendteFotos[p.data.sku] || []).push({ thumb: p.meta.thumb, navn: svar.navn });
      await Lokal.saet('pm', pm);
    } else if (p.type === 'uploadFoto') {
      var r = kopi.lager.find(function (x) { return x.sku === p.data.sku; });
      if (r) { r.antalFotos = svar.antalFotos; r.fotos = true; }
      (sendteFotos[p.data.sku] = sendteFotos[p.data.sku] || []).push({ thumb: p.meta.thumb, navn: svar.navn });
      await Lokal.saet('lager', kopi.lager);
    }
  }

  function erstat(s) {
    var i = kopi.lager.findIndex(function (x) { return x.sku === s.sku; });
    if (i >= 0) { if (s.antalFotos === undefined) s.antalFotos = kopi.lager[i].antalFotos; kopi.lager[i] = s; }
  }

  async function proevIgen(seq) {
    var p = udbakke.find(function (x) { return x.seq === seq; }); if (!p) return;
    p.status = 'venter'; p.fejl = ''; await Lokal.udbakke.opdater(p); fyr(); koer();
  }
  async function slet(seq) {
    await Lokal.udbakke.slet(seq);
    udbakke = udbakke.filter(function (x) { return x.seq !== seq; }); fyr();
  }

  // ---------------- Fotos i Drive (v35): vis, slet, rediger, rækkefølge ----------------
  // type: 'brugt' (Indkøb), 'nyt' (Nyt LEGO lager), 'retro'. Kræver net – kaldes direkte, ikke via udbakken.
  var FOTO_POST = { uploadFoto: 'brugt', nytFoto: 'nyt', retroUploadFoto: 'retro' };
  var fotoDrive = {};    // 'type|sku' → { fotos: [{id, navn, nr, thumb, upload}], henter, fejl }
  var lokaleThumbs = {}; // uploadId → miniature fra telefonen (Drive laver sin egen lidt senere)
  function fk(type, sku) { return type + '|' + sku; }
  async function fotoAntal(type, sku, antal) {
    if (type === 'nyt') {
      var n = kopi.nyt.find(function (x) { return x.lagernr === sku; }); if (n) n.fotos = antal;
      return Lokal.saet('nyt', kopi.nyt);
    }
    if (type === 'brugt') {
      var r = kopi.lager.find(function (x) { return x.sku === sku; }); if (r) { r.antalFotos = antal; r.fotos = antal > 0; }
      return Lokal.saet('lager', kopi.lager);
    }
    var t = retro.ting.find(function (x) { return x.sku === sku; }); if (t) { t.antalFotos = antal; t.fotos = antal > 0; }
    return Lokal.saet('retro', retro);
  }
  async function fotoKald(handling, type, sku, ekstra, forsoeg) {
    var svar = await Api.kald(handling, Object.assign({ type: type, sku: sku }, ekstra || {}), forsoeg || 1);
    fotoDrive[fk(type, sku)] = { fotos: svar.fotos || [], hentet: Date.now() };
    await fotoAntal(type, sku, svar.antal);
    fyr();
    return svar;
  }
  async function fotoHentListe(type, sku) {
    var k = fk(type, sku), gl = fotoDrive[k];
    if (gl && gl.henter) return;
    fotoDrive[k] = Object.assign({}, gl || {}, { henter: true, fejl: '' }); fyr();
    try { await fotoKald('fotoListe', type, sku, {}, 2); }
    catch (e) { fotoDrive[k] = Object.assign({}, gl || {}, { henter: false, fejl: e.message }); fyr(); }
  }
  async function fotoMedNyListe(handling, type, sku, ekstra, forsoeg) {
    try { return await fotoKald(handling, type, sku, ekstra, forsoeg); }
    catch (e) { if (e.fraServer) fotoHentListe(type, sku); throw e; }   // listen kan være forældet → hent igen
  }
  function fotoThumb(f) { return (f && (f.thumb || lokaleThumbs[f.upload])) || ''; }
  var Fotos = {
    liste: function (type, sku) { return fotoDrive[fk(type, sku)] || null; },
    hent: fotoHentListe, thumb: fotoThumb,
    slet: function (type, sku, id) { return fotoMedNyListe('fotoSlet', type, sku, { id: id }, 1); },
    flyt: function (type, sku, ids) { return fotoMedNyListe('fotoRaekkefoelge', type, sku, { ids: ids }, 1); },
    erstat: function (type, sku, id, base64, thumb) {
      var uploadId = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      if (thumb) lokaleThumbs[uploadId] = thumb;
      return fotoMedNyListe('fotoErstat', type, sku, { id: id, billede: base64, uploadId: uploadId }, 2);
    },
    billede: function (type, sku, id) { return Api.kald('fotoHent', { type: type, sku: sku, id: id }, 2); }
  };

  // ---------------- Hent ny kopi fra Sheets ----------------
  async function hentAlt() {
    if (status.henter) return false;
    status.henter = true; fyr();
    try {
      var d = await Api.kald('hentAlt', {}, 2);
      var db = {}; (d.db || []).forEach(function (r) { db[String(r[0])] = [r[1], r[2], r[3], r[4]]; });
      var salg = {}; (d.salg || []).forEach(function (r) { salg[String(r[0])] = { gns: Number(r[1]), antal: Number(r[2]), hoejeste: Number(r[3]), laveste: Number(r[4]) }; });
      var log = {}; (d.log || []).forEach(function (r) { log[String(r[0])] = Number(r[1]); });
      // bevar fototællinger, som lagerlisten ikke indeholder
      var gl = {}; kopi.lager.forEach(function (r) { gl[r.sku] = r.antalFotos; });
      (d.lager || []).forEach(function (r) { if (r.antalFotos === undefined) r.antalFotos = gl[r.sku] || (r.fotos ? 1 : 0); });
      kopi = { db: db, salg: salg, lager: d.lager || [], log: log, hentet: Date.now(), kurs: d.kurs || {}, nyt: d.nyt || [] };
      anvendDb();
      await Promise.all([Lokal.saet('db', db), Lokal.saet('salg', salg), Lokal.saet('lager', kopi.lager), Lokal.saet('log', log), Lokal.saet('hentet', kopi.hentet), Lokal.saet('kurs', kopi.kurs), Lokal.saet('nyt', kopi.nyt)]);
      status.online = true;
      return true;
    } catch (e) {
      if (!e.fraServer) status.online = false; else status.fejl = e.message;
      return false;
    } finally { status.henter = false; fyr(); }
  }

  // Køb: tilføj/ret/fjern kræver net (SKU'er og købspriser regnes af arket)
  async function retKoeb(handling, data) {
    var b = await Api.kald(handling, data, 2);
    erstatBatch(b);
    return b;
  }
  function erstatBatch(b) {
    var dato = String(b.dato);
    kopi.lager = b.saet.concat(kopi.lager.filter(function (r) { return r.dato !== dato; }));
    Lokal.saet('lager', kopi.lager); fyr();
  }
  function koebStatus(dato) {
    var rk = batch(dato);
    var mangler = rk.filter(function (r) { return !r.klar && r.lagerstatus !== 'Solgt'; }).length;
    return { aaben: String(dato) === '250000' || mangler > 0 || !rk.length, mangler: mangler, ialt: rk.length, privat: String(dato) === '250000' };
  }
  async function lavListings(dato) {
    var r = await Api.kald('lavListings', { dato: dato }, 1);
    (r.saet || []).forEach(function (x) { listings.saet[x.sku] = { titel: x.titel, zustand: x.zustand, beskrivelse: x.beskrivelse }; });
    if (r.url) listings.doc[String(dato)] = r.url;
    await Lokal.saet('listings', listings);
    fyr();
    return r;
  }

  // Præcise fototællinger for en batch (kun når der er net – ellers bruges kopien)
  async function opdaterFotos(dato) {
    try {
      var b = await Api.kald('hentBatch', { dato: dato }, 1);
      b.saet.forEach(function (s) { var r = kopi.lager.find(function (x) { return x.sku === s.sku; }); if (r) r.antalFotos = s.antalFotos; });
      await Lokal.saet('lager', kopi.lager);
      fyr();
    } catch (e) { /* uden net: brug kopien */ }
  }

  // ---------------- Retro Design ----------------
  // Visning = lokal kopi + det der venter i udbakken (samme mønster som Lego).
  function retroAnvend() {
    var R = rod.Retro;
    var ting = retro.ting.map(function (t) { return Object.assign({}, t, { ventende: false, ventendeFotos: 0, ikkeSendteFotos: 0 }); });
    var log = {}; Object.keys(retro.log).forEach(function (k) { log[k] = Object.assign({}, retro.log[k]); });
    udbakke.forEach(function (p) {
      if (p.type === 'retroOpretKoeb') {
        if (p.sendt || p.status === 'fejl') return; // afvist af maskinrummet: vises kun i udbakken
        var d = p.data, dato = R.retroDato(d.dato), gl = log[dato];
        var eks = ting.filter(function (t) { return t.dato === dato; });
        var linjer = (d.ting || []).map(function (l) { return Object.assign({}, l, { kode: retroKode(l.producent) || l.kode }); });
        var plan = R.retroSkuer(dato, linjer, eks.map(function (t) { return t.sku; }));
        plan.omdoeb.forEach(function (o) { var t = eks.find(function (x) { return x.sku === o[0]; }); if (t) { t.sku = o[1]; t.ventende = true; } });
        var nye = R.udvid(linjer).map(function (l, i) {
          return { sku: plan.skuer[i], dato: dato, type: l.type, producent: String(l.producent || '').trim(), designer: '', model: String(l.model || '').trim(),
            farve: '', kendetegn: '', stand: '', arbejde: '', koebspris: 0, fotos: false, klar: false, lagerstatus: 'På lager', noter: '',
            antalFotos: 0, ventende: true, ventendeFotos: 0, lokal: true };
        });
        var sidste = -1; ting.forEach(function (t, i) { if (t.dato === dato) sidste = i; });
        if (sidste < 0) ting = nye.concat(ting); else ting.splice.apply(ting, [sidste + 1, 0].concat(nye));
        var pris = gl && d.tilfoej ? gl.pris + (Number(d.pris) || 0) : Number(d.pris) || 0;
        log[dato] = { pris: Math.round(pris * 100) / 100, hvorKoebt: (gl && gl.hvorKoebt) || d.hvorKoebt || '', noter: (gl && gl.noter) || d.noter || '', ventende: true };
        var alle = ting.filter(function (t) { return t.dato === dato; }), kp = R.retroPriser(log[dato].pris, alle.length);
        alle.forEach(function (t, i) { t.koebspris = kp[i]; });
      } else if (p.type === 'retroGemTing') {
        var t = ting.find(function (x) { return x.sku === p.data.sku; }); if (!t) return;
        ['designer', 'farve', 'kendetegn', 'stand', 'arbejde', 'noter', 'klar'].forEach(function (k) { t[k] = p.data[k]; });
        t.ventende = true;
      } else if (p.type === 'retroUploadFoto') {
        var f = ting.find(function (x) { return x.sku === p.data.sku; }); if (!f) return;
        if (p.status === 'kladde') { f.ikkeSendteFotos = (f.ikkeSendteFotos || 0) + 1; return; }
        f.fotos = true; f.ventendeFotos++;
      }
    });
    return { ting: ting, log: log };
  }
  function retroKoeb(dato) {
    var a = retroAnvend(), d = String(dato);
    return { dato: d, log: a.log[d] || null, ting: a.ting.filter(function (t) { return t.dato === d; }) };
  }
  function retroKoebFindes(dato) { return !!retroAnvend().log[String(dato)]; }
  // Kendte mærker: kopien + nye mærker i udbakken
  function retroMaerker() {
    var liste = retro.maerker.slice();
    udbakke.forEach(function (p) {
      if (p.type !== 'retroOpretKoeb') return;
      (p.data.ting || []).forEach(function (l) {
        if (l.producent && l.kode && !liste.some(function (m) { return m.producent.toLowerCase() === String(l.producent).toLowerCase(); })) liste.push({ producent: String(l.producent).trim(), kode: l.kode });
      });
    });
    return liste.sort(function (a, b) { return a.producent.localeCompare(b.producent); });
  }
  function retroKode(producent) {
    var p = String(producent || '').trim().toLowerCase(); if (!p) return '';
    var m = retroMaerker().find(function (x) { return x.producent.toLowerCase() === p; });
    return m ? m.kode : '';
  }
  function retroErstatKoeb(k) {
    var dato = String(k.dato);
    var gl = {}; retro.ting.forEach(function (t) { gl[t.sku] = t.antalFotos; });
    var nye = (k.ting || []).map(function (t) { if (t.antalFotos === undefined) t.antalFotos = gl[t.sku] || 0; return t; });
    var foer = retro.ting.findIndex(function (t) { return t.dato === dato; });
    var rest = retro.ting.filter(function (t) { return t.dato !== dato; });
    if (foer < 0) foer = 0; else foer = retro.ting.slice(0, foer).filter(function (t) { return t.dato !== dato; }).length;
    rest.splice.apply(rest, [foer, 0].concat(nye));
    retro.ting = rest;
    retro.log[dato] = { pris: Number(k.pris) || 0, hvorKoebt: k.hvorKoebt || '', noter: k.noter || '' };
  }
  // Hent mærker fra Sheets (når der er net). Fejl fra maskinrummet (fx intet Retro-ark) gemmes i status.retroFejl.
  async function retroHentMaerker() {
    try {
      var m = await Api.kald('retroMaerker', {}, 2);
      retro.maerker = (m || []).map(function (x) { return { producent: String(x.producent), kode: String(x.kode) }; });
      status.retroFejl = '';
      await Lokal.saet('retro', retro); fyr(); return true;
    } catch (e) { if (e.fraServer) { status.retroFejl = e.message; fyr(); } return false; }
  }
  // Præcis udgave af ét køb fra Sheets (fototællinger m.m.) – uden net bruges kopien
  async function retroOpdaterKoeb(dato) {
    try {
      var k = await Api.kald('retroHentKoeb', { dato: String(dato) }, 1);
      retroErstatKoeb(k);
      await Lokal.saet('retro', retro); fyr(); return true;
    } catch (e) { return false; }
  }

  // ---------------- Playmobil ----------------
  function pmNoegle(d) { return String(d.saet) + '|' + String(d.nr); }
  function pmErstat(x) {
    var k = pmNoegle(x), i = pm.dele.findIndex(function (d) { return pmNoegle(d) === k; });
    if (i >= 0) pm.dele[i] = x;
  }
  // Visning = kopi + det der venter i udbakken (sidste ændring vinder)
  function pmDele() {
    var dele = pm.dele.map(function (d) { return Object.assign({}, d, { ventende: false }); });
    var idx = {}; dele.forEach(function (d) { idx[pmNoegle(d)] = d; });
    udbakke.forEach(function (p) {
      if (p.status === 'fejl') return;
      if (p.type === 'pmGem') {
        var d = idx[pmNoegle(p.data)]; if (!d) return;
        ['fundet', 'ok', 'note'].forEach(function (k) { if (p.data[k] !== undefined) d[k] = p.data[k]; });
        d.ventende = true;
      } else if (p.type === 'pmNytSaet' && !dele.some(function (d) { return d.saet.toLowerCase() === String(p.data.navn).toLowerCase(); })) {
        var ny = { r: 0, nr: '', del: 'Note og fotos', skal: null, fundet: null, ok: false, saet: p.data.navn, side: '', note: '', ventende: true };
        dele.push(ny); idx[pmNoegle(ny)] = ny;
      }
    });
    return dele;
  }
  function pmFotos(saet) {
    var n = pm.fotos[saet] || 0;
    var v = udbakke.filter(function (p) { return p.type === 'pmUploadFoto' && p.data.saet === saet && !p.data.nr && p.status !== 'fejl'; }).length;
    return { iDrive: n, venter: v };
  }
  function pmDelFotos(saet, nr) {
    var d = pm.dele.find(function (x) { return x.saet === saet && x.nr === nr; });
    var v = udbakke.filter(function (p) { return p.type === 'pmUploadFoto' && p.data.saet === saet && p.data.nr === nr && p.status !== 'fejl'; }).length;
    return { iDrive: (d && d.antalFotos) || 0, venter: v };
  }
  // Ny kopi fra Sheets (kun med net). Fejl fra maskinrummet gemmes i status.pmFejl.
  async function pmHent() {
    try {
      var d = await Api.kald('pmHent', {}, 2);
      pm = { dele: d.dele || [], fotos: d.fotos || {}, navne: d.navne || {}, hentet: Date.now() };
      status.pmFejl = '';
      await Lokal.saet('pm', pm); fyr(); return true;
    } catch (e) { if (e.fraServer) status.pmFejl = e.message; fyr(); return false; }
  }

  // ---------------- Lego-sortering ----------------
  function lgNoegle(d) { return d.sku + '|' + d.nr + '|' + d.del; }
  function lgGemKopi(d) { lg[String(d.dato)] = { saet: d.saet || [], dele: d.dele || [], poser: d.poser || [], opsaet: d.opsaet || {}, plan: d.plan || [], hentet: Date.now() }; status.lgFejl = ''; return Lokal.saet('lg', lg); }
  function lgSamme(a, b) { return a.sku === b.sku && a.nr === b.nr && a.del === b.del; }
  // Ny kopi af købets sorteringsark (kun med net)
  async function lgHent(dato) {
    try { var d = await Api.kald('lgHent', { dato: String(dato) }, 2); await lgGemKopi(d); fyr(); return true; }
    catch (e) { if (e.fraServer) { status.lgFejl = e.message; fyr(); } return false; }
  }
  // Start sortering af et sæt (kopierer den rene liste ind) – kræver net
  async function lgStart(sku) {
    var d = await Api.kald('lgStart', { sku: sku }, 2);
    await lgGemKopi(d); fyr(); return d;
  }
  function lgKoeb(dato) {
    var k = lg[String(dato)] || { saet: [], dele: [], hentet: 0 };
    var dele = k.dele.map(function (d) { return Object.assign({}, d, { ventende: false }); });
    var idx = {}; dele.forEach(function (d) { idx[lgNoegle(d)] = d; });
    // Pak i poser (v43): poser og opsætning + det, der venter i udbakken
    var poser = (k.poser || []).map(function (x) { return Object.assign({}, x); }), opsaet = Object.assign({}, k.opsaet || {});
    udbakke.forEach(function (p) {
      if (p.status === 'fejl' || String(p.data.dato) !== String(dato)) return;
      if (p.type === 'lgPoseOpsaet') opsaet[p.data.sku] = { antal: p.data.antal, diverse: p.data.diverse === true, loes: typeof p.data.loes === 'boolean' ? p.data.loes : !!(opsaet[p.data.sku] || {}).loes, ventende: true };
      if (p.type !== 'lgPose') return;
      poser = poser.filter(function (x) { return !(lgSamme(x, p.data) && x.pose === p.data.pose); });
      if (p.data.antal > 0) poser.push({ sku: p.data.sku, nr: p.data.nr, del: p.data.del, pose: p.data.pose, antal: p.data.antal, ventende: true });
    });
    dele.forEach(function (d) {
      if (!opsaet[d.sku]) return;
      var mine = poser.filter(function (x) { return lgSamme(x, d); }), sum = 0;
      mine.forEach(function (x) { sum += x.antal; });
      d.fundet = mine.length ? sum : null; d.ok = sum === d.skal;
      if (mine.some(function (x) { return x.ventende; })) d.ventende = true;
    });
    udbakke.forEach(function (p) {
      if (p.type === 'ldBrug' && p.status !== 'fejl' && !p.sendt && String(p.data.dato) === String(dato)) {
        var bd = idx[lgNoegle(p.data)]; if (bd) { bd.fundet = (bd.fundet || 0) + p.data.antal; bd.ventende = true; }
        return;
      }
      if ((p.type !== 'lgGem' && p.type !== 'lgGemAlle') || p.status === 'fejl' || String(p.data.dato) !== String(dato)) return;
      if (p.type === 'lgGemAlle') {
        dele.forEach(function (x) { if (x.sku === p.data.sku && !x.ok) { x.fundet = x.skal; x.ok = true; x.ventende = true; } });
        return;
      }
      var d = idx[lgNoegle(p.data)]; if (!d) return;
      ['fundet', 'ok', 'note'].forEach(function (x) { if (p.data[x] !== undefined) d[x] = p.data[x]; });
      d.ventende = true;
    });
    return { saet: k.saet, dele: dele, poser: poser, opsaet: opsaet, plan: k.plan || [], hentet: k.hentet };
  }
  // ---------------- Løse dele (v46) ----------------
  function ldNoegle(x, stand) { return [x.koeb, x.nr, x.farve || '', x.type === 'Minifigur' ? 'Minifigur' : 'Del', stand === undefined ? x.stand : stand].join('|'); }
  function ldGemKopi(d) { ld = { dele: d.dele || [], hentet: Date.now() }; status.ldFejl = ''; return Lokal.saet('ld', ld); }
  async function ldHent() {
    try { await ldGemKopi(await Api.kald('ldHent', {}, 2)); fyr(); return true; }
    catch (e) { if (e.fraServer) { status.ldFejl = /Ukendt handling/.test(e.message) ? 'Løse dele kræver maskinrum 2.12.0 (kopiér den nye kode ind).' : e.message; fyr(); } return false; }
  }
  // Kopien + det, der venter i udbakken (samme regler som maskinrummet)
  function ldDele() {
    var res = ld.dele.map(function (x) { return Object.assign({}, x, { ventende: false }); });
    function find(k) { return res.find(function (x) { return ldNoegle(x) === k; }); }
    udbakke.forEach(function (p) {
      if ((p.type !== 'ldGem' && p.type !== 'ldBrug') || p.status === 'fejl' || p.sendt) return;
      var d = p.type === 'ldBrug' ? p.data.vare : p.data, x = find(ldNoegle(d));
      if (p.type === 'ldBrug') { if (x) { x.antal -= p.data.antal; x.ventende = true; } return; }
      if (d.nyStand !== undefined) {
        var maal = find(ldNoegle(d, d.nyStand)); if (!x || x === maal) return;
        if (maal) { maal.antal += x.antal; maal.ventende = true; res.splice(res.indexOf(x), 1); } else { x.stand = d.nyStand; x.ventende = true; }
        return;
      }
      if (!x) { x = { koeb: d.koeb, nr: d.nr, navn: d.navn || '', farve: d.farve || '', type: d.type, antal: 0, stand: d.stand, placering: '', note: '', farveId: d.farveId, billede: d.billede || '' }; res.push(x); }
      ['antal', 'placering', 'note'].forEach(function (k) { if (d[k] !== undefined) x[k] = d[k]; });
      x.ventende = true;
    });
    return res;
  }
  // Løse dele, der passer til en linje i sorteringslisten (samme nummer og farve; figurer: samme nummer) – bedste stand først
  function ldTil(d) {
    return ldDele().filter(function (x) {
      return x.antal > 0 && x.type === (d.type === 'Minifigur' ? 'Minifigur' : 'Del') && x.nr.toLowerCase() === String(d.nr).toLowerCase() &&
        (x.type === 'Minifigur' || (!!x.farve && String(d.del).indexOf(x.farve + ' ') === 0));
    }).sort(function (a, b) { return b.stand - a.stand; });
  }
  // Delkataloget (ca. 2 MB) hentes første gang og gemmes på enheden. "1 x 6", "1x6" og "1X6" er ens ved søgning.
  function katNorm(t) { return String(t).toLowerCase().replace(/(\d)\s*x\s*(?=\d)/g, '$1x').replace(/\s+/g, ' ').trim(); }
  function katUrl(u) { return !u ? '' : u[0] === 'e' ? 'parts/elements/' + u.slice(1) : 'parts/photos/' + u.slice(1); }
  function katalogHent() {
    if (katalog) return Promise.resolve(katalog);
    if (katalogIgang) return katalogIgang;
    katalogIgang = (async function () {
      var g = await Lokal.hent('katalog');
      if (!g || g.fil !== KATALOG) {
        var r = await fetch(KATALOG); if (!r.ok) throw new Error('Delkataloget kunne ikke hentes (' + r.status + ').');
        g = { fil: KATALOG, data: await r.json() };
        await Lokal.saet('katalog', g);
      }
      var liste = g.data.dele.split('\n').map(function (l) { var f = l.split('\t'); return { nr: f[0], rb: f[1] || f[0], navn: f[2] || '', bill: katUrl(f[3]), type: 'Del' }; })
        .concat(g.data.figurer.split('\n').map(function (l) { var f = l.split('\t'); return { nr: f[0], rb: f[0], navn: f[1] || '', bill: f[2] ? 'sets/' + f[0] + '/' + f[2] : '', type: 'Minifigur' }; }));
      liste.forEach(function (x) { x.n = katNorm(x.navn); x.s = x.n + ' ' + x.nr.toLowerCase() + ' ' + x.rb.toLowerCase(); });
      katalog = { liste: liste, farver: g.data.farver };
      return katalog;
    })();
    katalogIgang.then(function () { katalogIgang = null; fyr(); }, function () { katalogIgang = null; });
    return katalogIgang;
  }
  function katalogSoeg(q, type, maks) {
    q = katNorm(q); if (!katalog || q.length < 2) return [];
    var ord = q.split(' '), res = [];
    katalog.liste.forEach(function (x) {
      if (type && x.type !== type) return;
      for (var i = 0; i < ord.length; i++) if (x.s.indexOf(ord[i]) < 0) return;
      var nr = x.nr.toLowerCase(), p = nr === q || x.rb.toLowerCase() === q ? 0 : x.n === q ? 1 : x.n.indexOf(q) === 0 ? 2 : 3;
      res.push([p, x.n.length, x]);
    });
    return res.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, maks || 20).map(function (r) { return r[2]; });
  }
  // Hent manglende billeder fra maskinrummet (højst 40 pr. kald); hvert navn prøves én gang pr. app-start
  async function lgHentBilleder(navne) {
    (navne || []).forEach(function (n) { if (n && !lgb[n] && !lgbForsoegt[n]) { lgbForsoegt[n] = true; lgbKoe.push(n); } });
    if (lgbIgang || !lgbKoe.length || !status.online) return;
    lgbIgang = true;
    try {
      while (lgbKoe.length) {
        var bid = lgbKoe.splice(0, 40), nye = 0;
        try {
          var r = await Api.kald('lgBilleder', { navne: bid }, 2), b = (r && r.billeder) || {};
          Object.keys(b).forEach(function (n) { lgb[n] = b[n]; nye++; });
        } catch (e) { bid.forEach(function (n) { delete lgbForsoegt[n]; }); break; }
        if (nye) { await Lokal.saet('lgb', lgb); fyr(); }
      }
    } finally { lgbIgang = false; }
  }
  function lgDelFotos(d) {
    var k = lgNoegle(d), v = udbakke.filter(function (p) { return p.type === 'lgUploadFoto' && lgNoegle(p.data) === k && p.status !== 'fejl'; }).length;
    return { iDrive: d.antalFotos || 0, venter: v };
  }

  // Nyt LEGO: lagernumre med "på lager" – ventende køb lægges til, ventende salg trækkes fra
  function nyt() {
    var res = kopi.nyt.map(function (r) { return Object.assign({}, r, { ventende: false, ventendeFotos: 0, ikkeSendteFotos: 0 }); });
    var idx = {}; res.forEach(function (r) { idx[r.lagernr] = r; });
    udbakke.forEach(function (p) {
      if (p.type === 'nytKoeb') {
        (p.data.linjer || []).forEach(function (l, i) {
          var nr = 'N-' + String(l.setnr).trim(), r = idx[nr];
          if (!r) { r = idx[nr] = { lagernr: nr, setnr: String(l.setnr), navn: (p.meta.navne && p.meta.navne[i]) || String(l.setnr), tema: (p.meta.temaer && p.meta.temaer[i]) || '', koebt: 0, paaLager: 0, fotos: 0, naesteKoebspris: null }; res.push(r); }
          r.koebt += Number(l.antal) || 0; r.paaLager += Number(l.antal) || 0; r.ventende = true;
        });
      } else if (p.type === 'registrerSalg') {
        (p.data.varer || []).forEach(function (v) { var r = idx[String(v.sku).toUpperCase()]; if (r) { r.paaLager--; r.ventende = true; } });
      } else if (p.type === 'nytFoto') {
        var f = idx[p.data.sku]; if (f) { if (p.status === 'kladde') f.ikkeSendteFotos = (f.ikkeSendteFotos || 0) + 1; else f.ventendeFotos++; }
      }
    });
    return res.sort(function (a, b) { return (a.tema || '').localeCompare(b.tema || '') || (Number(a.setnr) || 0) - (Number(b.setnr) || 0); });
  }

  window.addEventListener('online', function () { status.online = true; fyr(); koer(); });
  window.addEventListener('offline', function () { status.online = false; fyr(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) koer(); });

  rod.Data = {
    start: start, paa: function (fn) { lyttere.push(fn); }, paaHaendelse: function (fn) { haendelser.push(fn); },
    lager: lager, nyt: nyt, batch: batch, batchFindes: batchFindes, harDb: harDb, slaaOp: slaaOp, tilfoejDb: tilfoejDb, temaer: temaer, dbNummer: dbNummer,
    tilfoej: tilfoej, venter: venter, kladder: kladder, kladde: { opdater: kladdeOpdater, flyt: kladdeFlyt, send: kladdeSend }, fejlede: fejlede, poster: poster, proevIgen: proevIgen, slet: slet, koer: koer,
    hentAlt: hentAlt, opdaterFotos: opdaterFotos, status: function () { return status; },
    retKoeb: retKoeb, koebStatus: koebStatus, lavListings: lavListings,
    listing: function (sku) { return listings.saet[sku] || null; }, listingDoc: function (dato) { return listings.doc[String(dato)] || ''; },
    retroKoeb: retroKoeb, retroKoebFindes: retroKoebFindes, retroMaerker: retroMaerker, retroKode: retroKode,
    retroHentMaerker: retroHentMaerker, retroOpdaterKoeb: retroOpdaterKoeb,
    pmDele: pmDele, pmFotos: pmFotos, pmDelFotos: pmDelFotos,
    lgHent: lgHent, lgStart: lgStart, lgKoeb: lgKoeb, lgDelFotos: lgDelFotos,
    ldHent: ldHent, ldDele: ldDele, ldTil: ldTil, ldNoegle: ldNoegle, katalogHent: katalogHent, katalogSoeg: katalogSoeg, katalogKlar: function () { return !!katalog; },
    rbFarve: function (id) { return katalog && katalog.farver[id] !== undefined ? katalog.farver[id] : null; },
    koebsdatoer: function () { var o = Object.assign({}, kopi.log); udbakke.forEach(function (p) { if (p.type === 'opretBatch') o[p.data.dato] = 1; }); return Object.keys(o).sort().reverse(); },
    lgBillede: function (n) { return lgb[n] || ''; }, lgHentBilleder: lgHentBilleder, pmHent: pmHent, pmNavn: function (s) { return (pm.navne || {})[s] || ''; }, pmHentet: function () { return pm.hentet; },
    hentetTid: function () { return kopi.hentet; }, kurs: function (aar) { return Number(kopi.kurs[String(aar)]) || 7.46; }, sendteFotos: function (sku) { return sendteFotos[sku] || []; },
    fotos: Fotos
  };
})(this);
