// Forbindelse til maskinrummet (Apps Script). Med ?mock=1 i adressen bruges en
// simuleret forbindelse i browseren (kun til test – intet sendes nogen steder).
(function (rod) {
  'use strict';

  var INDST_NOEGLE = 'cts.indstillinger';

  function indstillinger() {
    try { return JSON.parse(localStorage.getItem(INDST_NOEGLE) || '{}'); } catch (e) { return {}; }
  }
  function gemIndstillinger(o) {
    localStorage.setItem(INDST_NOEGLE, JSON.stringify(o));
  }
  function erMock() { return /[?&]mock=1/.test(location.search); }

  function vent(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  async function kaldRigtig(handling, data) {
    var ind = indstillinger();
    if (!ind.url || !ind.noegle) throw new Error('Appen er ikke forbundet. Gå til Indstillinger.');
    // text/plain undgår CORS-forespørgsel før kaldet; Apps Script læser JSON fra teksten.
    var svar = await fetch(ind.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ noegle: ind.noegle, handling: handling, data: data || {} }),
      redirect: 'follow'
    });
    if (!svar.ok) throw new Error('Serverfejl (' + svar.status + ').');
    var tekst = await svar.text();
    var json;
    try { json = JSON.parse(tekst); } catch (e) { throw new Error('Uventet svar fra maskinrummet. Er adressen rigtig?'); }
    if (!json.ok) { var f = new Error(json.fejl || 'Ukendt fejl.'); f.fraServer = true; throw f; }
    return json.data;
  }

  // Kald med genforsøg ved netværksfejl (ikke ved fejl, serveren selv melder).
  async function kald(handling, data, forsoeg) {
    forsoeg = forsoeg || 1;
    if (navigator.onLine === false) throw new Error('Ingen forbindelse.');
    var fn = erMock() ? Mock.kald : kaldRigtig;
    var sidste;
    for (var i = 0; i < forsoeg; i++) {
      try { return await fn(handling, data); } catch (e) {
        sidste = e;
        if (e.fraServer) throw e;
        if (i < forsoeg - 1) await vent(1500 * Math.pow(2, i));
      }
    }
    throw sidste;
  }

  // ---------------- Simuleret maskinrum ----------------
  var Mock = (function () {
    var DB = {
      '10271': ['Fiat 500 (Bright Light Yello Edition)', 'Creator', 'Creator Expert', '2020'],
      '10295': ['Porsche 911', 'Creator', 'Creator Expert', '2021'],
      '41711': ["Emma's Art School", 'Friends', '', '2022'],
      '41714': ['Andrea’s Theater School', 'Friends', '', '2022'],
      '60179': ['Ambulance Helicopter', 'City', 'Medical', '2018'],
      '6086': ["Black Knight's Castle", 'Castle', 'Black Knights', '1992'],
      '7965': ['Millennium Falcon', 'Star Wars', '', '2011'],
      '10262': ['James Bond Aston Martin DB5', 'Creator', 'Creator Expert', '2018']
    };
    var SALG = { '6086': { gns: 275, antal: 2, hoejeste: 300, laveste: 250 } }; // som testsalgene i testarket
    var NOEGLE = 'cts.mock';
    function laes() { var t = { log: [], ind: [], fotos: {}, salg: [] }; try { var x = JSON.parse(localStorage.getItem(NOEGLE)); if (x) { x.salg = x.salg || []; return x; } } catch (e) { /* */ } return t; }
    function skriv(s) { localStorage.setItem(NOEGLE, JSON.stringify(s)); }
    function genberegn(s) {
      // SKU og købspris som regnearkets formler
      var tael = {};
      s.ind.forEach(function (r) { var k = r.dato + '|' + r.setnr; tael[k] = (tael[k] || 0) + 1; });
      var set = {};
      s.ind.forEach(function (r) {
        var k = r.dato + '|' + r.setnr;
        set[k] = (set[k] || 0) + 1;
        r.sku = r.dato + '-' + r.setnr + (tael[k] > 1 ? '-' + String.fromCharCode(96 + set[k]) : '');
        var log = s.log.find(function (l) { return l.dato === r.dato; });
        var iKoeb = s.ind.filter(function (x) { return x.dato === r.dato; });
        var sum = iKoeb.filter(function (x) { return x.fast == null; }).reduce(function (a, x) { return a + x.vaerdi; }, 0);
        var fastsum = iKoeb.reduce(function (a, x) { return a + (x.fast == null ? 0 : x.fast); }, 0);
        r.koebspris = r.fast != null ? r.fast : log && sum ? Math.round((log.pris - fastsum) * r.vaerdi / sum * 100) / 100 : 0;
        r.navn = DB[r.setnr] ? DB[r.setnr][0] : 'Sæt findes ikke';
        r.lagerstatus = (s.salg || []).some(function (x) { return x.sku === r.sku; }) ? 'Solgt' : (r.klar ? 'På lager' : '');
        r.antalFotos = (s.fotos[r.sku] || []).length;
      });
    }
    var H = {
      ping: function () { return { version: 'mock', ark: 'Simuleret testark', tilstand: 'test' }; },
      tilfoejDb: function (d) {
        var s = laes(), nr = String(d.setnr || '').trim().replace(/-1$/, '');
        s.db = s.db || {};
        var gl = DB[nr] || s.db[nr];
        if (gl) { if (gl[0] === d.navn) return { setnr: nr, navn: d.navn, tema: d.tema, undertema: d.undertema || '', aar: d.aar, gentaget: true }; throw srv('Sæt ' + nr + ' findes allerede i DB som "' + gl[0] + '".'); }
        s.db[nr] = [d.navn, d.tema, d.undertema || '', String(d.aar)];
        skriv(s); return { setnr: nr, navn: d.navn, tema: d.tema, undertema: d.undertema || '', aar: String(d.aar), gentaget: false };
      },
      slaaOp: function (d) {
        var ekstra = laes().db || {};
        var nr = String(d.setnr || '').trim(); var r = DB[nr] || DB[nr + '-1'] || ekstra[nr] || ekstra[nr.replace(/-1$/, '')];
        return { setnr: nr, fundet: !!r, navn: r ? r[0] : 'Sæt findes ikke', tema: r ? r[1] : '', undertema: r ? r[2] : '', aar: r ? r[3] : '', salg: SALG[nr] || null };
      },
      opretBatch: function (d) {
        var s = laes();
        if (s.log.some(function (l) { return l.dato === d.dato; })) throw srv('Batch ' + d.dato + ' findes allerede i Indkøbslog.');
        s.log.unshift({ dato: d.dato, pris: Number(d.pris) });
        var nye = d.saet.map(function (x) {
          return { dato: d.dato, setnr: String(x.setnr), vaerdi: Number(x.vaerdi), ovp: !!x.ovp, kilde: x.kilde, sorteret: false, fotos: false, klar: false, stand: '', platform: '', noter: '', vejledning: false, komplet: false };
        });
        s.ind = nye.concat(s.ind);
        genberegn(s); skriv(s);
        return H.hentBatch({ dato: d.dato });
      },
      // ----- Nyt LEGO (samme regler som maskinrummet: lagernr N-<sætnr>, først købt først solgt) -----
      nytKoeb: function (d) {
        var s = laes(); s.nk = s.nk || []; s.nytIds = s.nytIds || [];
        if (d.id && s.nytIds.indexOf(d.id) >= 0) return { lager: nytLager(s), gentaget: true };
        if (!String(d.butik || '').trim() && String(d.dato) !== '250000') throw srv('Skriv hvilken butik.');
        var pct = Number(d.cashbackPct) || 0, ekstra = laes().db || {};
        var linjer = (d.linjer || []).filter(function (l) { return String(l.setnr || '').trim(); });
        if (!linjer.length) throw srv('Tilføj mindst ét sæt.');
        linjer.forEach(function (l) {
          var nr = String(l.setnr).trim(), gave = l.gave === true, styk = gave ? 0 : Number(l.styk), antal = Math.round(Number(l.antal));
          if (!(antal >= 1)) throw srv('Sæt ' + nr + ': antal skal være mindst 1.');
          if (!gave && (l.styk === '' || l.styk == null || !(styk >= 0))) throw srv('Sæt ' + nr + ' mangler stykpris (eller markér det som gave).');
          var db = DB[nr] || ekstra[nr]; if (!db) throw srv('Sæt ' + nr + ' findes ikke i DB – tilføj det først.');
          var belob = Math.round(styk * antal * 100) / 100, cb = Math.round(belob * pct) / 100;
          s.nk.push({ id: 'K' + ('00' + (s.nk.length + 1)).slice(-3), dato: d.dato, butik: d.butik, lagernr: 'N-' + nr, setnr: nr, navn: db[0], tema: db[1], antal: antal, prStk: Math.round((belob - cb) / antal * 100) / 100, note: String(l.note || '').trim() });
        });
        if (d.id) s.nytIds.push(d.id);
        skriv(s); return { lager: nytLager(s), gentaget: false };
      },
      nytFoto: function (d) {
        var s = laes(); s.nfoto = s.nfoto || {};
        var l = s.nfoto[d.sku] = s.nfoto[d.sku] || [];
        var gl = l.find(function (x) { return x.id === d.uploadId; }); if (gl) return { navn: gl.navn, antalFotos: l.length, gentaget: true };
        var navn = d.sku + '.' + ('0' + (l.length + 1)).slice(-2) + '.jpg'; l.push(mockFil(d, navn));
        skriv(s); return { navn: navn, antalFotos: l.length, gentaget: false };
      },
      nytLager: function () { return nytLager(laes()); },
      hentBatch: function (d) {
        var s = laes(); genberegn(s);
        var log = s.log.find(function (l) { return l.dato === String(d.dato); });
        return { dato: String(d.dato), pris: log ? log.pris : 0, saet: s.ind.filter(function (r) { return r.dato === String(d.dato); }) };
      },
      gemKlargoering: function (d) {
        var s = laes(); genberegn(s);
        var r = s.ind.find(function (x) { return x.sku === d.sku; });
        if (!r) throw srv('SKU ' + d.sku + ' findes ikke i Indkøb.');
        var fotos = (s.fotos[r.sku] || []).length > 0;
        if (d.klar && !(d.sorteret && d.stand && fotos)) throw srv('Klar til salg kræver: sorteret, stand og mindst ét foto.');
        ['sorteret', 'klar', 'stand', 'platform', 'noter', 'vejledning', 'komplet'].forEach(function (k) { r[k] = d[k]; });
        r.fotos = fotos;
        genberegn(s); skriv(s); return r;
      },
      uploadFoto: function (d) {
        var s = laes();
        var liste = s.fotos[d.sku] = s.fotos[d.sku] || [];
        var gl = liste.find(function (f) { return f.id === d.uploadId; });
        if (gl) return { navn: gl.navn, antalFotos: liste.length, gentaget: true };
        var nr = liste.length + 1;
        var navn = d.sku + '.' + (nr < 10 ? '0' + nr : nr) + '.jpg';
        liste.push(mockFil(d, navn));
        var r = s.ind.find(function (x) { return x.sku === d.sku; }); if (r) r.fotos = true;
        skriv(s); return { navn: navn, antalFotos: liste.length, gentaget: false };
      },
      hentLager: function () { var s = laes(); genberegn(s); return s.ind; },
      tilfoejSaet: function (d) {
        var s = laes();
        if (!s.log.some(function (l) { return l.dato === String(d.dato); })) throw srv('Købet ' + d.dato + ' findes ikke i Indkøbslog.');
        genberegn(s);
        var rk = s.ind.filter(function (r) { return r.dato === String(d.dato); });
        var aaben = String(d.dato) === '250000' || rk.some(function (r) { return !r.klar && r.lagerstatus !== 'Solgt'; });
        if (!aaben && !d.genaabn) throw srv('LUKKET: Købet ' + d.dato + ' er lukket, fordi alle sæt er klargjort eller solgt.');
        var sidste = -1; s.ind.forEach(function (r, i) { if (r.dato === String(d.dato)) sidste = i; });
        var nye = d.saet.map(function (x) { return { dato: String(d.dato), setnr: String(x.setnr), vaerdi: Number(x.vaerdi) || 0, ovp: !!x.ovp, kilde: x.kilde || '', sorteret: false, fotos: false, klar: false, stand: '', platform: '', noter: '', vejledning: false, komplet: false, listet: false }; });
        s.ind.splice.apply(s.ind, [sidste + 1, 0].concat(nye));
        genberegn(s); skriv(s); return H.hentBatch({ dato: d.dato });
      },
      retSaet: function (d) {
        var s = laes(); genberegn(s);
        var r = s.ind.find(function (x) { return x.sku === d.sku; });
        if (!r) throw srv('SKU ' + d.sku + ' findes ikke i Indkøb.');
        if (r.lagerstatus === 'Solgt') throw srv('Sættet er solgt og kan ikke rettes.');
        r.setnr = String(d.setnr); r.ovp = !!d.ovp; r.vaerdi = Number(d.vaerdi) || 0; r.kilde = d.kilde || '';
        genberegn(s); skriv(s); return H.hentBatch({ dato: r.dato });
      },
      fjernSaet: function (d) {
        var s = laes(); genberegn(s);
        var i = s.ind.findIndex(function (x) { return x.sku === d.sku; });
        if (i < 0) throw srv('SKU ' + d.sku + ' findes ikke i Indkøb.');
        if (s.ind[i].lagerstatus === 'Solgt') throw srv('Sættet er solgt og kan ikke fjernes.');
        var dato = s.ind[i].dato; s.ind.splice(i, 1);
        genberegn(s); skriv(s); return H.hentBatch({ dato: dato });
      },
      saetListet: function (d) {
        var s = laes(); var r = s.ind.find(function (x) { genberegn(s); return x.sku === d.sku; });
        if (!r) throw srv('SKU ' + d.sku + ' findes ikke.');
        r.listet = d.listet === true; genberegn(s); skriv(s); return r;
      },
      lavListings: function (d) {
        var s = laes(); genberegn(s);
        var rk = s.ind.filter(function (r) { return r.dato === String(d.dato) && r.klar && r.lagerstatus !== 'Solgt' && !r.listet; });
        if (!rk.length) return { antal: 0, url: '', saet: [], besked: 'Ingen sæt i købet er klar til salg og endnu ikke listet.' };
        return { antal: rk.length, url: 'https://docs.google.com/document/d/mock', saet: rk.map(function (r) {
          var db = DB[r.setnr] || ['', '', '', ''];
          return { sku: r.sku, navn: r.navn, titel: 'LEGO ' + db[1] + ' ' + r.setnr + ' ' + r.navn + ' (' + db[3] + ')' + (r.ovp ? ' OVP' : '') + (r.komplet ? ' komplett' : ''),
            zustand: 'Zustand ' + r.stand + '/10.', beskrivelse: 'Schauen Sie sich auch meine anderen LEGO-Angebote an …\n\nLEGO ' + db[1] + ' ' + r.setnr + ' ' + r.navn };
        }) };
      },
      registrerSalg: function (d) {
        var s = laes(); genberegn(s);
        var varer = (d.varer || []).filter(function (v) { return v.sku; });
        if (!varer.length) throw srv('Ingen varer i ordren.');
        var nye = varer.filter(function (v) { return /^N-/i.test(v.sku); });
        if (nye.length) {
          var fifo = nytFifo(s);
          nye.forEach(function (v) { var nr = v.sku.toUpperCase(), l = fifo[nr]; if (!l || !l.length) throw srv('Ingen flere ' + nr + ' på lager.'); var x = l.shift(); v.sku = nr + '.' + x.id; v.koebspris = x.prStk; });
        }
        varer.forEach(function (v) {
          if (/^N-/.test(v.sku)) return;
          var r = s.ind.find(function (x) { return x.sku === v.sku; });
          if (!r) throw srv('SKU ' + v.sku + ' findes ikke i Indkøb.');
          if (r.lagerstatus === 'Solgt') throw srv('SKU ' + v.sku + ' er allerede solgt.');
        });
        var kurs = 7.46, sumH = varer.reduce(function (a, v) { return a + Number(v.pris); }, 0);
        var n = function (x) { return Number(x) || 0; };
        var raekker = varer.map(function (v) {
          var r = /^N-/.test(v.sku) ? { koebspris: v.koebspris } : s.ind.find(function (x) { return x.sku === v.sku; });
          var andel = sumH ? Number(v.pris) / sumH : 0;
          var f = (Number(v.pris) + andel * (n(d.fragtInd) - n(d.gebyr) - n(d.refund))) * kurs - andel * n(d.fragtUd) - r.koebspris;
          s.salg.push({ dato: d.dato, sku: v.sku, koeber: d.koeber, pris: Number(v.pris) });
          return { sku: v.sku, indkoebspris: r.koebspris, fortjeneste: Math.round(f * 100) / 100 };
        });
        genberegn(s); skriv(s);
        return { aar: d.dato.slice(0, 4), raekker: raekker, fortjenesteOrdre: Math.round(raekker.reduce(function (a, r) { return a + r.fortjeneste; }, 0) * 100) / 100,
          saet: s.ind.filter(function (r) { return varer.some(function (v) { return v.sku === r.sku; }); }), nyt: nye.length ? nytLager(s) : null };
      },
      // ----- Retro Design (samme regler som maskinrummet; SKU/pris fra js/retro.js) -----
      retroMaerker: function () { return retroL(laes()).maerker; },
      retroOpretKoeb: function (d) {
        var R = rod.Retro, s = laes(), r = retroL(s);
        var dato = R.retroDato(d.dato); if (!dato) throw srv('Købsdato mangler eller er forkert.');
        var tilfoej = d.tilfoej === true, pris = Number(d.pris);
        if (isNaN(pris) || pris < 0 || (!tilfoej && !(pris > 0))) throw srv('Samlet pris skal være over 0.');
        if (!(d.ting || []).length) throw srv('Ingen ting i købet.');
        var log = r.log.find(function (l) { return l.dato === dato; });
        if (log && d.id && (log.ider || []).indexOf(d.id) >= 0) { var g = H.retroHentKoeb({ dato: dato }); g.gentaget = true; g.nye = []; g.omdoeb = []; return g; }
        if (log && !tilfoej) throw srv('Køb ' + dato + ' findes allerede.');
        var kendt = {}, ejer = {}, ting = [];
        r.maerker.forEach(function (m) { kendt[m.producent.toLowerCase()] = m; ejer[m.kode] = m.producent; });
        d.ting.forEach(function (l, i) {
          var type = String(l.type || '').trim(), antal = Number(l.antal);
          if (!type) throw srv('Linje ' + (i + 1) + ' mangler type.');
          if (!(antal >= 1 && antal <= 99 && Math.floor(antal) === antal)) throw srv('Linje ' + (i + 1) + ': antal skal være et helt tal fra 1 til 99.');
          var producent = String(l.producent || '').trim(), kode = String(l.kode || '').trim().toUpperCase(), model = String(l.model || '').trim();
          if (producent) {
            var k = kendt[producent.toLowerCase()];
            if (k) { if (kode && kode !== k.kode) throw srv('Producent ' + k.producent + ' har koden ' + k.kode + ' i Mærker (ikke ' + kode + ').'); kode = k.kode; producent = k.producent; }
            else {
              if (!/^[A-Z]{2,4}$/.test(kode)) throw srv('Ny producent ' + producent + ': koden skal være 2–4 store bogstaver.');
              if (ejer[kode]) throw srv('Koden ' + kode + ' bruges allerede af ' + ejer[kode] + '.');
              var ny = { producent: producent, kode: kode }; kendt[producent.toLowerCase()] = ny; ejer[kode] = producent; r.maerker.push(ny);
            }
          } else kode = '';
          for (var j = 0; j < antal; j++) ting.push({ type: type, producent: producent, kode: kode, model: model });
        });
        var eks = r.ting.filter(function (t) { return t.dato === dato; });
        var plan = R.retroPlan(dato, eks.map(function (t) { return t.sku; }), ting.map(function (t) { return R.retroDel(t.kode, t.model, t.type); }));
        if (log) { log.pris = Math.round((log.pris + pris) * 100) / 100; if (!log.hvorKoebt) log.hvorKoebt = d.hvorKoebt || ''; }
        else { log = { dato: dato, pris: pris, hvorKoebt: d.hvorKoebt || '', noter: d.noter || '', ider: [] }; r.log.unshift(log); }
        if (d.id) (log.ider = log.ider || []).push(d.id);
        plan.omdoeb.forEach(function (o) {
          var t = eks.find(function (x) { return x.sku === o[0]; }); if (t) t.sku = o[1];
          if (r.fotos[o[0]]) { r.fotos[o[1]] = r.fotos[o[0]].map(function (f) { return Object.assign({}, f, { navn: f.navn.replace(o[0], o[1]) }); }); delete r.fotos[o[0]]; }
        });
        var nye = ting.map(function (t, i) {
          return { sku: plan.skuer[i], dato: dato, type: t.type, producent: t.producent, designer: '', model: t.model, farve: '', kendetegn: '',
            stand: '', arbejde: '', koebspris: 0, fotos: false, klar: false, lagerstatus: 'På lager', noter: '' };
        });
        var sidste = -1; r.ting.forEach(function (t, i) { if (t.dato === dato) sidste = i; });
        if (sidste < 0) r.ting = nye.concat(r.ting); else r.ting.splice.apply(r.ting, [sidste + 1, 0].concat(nye));
        var alle = r.ting.filter(function (t) { return t.dato === dato; }), kp = R.retroPriser(log.pris, alle.length);
        alle.forEach(function (t, i) { t.koebspris = kp[i]; });
        skriv(s);
        var res = H.retroHentKoeb({ dato: dato });
        res.nye = nye.map(function (t) { return { sku: t.sku, type: t.type, producent: t.producent, model: t.model }; });
        res.omdoeb = plan.omdoeb; res.gentaget = false;
        return res;
      },
      retroHentKoeb: function (d) {
        var r = retroL(laes()), dato = rod.Retro.retroDato(d.dato);
        var log = r.log.find(function (l) { return l.dato === dato; });
        if (!log) throw srv('Køb ' + dato + ' findes ikke i CTS Retro.');
        var ting = r.ting.filter(function (t) { return t.dato === dato; }).map(function (t) { return Object.assign({}, t, { antalFotos: (r.fotos[t.sku] || []).length }); });
        return { dato: dato, pris: log.pris, hvorKoebt: log.hvorKoebt, antal: ting.length, noter: log.noter, ting: ting };
      },
      retroGemTing: function (d) {
        var s = laes(), r = retroL(s), t = r.ting.find(function (x) { return x.sku === d.sku; });
        if (!t) throw srv('SKU ' + d.sku + ' findes ikke i CTS Retro → Indkøb.');
        var stand = d.stand === '' || d.stand == null ? '' : Number(d.stand);
        if (stand !== '' && !(stand >= 1 && stand <= 10)) throw srv('Stand skal være 1–10.');
        ['designer', 'farve', 'kendetegn', 'arbejde', 'noter'].forEach(function (k) { t[k] = String(d[k] || '').trim(); });
        t.stand = stand === '' ? '' : String(stand); t.klar = d.klar === true;
        skriv(s); return Object.assign({}, t, { antalFotos: (r.fotos[t.sku] || []).length });
      },
      retroUploadFoto: function (d) {
        var s = laes(), r = retroL(s), t = r.ting.find(function (x) { return x.sku === d.sku; });
        if (!t) throw srv('SKU ' + d.sku + ' findes ikke i CTS Retro → Indkøb.');
        if (!d.billede) throw srv('Intet billede.');
        var liste = r.fotos[d.sku] = r.fotos[d.sku] || [];
        var gl = liste.find(function (f) { return f.id === d.uploadId; });
        if (gl) return { navn: gl.navn, antalFotos: liste.length, gentaget: true };
        var nr = liste.length + 1, navn = d.sku + '.' + (nr < 10 ? '0' + nr : nr) + '.jpg';
        liste.push(mockFil(d, navn));
        t.fotos = true; skriv(s);
        return { navn: navn, antalFotos: liste.length, gentaget: false };
      },
      // ----- Playmobil (samme regler som maskinrummet: pmHent_, pmGem_, pmNytSaet_, pmUploadFoto_) -----
      pmHent: function () {
        var s = laes(), p = pmL(s), fotos = {};
        skriv(s);
        p.dele.forEach(function (d) { fotos[d.saet] = (p.fotos[d.saet] || []).length; d.antalFotos = d.nr ? (p.fotos[d.saet + '|' + d.nr] || []).length : 0; });
        return { dele: p.dele, fotos: fotos, navne: { '3315': 'Sort ridder', '5135': 'Piratskib', '5142': 'Prinsesseslot' } };
      },
      pmGem: function (d) {
        var s = laes(), p = pmL(s), nr = String(d.nr || '').trim(), saet = String(d.saet || '').trim();
        var fund = p.dele.filter(function (x) { return x.nr === nr && x.saet === saet; });
        if (fund.length !== 1) throw srv('Delen ' + (nr || '(uden nr.)') + ' i sæt ' + saet + ' findes ikke i Playmobil-arket.');
        var x = fund[0];
        if (d.fundet !== undefined) {
          var f = d.fundet === null || d.fundet === '' ? null : Number(d.fundet);
          if (f !== null && !(f >= 0 && Math.floor(f) === f)) throw srv('Fundet skal være et helt tal (0 eller mere).');
          x.fundet = f;
        }
        if (d.ok !== undefined) x.ok = d.ok === true;
        if (d.note !== undefined) x.note = String(d.note || '');
        skriv(s); return x;
      },
      pmNytSaet: function (d) {
        var s = laes(), p = pmL(s), navn = String(d.navn || '').trim();
        if (!navn) throw srv('Skriv et navn på sættet.');
        if (navn.indexOf('·') >= 0) throw srv('Navnet må ikke indeholde "·".');
        if (p.dele.some(function (x) { return x.saet.toLowerCase() === navn.toLowerCase(); })) throw srv('Sættet "' + navn + '" findes allerede.');
        var sidste = p.dele.pop();
        p.dele.push({ r: sidste.r, nr: '', del: 'Note og fotos', skal: null, fundet: null, ok: false, saet: navn, side: '', note: '' });
        sidste.r++; p.dele.push(sidste);
        skriv(s); return H.pmHent();
      },
      pmUploadFoto: function (d) {
        var s = laes(), p = pmL(s), saet = String(d.saet || '').trim(), dnr = String(d.nr || '').trim();
        if (!p.dele.some(function (x) { return x.saet === saet && (!dnr || x.nr === dnr); })) throw srv((dnr ? 'Delen ' + dnr + ' i sæt ' : 'Sættet ') + saet + ' findes ikke i Playmobil-arket.');
        if (!d.billede) throw srv('Intet billede.');
        var nk = dnr ? saet + '|' + dnr : saet;
        var liste = p.fotos[nk] = p.fotos[nk] || [], kode = 'PM-' + rod.Retro.rens(saet) + (dnr ? '-' + rod.Retro.rens(dnr) : '');
        var gl = liste.find(function (f) { return f.id === d.uploadId; });
        if (gl) return { navn: gl.navn, antalFotos: liste.length, gentaget: true, saet: saet, nr: dnr };
        var nr = liste.length + 1, navn = kode + '.' + (nr < 10 ? '0' + nr : nr) + '.jpg';
        liste.push({ id: d.uploadId, navn: navn }); skriv(s);
        return { navn: navn, antalFotos: liste.length, gentaget: false, saet: saet, nr: dnr };
      },
      // ----- Lego-sortering (samme regler som maskinrummet: lgHent_, lgStart_, lgGem_, lgFaerdig_, lgUploadFoto_) -----
      lgHent: function (d) {
        var s = laes(); genberegn(s); var g = lgL(s), dato = String(d.dato || '');
        var dele = g.dele.filter(function (x) { return x.dato === dato; }).map(function (x) {
          var c = Object.assign({}, x); delete c.dato; c.antalFotos = (g.fotos[x.sku + '|' + x.nr + '|' + x.del] || []).length; return c; });
        var saet = s.ind.filter(function (r) { return r.dato === dato; }).map(function (r) {
          var nr = String(r.setnr).replace(/-1$/, '');
          return { sku: r.sku, setnr: r.setnr, navn: r.navn, sorteret: !!r.sorteret, komplet: !!r.komplet, harListe: !!LISTER[nr],
            startet: dele.some(function (x) { return x.sku === r.sku; }) };
        });
        var ops = g.ops || {};
        saet.forEach(function (x) { x.poser = !!ops[x.sku]; });
        return { dato: dato, saet: saet, dele: dele, poser: (g.poser || []).filter(function (p) { return p.dato === dato; }).map(function (p) { var c = Object.assign({}, p); delete c.dato; return c; }),
          opsaet: JSON.parse(JSON.stringify(ops)), plan: (g.plan || []).filter(function (p) { return dele.some(function (x) { return x.sku === p.sku; }); }) };
      },
      // ----- Pak i poser (samme regler som maskinrummet 2.9.0: lgPoseOpsaet_, lgPose_, lgPoseFaerdig_) -----
      lgPoseOpsaet: function (d) {
        var s = laes(), g = lgL(s), sku = String(d.sku || ''), antal = Number(d.antal), diverse = d.diverse === true;
        if (!(antal >= 1 && antal <= 60 && Math.floor(antal) === antal)) throw srv('Antal poser skal være et helt tal fra 1 til 60.');
        if (!g.dele.some(function (x) { return x.sku === sku; })) throw srv('Sættet ' + sku + ' er ikke startet i sorteringen.');
        g.ops = g.ops || {}; g.poser = g.poser || [];
        g.poser.filter(function (p) { return p.sku === sku && p.antal > 0; }).forEach(function (p) {
          if (lgpHoej(p.pose) > antal) throw srv('Pose ' + p.pose + ' har allerede dele – tøm den først.');
          if (p.pose === 'Diverse' && !diverse) throw srv('Diverse-posen har allerede dele – tøm den først.');
        });
        if (!g.ops[sku]) g.dele.forEach(function (x) { if (x.sku === sku) { var y = lgpSum(g, x); x.fundet = y.fundet; x.ok = y.ok; } });
        (g.plan || []).forEach(function (x) { if (x.sku !== sku) return; if (x.pose === 'Diverse') diverse = true; else antal = Math.max(antal, lgpHoej(x.pose)); });
        g.ops[sku] = { antal: antal, diverse: diverse, loes: typeof d.loes === 'boolean' ? d.loes : !!(g.ops[sku] || {}).loes };
        skriv(s); return H.lgHent({ dato: d.dato });
      },
      lgPose: function (d) {
        var s = laes(), g = lgL(s); g.ops = g.ops || {}; g.poser = g.poser || [];
        var x = g.dele.find(function (y) { return y.sku === d.sku && y.nr === String(d.nr || '').trim() && y.del === String(d.del || ''); });
        if (!x) throw srv('Delen ' + d.nr + ' (' + d.del + ') i ' + d.sku + ' findes ikke i sorteringsarket.');
        var ops = g.ops[x.sku], pose = String(d.pose || ''), antal = Number(d.antal);
        if (!ops) throw srv('Vælg først antal poser for ' + x.sku + '.');
        var gyldig = pose === 'Monteret' ? lgpMaerkat(x) : pose === 'Diverse' ? ops.diverse : pose.indexOf('+') > 0 ? (g.plan || []).some(function (p) { return p.sku === x.sku && p.pose === pose; })
          : /^\d+$/.test(pose) && Number(pose) >= 1 && Number(pose) <= ops.antal && !lgpGrupper(g, x.sku)[pose];
        if (!gyldig) throw srv(pose === 'Monteret' ? 'Kun mærkatark kan markeres som monteret.' : 'Posen "' + pose + '" findes ikke for ' + x.sku + '.');
        if (!(antal >= 0 && Math.floor(antal) === antal)) throw srv('Antal skal være et helt tal (0 eller mere).');
        var andre = 0; g.poser.forEach(function (p) { if (lgpSamme(p, x) && p.pose !== pose) andre += p.antal; });
        if (andre + antal > x.skal) throw srv(x.del + ' (' + x.nr + '): kun ' + Math.max(0, x.skal - andre) + ' tilbage at lægge i pose ' + pose + ' (skal være ' + x.skal + ').');
        g.poser = g.poser.filter(function (p) { return !(lgpSamme(p, x) && p.pose === pose); });
        if (antal > 0) g.poser.push({ dato: x.dato, sku: x.sku, nr: x.nr, del: x.del, pose: pose, antal: antal });
        var y = lgpSum(g, x); x.fundet = y.fundet; x.ok = y.ok;
        skriv(s);
        var c = Object.assign({}, x); delete c.dato;
        return { del: c, poser: g.poser.filter(function (p) { return lgpSamme(p, x); }).map(function (p) { var q = Object.assign({}, p); delete q.dato; return q; }) };
      },
      lgPoseFaerdig: function (d) {
        var s = laes(); genberegn(s); var g = lgL(s), r = s.ind.find(function (x) { return x.sku === d.sku; });
        if (!r) throw srv('SKU ' + d.sku + ' findes ikke i Indkøb.');
        var ops = (g.ops || {})[r.sku]; if (!ops) throw srv('Sættet pakkes ikke i poser.');
        var dele = g.dele.filter(function (x) { return x.sku === r.sku; }), poser = (g.poser || []).filter(function (p) { return p.sku === r.sku && p.antal > 0; });
        var mangler = [], noter = [], ikke = [];
        dele.forEach(function (x) {
          var m = x.skal - (lgpSum(g, x).fundet || 0);
          if (m > 0) { mangler.push(m + ' x ' + x.del + ' (' + x.nr + ')'); ikke.push({ nr: x.nr, del: x.del, mangler: m, type: x.type }); }
          if (String(x.note).trim()) noter.push(x.del + ' (' + x.nr + '): ' + String(x.note).trim());
        });
        var t = []; if (mangler.length) t.push('Missing: ' + mangler.join(', ')); if (noter.length) t.push(noter.join('; '));
        var gr = lgpGrupper(g, r.sku), sm = Object.keys(gr), fys = ops.antal - sm.length + sm.filter(function (n) { return gr[n].split('+')[0] === n; }).length;
        t.push((sm.length ? 'Packed in ' + fys + ' bags, numbered 1–' : 'Packed in numbered bags 1–') + ops.antal + ' matching the instructions' + (sm.length ? ' (bags opened together share one bag)' : '') + (ops.diverse ? ' (+ misc bag)' : ''));
        var tekst = t.join('\n'), komplet = !mangler.length;
        if (d.vis === true) {
          var orden = function (p) { return p === 'Diverse' ? 1000 : p === 'Monteret' ? 1001 : parseInt(p, 10); }, ind = {};
          poser.forEach(function (p) {
            var b = ind[p.pose] = ind[p.pose] || { pose: p.pose, stk: 0, dele: [] }, x = dele.find(function (y) { return lgpSamme(y, p); });
            b.stk += p.antal; b.dele.push({ nr: p.nr, del: p.del, antal: p.antal, type: x ? x.type : 'Del' });
          });
          return { sku: r.sku, tekst: tekst, komplet: komplet, mangler: mangler.length, ikkeLagt: ikke, antal: ops.antal, diverse: ops.diverse,
            poser: Object.keys(ind).map(function (k) { return ind[k]; }).sort(function (a, b) { return orden(a.pose) - orden(b.pose); }) };
        }
        dele.forEach(function (x) { x.fundet = lgpSum(g, x).fundet || 0; x.ok = true; });
        if (String(r.noter || '').indexOf(tekst) < 0) r.noter = r.noter ? r.noter + '\n' + tekst : tekst;
        r.sorteret = true; r.komplet = komplet;
        genberegn(s); skriv(s); return r;
      },
      lgStart: function (d) {
        var s = laes(); genberegn(s); var g = lgL(s), r = s.ind.find(function (x) { return x.sku === d.sku; });
        if (!r) throw srv('SKU ' + d.sku + ' findes ikke i Indkøb.');
        var liste = LISTER[String(r.setnr).replace(/-1$/, '')];
        if (!liste) throw srv('Ingen sorteringsliste for ' + r.setnr + ' ' + r.navn + '. Kopiér listen fra BrickLink (List) og sæt den ind i samtalen med Claude.');
        if (!g.dele.some(function (x) { return x.sku === r.sku; })) {
          liste.forEach(function (l) { g.raekke++; g.dele.push({ r: g.raekke, dato: r.dato, sku: r.sku, nr: l[0], del: l[1], skal: l[2], fundet: null, ok: false, type: l[3], note: '' }); });
          g.plan = (g.plan || []).concat((PLANER[String(r.setnr).replace(/-1$/, '')] || []).map(function (p) { return { sku: r.sku, nr: p[0], del: p[1], pose: p[2], antal: p[3] }; }));
        }
        skriv(s); return H.lgHent({ dato: r.dato });
      },
      lgGem: function (d) {
        var s = laes(), g = lgL(s);
        var x = g.dele.find(function (y) { return y.sku === d.sku && y.nr === String(d.nr || '').trim() && y.del === String(d.del || ''); });
        if (!x) throw srv('Delen ' + d.nr + ' (' + d.del + ') i ' + d.sku + ' findes ikke i sorteringsarket.');
        if ((d.fundet !== undefined || d.ok !== undefined) && (g.ops || {})[x.sku]) throw srv(PAKKES);
        if (d.fundet !== undefined) {
          var f = d.fundet === null || d.fundet === '' ? null : Number(d.fundet);
          if (f !== null && !(f >= 0 && Math.floor(f) === f)) throw srv('Fundet skal være et helt tal (0 eller mere).');
          x.fundet = f;
        }
        if (d.ok !== undefined) x.ok = d.ok === true;
        if (d.note !== undefined) x.note = String(d.note || '');
        skriv(s); var c = Object.assign({}, x); delete c.dato; return c;
      },
      lgGemAlle: function (d) {
        var s = laes(), g = lgL(s), dele = g.dele.filter(function (y) { return y.sku === String(d.sku || '') && y.dato === String(d.dato || ''); });
        if (!dele.length) throw srv('Sættet ' + d.sku + ' er ikke startet i sorteringen.');
        if ((g.ops || {})[String(d.sku)]) throw srv(PAKKES);
        dele.forEach(function (x) { if (!x.ok) { x.fundet = x.skal; x.ok = true; } });
        skriv(s); return H.lgHent({ dato: d.dato });
      },
      lgFaerdig: function (d) {
        var s = laes(); genberegn(s); var g = lgL(s), r = s.ind.find(function (x) { return x.sku === d.sku; });
        if (!r) throw srv('SKU ' + d.sku + ' findes ikke i Indkøb.');
        var dele = g.dele.filter(function (x) { return x.sku === r.sku; });
        if (!dele.length) throw srv('Sættet er ikke startet i sorteringen.');
        if ((g.ops || {})[r.sku]) throw srv(PAKKES);
        var tilbage = dele.filter(function (x) { return !x.ok; }).length;
        if (tilbage) throw srv('Ikke alle dele er krydset af (' + tilbage + ' tilbage).');
        var mangler = [], noter = [];
        dele.forEach(function (x) {
          var m = x.fundet === null ? 0 : x.skal - x.fundet;
          if (m > 0) mangler.push(m + ' x ' + x.del + ' (' + x.nr + ')');
          if (String(x.note).trim()) noter.push(x.del + ' (' + x.nr + '): ' + String(x.note).trim());
        });
        var t = []; if (mangler.length) t.push('Missing: ' + mangler.join(', ')); if (noter.length) t.push(noter.join('; '));
        var tekst = t.join('\n'), komplet = !mangler.length;
        if (d.vis === true) return { sku: r.sku, tekst: tekst, komplet: komplet, mangler: mangler.length };
        if (tekst && String(r.noter || '').indexOf(tekst) < 0) r.noter = r.noter ? r.noter + '\n' + tekst : tekst;
        r.sorteret = true; r.komplet = komplet;
        genberegn(s); skriv(s); return r;
      },
      // Billeder af dele (2.5.0): i testtilstand findes alle billeder undtagen dem, der starter med "3005" (så tom firkant kan testes)
      lgBilleder: function (d) {
        var res = {}; (d.navne || []).slice(0, 60).forEach(function (n) {
          if (!/^3005-/.test(n)) res[n] = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
        }); return { billeder: res };
      },
      // Løse dele (samme regler som maskinrummet 2.12.0: ldHent_, ldGem_, ldBrug_)
      ldHent: function () { var s = laes(); return { dele: (s.ld || []).map(function (x, i) { return Object.assign({ r: i + 3 }, x); }) }; },
      ldGem: function (d) {
        var s = laes(); s.ld = s.ld || [];
        var type = d.type === 'Minifigur' ? 'Minifigur' : 'Del', stand = Number(d.stand) || 8;
        if (!String(d.nr || '').trim()) throw srv('Delnummer mangler.');
        if (!String(d.koeb || '').trim()) throw srv('Vælg hvilket køb delen kommer fra.');
        if (type === 'Del' && !d.farve) throw srv('Vælg en farve.');
        if (d.antal !== undefined && !(d.antal >= 0 && Math.floor(d.antal) === d.antal)) throw srv('Antal skal være et helt tal (0 eller mere).');
        var find = function (st) { return s.ld.find(function (y) { return y.koeb === String(d.koeb) && y.nr === d.nr && y.farve === (d.farve || '') && y.type === type && y.stand === st; }); };
        var x = find(stand);
        if (d.nyStand !== undefined) {
          var maal = find(d.nyStand);
          if (!x && !maal) throw srv('Delen ' + d.nr + ' findes ikke i Løse dele.');
          if (x && d.nyStand !== stand) { if (maal) { maal.antal += x.antal; s.ld.splice(s.ld.indexOf(x), 1); } else x.stand = d.nyStand; }
        } else if (!x) s.ld.push({ koeb: String(d.koeb), nr: d.nr, navn: d.navn || '', farve: d.farve || '', type: type, antal: d.antal || 0, stand: stand, placering: d.placering || '', note: d.note || '', farveId: d.farveId === undefined ? '' : d.farveId, billede: d.billede || '' });
        else ['antal', 'placering', 'note'].forEach(function (k) { if (d[k] !== undefined) x[k] = d[k]; });
        skriv(s); return H.ldHent();
      },
      ldBrug: function (d) {
        var s = laes(), g = lgL(s), v = d.vare || {}; s.ld = s.ld || []; s.ldLog = s.ldLog || [];
        var x = g.dele.find(function (y) { return y.sku === d.sku && y.nr === d.nr && y.del === d.del; });
        if (!x) throw srv('Delen findes ikke i sorteringsarket.');
        var ud = function () { var c = Object.assign({}, x); delete c.dato; return { del: c, dele: H.ldHent().dele }; };
        if (s.ldLog.some(function (l) { return l.id === d.id; })) return ud();
        if ((g.ops || {})[x.sku]) throw srv(PAKKES);
        var vare = s.ld.find(function (y) { return y.koeb === v.koeb && y.nr === v.nr && y.farve === v.farve && y.type === v.type && y.stand === v.stand; });
        if (!vare || vare.antal < d.antal) throw srv('Der er kun ' + (vare ? vare.antal : 0) + ' stk. på lager.');
        if ((x.fundet || 0) + d.antal > x.skal) throw srv('Der mangler ikke så mange.');
        vare.antal -= d.antal; x.fundet = (x.fundet || 0) + d.antal;
        s.ldLog.push({ id: d.id, koeb: vare.koeb, nr: vare.nr, antal: d.antal, sku: x.sku });
        skriv(s); return ud();
      },
      lgUploadFoto: function (d) {
        var s = laes(), g = lgL(s);
        if (!d.billede) throw srv('Intet billede.');
        if (!g.dele.some(function (y) { return y.sku === d.sku && y.nr === d.nr && y.del === d.del; })) throw srv('Delen findes ikke i sorteringsarket.');
        var k = d.sku + '|' + d.nr + '|' + d.del, liste = g.fotos[k] = g.fotos[k] || [];
        var gl = liste.find(function (f) { return f.id === d.uploadId; });
        if (gl) return { navn: gl.navn, antalFotos: liste.length, gentaget: true, sku: d.sku, nr: d.nr, del: d.del };
        var R = rod.Retro, nr = liste.length + 1, navn = d.sku + '-' + R.rens(d.nr) + '-' + R.rens(d.del).slice(0, 30) + '.' + (nr < 10 ? '0' + nr : nr) + '.jpg';
        liste.push({ id: d.uploadId, navn: navn }); skriv(s);
        return { navn: navn, antalFotos: liste.length, gentaget: false, sku: d.sku, nr: d.nr, del: d.del };
      },
      hentAlt: function () {
        var s = laes(); genberegn(s);
        return {
          db: Object.keys(DB).map(function (k) { return [k].concat(DB[k]); }).concat(Object.keys(s.db || {}).map(function (k) { return [k].concat(s.db[k]); })),
          salg: Object.keys(SALG).map(function (k) { var x = SALG[k]; return [k, x.gns, x.antal, x.hoejeste, x.laveste]; }),
          lager: s.ind.map(function (r) { var c = Object.assign({}, r); delete c.antalFotos; return c; }),
          log: s.log.map(function (l) { return [l.dato, l.pris]; }),
          kurs: { '2025': 7.46, '2026': 7.46 },
          nyt: nytLager(s)
        };
      }
    };
    function srv(t) { var e = new Error(t); e.fraServer = true; return e; }
    function nytFifo(s) {
      var solgt = {}; (s.salg || []).forEach(function (x) { var m = /^N-.+\.(K\d+)$/.exec(x.sku); if (m) solgt[m[1]] = (solgt[m[1]] || 0) + 1; });
      var res = {}; (s.nk || []).forEach(function (r) { var l = res[r.lagernr] = res[r.lagernr] || []; for (var i = 0; i < r.antal - (solgt[r.id] || 0); i++) l.push(r); });
      return res;
    }
    function nytLager(s) {
      var fifo = nytFifo(s), set = {}, ud = [];
      (s.nk || []).forEach(function (r) {
        if (!set[r.lagernr]) { set[r.lagernr] = { lagernr: r.lagernr, setnr: r.setnr, navn: r.navn, tema: r.tema, koebt: 0, paaLager: 0, fotos: ((s.nfoto || {})[r.lagernr] || []).length, naesteKoebspris: null }; ud.push(set[r.lagernr]); }
        set[r.lagernr].koebt += r.antal;
      });
      ud.forEach(function (x) { var l = fifo[x.lagernr] || []; x.paaLager = l.length; x.naesteKoebspris = l.length ? l[0].prStk : null; });
      return ud;
    }
    // Test-data: rene sorteringslister (udsnit) – [Item No, Beskrivelse, Antal, Type]
    var LISTER = { '6086': [['3004', 'Black Brick 1 x 2', 10, 'Del'], ['3004', 'Light Gray Brick 1 x 2', 89, 'Del'], ['3005', 'Light Gray Brick 1 x 1', 4, 'Del'],
      ['4491a', 'Black Horse Saddle with Clip', 1, 'Del'], ['cas108', 'Crusader Axe - Blue Legs with Black Hips', 2, 'Minifigur']],
      // Udsnit af 7965 (Pak i poser – med mærkatark)
      '7965': [['7965stk01', 'Sticker Sheet for Set 7965 - (95690/4622110)', 1, 'Del'], ['3023', 'Black Plate 1 x 2', 60, 'Del'], ['2723', 'Black Technic, Disk 3 x 3', 6, 'Del'],
        ['sw0011a', 'Chewbacca - Reddish Brown', 1, 'Minifigur']],
      // Udsnit af 10262 (Pak i poser med posetal fra manualen)
      '10262': [['10262stk01', 'Sticker Sheet for Set 10262 - (38827/6227644)', 1, 'Del'], ['3023', 'Black Plate 1 x 2', 26, 'Del'], ['2780', 'Black Technic, Pin with Short Friction Ridges', 31, 'Del'],
        ['15413', 'Black Tire 49.5 x 20', 4, 'Del'], ['2637', 'Red Technic, Link 1 x 16', 1, 'Del'], ['96874', 'Orange Brick and Axle Separator', 1, 'Del']] };
    // Test-data: fanen "Poser" i den rene liste – [Item No, Beskrivelse, Pose, Antal]
    // v45: poser, der åbnes sammen ("1+2")
    function lgpHoej(p) { return /^\d+(\+\d+)*$/.test(p) ? Math.max.apply(null, p.split('+').map(Number)) : 0; }
    function lgpGrupper(g, sku) { var u = {}; (g.plan || []).forEach(function (x) { if (x.sku === sku && x.pose.indexOf('+') > 0) x.pose.split('+').forEach(function (n) { u[n] = x.pose; }); }); return u; }
    // Opdigtet plan til 9999: 49 poser, hvor 1+2 og 47+48+49 åbnes sammen
    // Udsnit af 60179 (figurens dele bag figuren, v47)
    LISTER['60179'] = [['3710', 'Blue Plate 1 x 4', 1, 'Del'], ['cty0858', 'Helicopter Pilot', 1, 'Minifigur'], ['970c00', 'Medium Blue Hips and Legs (cty0858)', 1, 'Del'], ['2446', 'White Helmet, Standard (cty0858)', 1, 'Del'],
      ['3626pb0641', 'Yellow Minifig Head Hero / Pit Crew (cty0858)', 1, 'Del'], ['cty0857', 'Skier', 1, 'Minifigur'], ['970c00', 'Lime Hips and Legs (cty0857)', 1, 'Del'], ['46303', 'White Helmet, Sports (cty0857)', 1, 'Del'],
      ['2780', 'Black Technic, Pin with Short Friction Ridges (Extra)', 1, 'Del'], ['6239pb077', 'Yellow Tail Shuttle - Set 60179 (Counterpart)', 1, 'Del']];
    LISTER['9999'] = [['3023', 'Black Plate 1 x 2', 50, 'Del'], ['3004', 'Black Brick 1 x 2', 5, 'Del'], ['tst001', 'Testfigur', 1, 'Minifigur']];
    var PLANER = { '9999': [['3004', 'Black Brick 1 x 2', '1+2', 3], ['tst001', 'Testfigur', '1+2', 1], ['3023', 'Black Plate 1 x 2', '1+2', 4],
      ['3023', 'Black Plate 1 x 2', '47+48+49', 2], ['3004', 'Black Brick 1 x 2', '47+48+49', 2]].concat(Array.apply(null, Array(44)).map(function (_, i) { return ['3023', 'Black Plate 1 x 2', String(i + 3), 1]; })), '10262': [['3023', 'Black Plate 1 x 2', '1', 6], ['3023', 'Black Plate 1 x 2', '2', 13], ['3023', 'Black Plate 1 x 2', '3', 2], ['3023', 'Black Plate 1 x 2', '4', 5],
      ['2780', 'Black Technic, Pin with Short Friction Ridges', '1', 27], ['2780', 'Black Technic, Pin with Short Friction Ridges', '2', 3], ['2780', 'Black Technic, Pin with Short Friction Ridges', '4', 1],
      ['15413', 'Black Tire 49.5 x 20', '4', 4], ['2637', 'Red Technic, Link 1 x 16', '1', 1], ['96874', 'Orange Brick and Axle Separator', 'Diverse', 1]] };
    function lgL(s) { s.lg = s.lg || { raekke: 1, dele: [], fotos: {} }; return s.lg; }
    var PAKKES = 'Sættet pakkes i poser – brug "Pak i poser".';
    function lgpSamme(a, b) { return a.sku === b.sku && a.nr === b.nr && a.del === b.del; }
    function lgpMaerkat(x) { return /sticker sheet/i.test(String(x.del)) || /stk\d*$/i.test(String(x.nr)); }
    function lgpSum(g, x) {
      var sum = 0, har = false; (g.poser || []).forEach(function (p) { if (lgpSamme(p, x)) { sum += p.antal; har = true; } });
      return { fundet: har ? sum : null, ok: sum === x.skal };
    }
    // Test-data: et lille udsnit af "Playmobil alle sæt"
    function pmL(s) {
      if (!s.pm) {
        var r = 14, d = [];
        function del(nr, navn, skal, saet, side, fundet, ok, note) { d.push({ r: r++, nr: nr, del: navn, skal: skal, fundet: fundet === undefined ? null : fundet, ok: !!ok, saet: saet, side: side, note: note || '' }); }
        del('30 24 8540', 'Horse saddle (blue)', 1, '3315', 's.1', 0, false);
        del('30 67 1760', 'Horse (new-style), left foot forward (black)', 1, '3315', 's.1', 2, true);
        del('30 20 1002', 'Arm greave, wing shape at shoulder', 2, '3315', 's.2');
        del('30 24 7480', 'Sword, long, curvy handle (grey)', 1, '3315', 's.2');
        del('30 00 9612', 'Pirate, bald with yellow headband, blue vest over white shirt', 1, '5135', 's.13', 1, true, 'mangler bandana');
        del('30 28 2120', 'Loop to secure sail (black)', 20, '5135', 's.16', 13, false);
        del('30 24 7480', 'Sword, long, curvy handle (grey)', 1, '5135', 's.16');
        del('30 89 5932', 'Butterfly (yellow)', 1, '5142', 's.26');
        s.pm = { dele: d, fotos: {} };
      }
      return s.pm;
    }
    function retroL(s) { s.retro = s.retro || { log: [], ting: [], maerker: [], fotos: {} }; return s.retro; }
    // Fotos (v35): et lille billede gemmes i testtilstand, så det kan vises og redigeres
    function mockFil(d, navn) {
      var f = { id: d.uploadId, navn: navn, kb: Math.round(d.billede.length * 0.75 / 1024) };
      if (d.billede.length < 150000) f.b64 = d.billede;
      return f;
    }
    function mockFotoListe(s, type, sku) {
      if (type === 'brugt') { genberegn(s); if (!s.ind.some(function (x) { return x.sku === sku; })) throw srv('SKU ' + sku + ' findes ikke i Indkøb.'); return (s.fotos[sku] = s.fotos[sku] || []); }
      if (type === 'nyt') { s.nfoto = s.nfoto || {}; return (s.nfoto[sku] = s.nfoto[sku] || []); }
      if (type === 'retro') { var r = retroL(s); r.fotos = r.fotos || {}; return (r.fotos[sku] = r.fotos[sku] || []); }
      throw srv('Ukendt fototype: ' + type);
    }
    function mockFotoSvar(s, type, sku, l, nummerer) {
      if (nummerer) l.forEach(function (f, i) { f.navn = sku + '.' + ('0' + (i + 1)).slice(-2) + '.jpg'; });
      if (type === 'brugt') { var r = s.ind.find(function (x) { return x.sku === sku; }); if (r) r.fotos = l.length > 0; }
      if (type === 'retro') { var t = retroL(s).ting.find(function (x) { return x.sku === sku; }); if (t) t.fotos = l.length > 0; }
      skriv(s);
      return { sku: sku, antal: l.length, fotos: l.map(function (f, i) {
        return { id: 'd-' + f.id, navn: f.navn, nr: i + 1, upload: f.id, thumb: '' };   // appen bruger telefonens egen miniature
      }) };
    }
    function mockFotoFind(l, id) {
      var i = l.findIndex(function (f) { return 'd-' + f.id === id; });
      if (i < 0) throw srv('Fotoet findes ikke længere. Tryk "Hent fotos igen".');
      return i;
    }
    H.fotoListe = function (d) { var s = laes(), l = mockFotoListe(s, d.type, d.sku); return mockFotoSvar(s, d.type, d.sku, l, false); };
    H.fotoHent = function (d) {
      var l = mockFotoListe(laes(), d.type, d.sku), f = l[mockFotoFind(l, d.id)];
      if (!f.b64) throw srv('Testfoto uden billede.');
      return { id: d.id, mime: 'image/jpeg', billede: f.b64 };
    };
    H.fotoSlet = function (d) {
      var s = laes(), l = mockFotoListe(s, d.type, d.sku), i = l.findIndex(function (f) { return 'd-' + f.id === d.id; });
      if (i >= 0) l.splice(i, 1);
      return mockFotoSvar(s, d.type, d.sku, l, true);
    };
    H.fotoErstat = function (d) {
      var s = laes(), l = mockFotoListe(s, d.type, d.sku);
      if (!l.some(function (f) { return f.id === d.uploadId; })) {
        var i = mockFotoFind(l, d.id);
        l[i] = mockFil(d, l[i].navn);
      }
      return mockFotoSvar(s, d.type, d.sku, l, false);
    };
    H.fotoRaekkefoelge = function (d) {
      var s = laes(), l = mockFotoListe(s, d.type, d.sku), ids = d.ids || [];
      if (ids.length !== l.length) throw srv('Fotoene er ændret i mellemtiden. Tryk "Hent fotos igen".');
      var ny = ids.map(function (id) { return l[mockFotoFind(l, id)]; });
      l.splice.apply(l, [0, l.length].concat(ny));
      return mockFotoSvar(s, d.type, d.sku, l, true);
    };
    async function kald(handling, data) {
      await vent(150);
      if (navigator.onLine === false) throw new Error('Ingen forbindelse (simuleret).');
      if (!H[handling]) throw srv('Ukendt handling: ' + handling);
      return JSON.parse(JSON.stringify(H[handling](data || {})));
    }
    return { kald: kald, nulstil: function () { localStorage.removeItem(NOEGLE); } };
  })();

  rod.Api = { kald: kald, indstillinger: indstillinger, gemIndstillinger: gemIndstillinger, erMock: erMock, Mock: Mock };
})(this);
