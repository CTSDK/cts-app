// CTS-appen – skærme og flow
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var B = window.Beregn, Api = window.Api, Foto = window.Foto, Beskaer = window.Beskaer, Data = window.Data;
  var KILDER_MANUEL = ['BrickLink', 'eBay', 'Egen vurdering'];
  var KLADDE = 'cts.kladde';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(t) { var el = $('toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 3000); }
  function iDag() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }

  // Lille logo foran overskriften på alle sider undtagen Hjem
  document.querySelectorAll('.top h2').forEach(function (h) {
    var i = document.createElement('img'); i.src = 'icons/logo-ikon.png'; i.alt = ''; i.className = 'top-logo';
    h.parentNode.insertBefore(i, h);
  });

  // ================= Tilføj sæt til DB =================
  var dbNy = null;
  function dbKnap(nr, efter) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'link db-knap'; b.textContent = 'Tilføj til DB';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); aabnDbNy(nr, efter); });
    return b;
  }
  function aabnDbNy(nr, efter) {
    dbNy = { nr: Data.dbNummer(nr), efter: efter };
    $('dbny-nr').textContent = dbNy.nr;
    ['dbny-navn', 'dbny-tema', 'dbny-undertema', 'dbny-aar'].forEach(function (id) { $(id).value = ''; });
    $('dbny-temaer').innerHTML = Data.temaer().map(function (t) { return '<option value="' + esc(t) + '">'; }).join('');
    $('dbny-fejl').hidden = true;
    $('dbny').hidden = false; $('dbny-navn').focus();
  }
  $('dbny-annuller').addEventListener('click', function () { $('dbny').hidden = true; dbNy = null; });
  $('dbny-gem').addEventListener('click', async function () {
    if (!dbNy) return;
    var f = $('dbny-fejl'); f.hidden = true;
    try {
      var o = await Data.tilfoejDb({ setnr: dbNy.nr, navn: $('dbny-navn').value, tema: $('dbny-tema').value, undertema: $('dbny-undertema').value, aar: $('dbny-aar').value });
      var efter = dbNy.efter; $('dbny').hidden = true; dbNy = null;
      toast(o.navn + ' er tilføjet til DB' + (Data.status().online ? '' : ' – sendes, når der er net'));
      if (efter) efter(o);
    } catch (e) { f.textContent = e.message; f.hidden = false; }
  });

  // ================= Navigation =================
  var aktiv = 'hjem';
  function gaa(navn) {
    if (kameraer[aktiv] && navn !== aktiv) kameraer[aktiv].stop();
    if (aktiv === 'lgs' && navn !== 'lgs') lgSendAlt();
    if (aktiv === 'ld' && navn !== 'ld') ldSendAlt();
    if (!fm.travl) $('fm').hidden = true;
    document.querySelectorAll('.visning').forEach(function (v) { v.hidden = v.id !== 'v-' + navn; });
    aktiv = navn;
    var fane = { forside: 'hjem', retro: 'hjem', rk1: 'hjem', rk2: 'hjem', lgs: 'koeb1', koeb2: 'koeb1', nyt: 'koeb1', nytlager: 'lager', nytfoto: 'lager', ld: 'lager', koeb3: k3 && k3.fra === 'lager' ? 'lager' : 'koeb1', indstillinger: 'mere', udbakke: 'mere' }[navn] || navn;
    document.querySelectorAll('[data-fane]').forEach(function (b) { b.classList.toggle('til', b.getAttribute('data-fane') === fane); });
    window.scrollTo(0, 0);
    if (navn === 'hjem') tjekForbindelse();
    if (navn === 'indstillinger') visIndstillinger();
    if (navn === 'koeb1') visKoeb1();
    if (navn === 'koeb2') visKoeb2();
    if (navn === 'nyt') visNyt();
    if (navn === 'nytlager') visNytLager();
    if (navn === 'ld') visLd();
    if (navn === 'nytfoto') visNytFoto();
    if (navn === 'lager') visLager();
    if (navn === 'udbakke') tegnUdbakke();
    if (navn === 'salg') visSalg();
    if (navn === 'retro') Data.retroHentMaerker();
    if (navn === 'rk1') visRk1();
  }
  // Lager i menubjælken: åbner den lagerfane, man sidst brugte (Brugt / Nyt LEGO)
  var sidsteLager = 'lager';
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-gaa]');
    if (!g || g.disabled) return;
    var maal = g.getAttribute('data-gaa');
    if (maal === 'lagerfane') maal = sidsteLager;
    if (maal === 'lager' || maal === 'nytlager' || maal === 'ld') sidsteLager = maal;
    $('koebvalg').hidden = true;
    gaa(maal);
  });
  // Nyt køb i menubjælken: vælg brugt køb eller nyt LEGO-køb
  $('fb-koeb').addEventListener('click', function () { $('koebvalg-koeb').hidden = true; $('koebvalg').hidden = false; });
  // v38: "Tilføj sæt til et køb" – vælg købet (nyeste øverst, 250000 Eget LEGO nederst) → klargøring med "Tilføj sæt" åben
  $('koebvalg-tilfoej').addEventListener('click', function () {
    var antal = {};
    Data.lager().forEach(function (r) { var d = String(r.dato); antal[d] = (antal[d] || 0) + 1; });
    var datoer = Object.keys(antal).sort(function (a, b) { return (a === '250000') - (b === '250000') || (a < b ? 1 : a > b ? -1 : 0); });
    if (!datoer.length) { toast('Ingen køb fundet – er data hentet?'); return; }
    $('kv-dato').innerHTML = datoer.map(function (d) {
      return '<option value="' + esc(d) + '">' + esc(d) + (d === '250000' ? ' – Eget LEGO' : '') + ' (' + antal[d] + ' sæt)</option>';
    }).join('');
    $('koebvalg-koeb').hidden = false; $('kv-dato').focus();
  });
  $('kv-videre').addEventListener('click', function () {
    var d = $('kv-dato').value; if (!d) return;
    $('koebvalg').hidden = true;
    aabnKlargoering(d, null, 'forside');
    $('k3-tilfoej').click();
  });
  $('koebvalg-luk').addEventListener('click', function () { $('koebvalg').hidden = true; });
  $('koebvalg').addEventListener('click', function (e) { if (e.target === this) this.hidden = true; });

  // ================= Forside / forbindelse =================
  function tjekForbindelse() {
    var el = $('forbindelse');
    var ind = Api.indstillinger();
    if (!Api.erMock() && (!ind.url || !ind.noegle)) { el.textContent = 'Ikke forbundet – gå til Indstillinger'; el.className = 'status fejl'; return; }
    // Fjern en gammel "Ikke forbundet"-besked, nu hvor adresse og nøgle er udfyldt
    if (/Indstillinger/.test(el.textContent)) { el.textContent = 'Tjekker forbindelse …'; el.className = 'status'; }
    Data.hentAlt();
    visStatus();
  }

  // Statuslinje på forsiden + bjælke øverst på alle sider
  function visStatus() {
    var st = Data.status(), v = Data.venter().length, f = Data.fejlede().length;
    var t, kl;
    if (f) { t = '⚠ ' + f + ' fejlede · ' + v + ' venter – tryk for at se'; kl = 'fejl'; }
    else if (!st.online) { t = 'Offline' + (v ? ' · ' + v + ' venter på net' : ' · alt er sendt'); kl = 'offline'; }
    else if (v || st.sender) { t = 'Sender … ' + v + ' tilbage'; kl = 'sender'; }
    else { t = ''; kl = ''; }
    var bar = $('netbar'); bar.textContent = t; bar.className = 'netbar ' + kl; bar.hidden = !t;
    $('m-venter').textContent = f ? f + ' fejlede · ' + v + ' venter' : v ? v + ' venter' : 'Alt er sendt';
    var el = $('forbindelse');
    if (el && el.className.indexOf('fejl') >= 0 && /Indstillinger/.test(el.textContent)) return;
    var hentet = Data.hentetTid();
    if (st.henter && !hentet) { el.textContent = 'Henter data fra Sheets …'; el.className = 'status'; }
    else if (st.online) { el.textContent = '✓ Forbundet' + (v ? ' · ' + v + ' venter' : ' · alt er sendt'); el.className = 'status ok'; }
    else { el.textContent = 'Offline – arbejder på kopien fra ' + (hentet ? new Date(hentet).toLocaleString('da-DK', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '(ingen kopi endnu)'); el.className = 'status fejl'; }
  }
  $('netbar').addEventListener('click', function () { gaa('udbakke'); });

  function visIndstillinger() {
    var ind = Api.indstillinger();
    $('ind-url').value = ind.url || ''; $('ind-noegle').value = ind.noegle || ''; $('ind-status').textContent = '';
  }
  $('ind-gem').addEventListener('click', async function () {
    var url = $('ind-url').value.trim(), noegle = $('ind-noegle').value.trim(), st = $('ind-status');
    st.className = 'besked';
    if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(url)) { st.className = 'besked fejl'; st.textContent = 'Adressen skal starte med https://script.google.com/ og slutte på /exec.'; return; }
    if (noegle.length < 20) { st.className = 'besked fejl'; st.textContent = 'Nøglen ser for kort ud. Kopiér den fra regnearket: CTS → Vis API-nøgle.'; return; }
    Api.gemIndstillinger({ url: url, noegle: noegle });
    st.textContent = 'Tester …';
    try { var p = await Api.kald('ping', {}, 2); st.textContent = '✓ Forbundet til "' + p.ark + '" (version ' + p.version + ').'; }
    catch (e) { st.className = 'besked fejl'; st.textContent = 'Gemt, men forbindelsen fejlede: ' + e.message; }
  });

  // ================= Nyt køb – kladde =================
  var koeb = null;
  var navnEl = new WeakMap(), timere = new WeakMap(); // linje → navnefelt/timer (ikke i kladden)
  function nyKoeb() { return { iso: iDag(), pris: '', linjer: [tomLinje()] }; }
  function tomLinje() { return { setnr: '', ovp: true, opslag: null, vaerdi: '', kilde: '' }; }
  function gemKladde() { try { localStorage.setItem(KLADDE, JSON.stringify(koeb)); } catch (e) { /* ignorer */ } }
  function hentKladde() { try { return JSON.parse(localStorage.getItem(KLADDE)); } catch (e) { return null; } }
  function sletKladde() { localStorage.removeItem(KLADDE); koeb = null; }

  // ================= Side 1 =================
  function visKoeb1() {
    if (!koeb) koeb = hentKladde() || nyKoeb();
    $('k1-dato').value = koeb.iso; $('k1-pris').value = koeb.pris;
    opdaterBatchId(); tegnLinjer(); $('k1-fejl').textContent = '';
  }
  function opdaterBatchId() { $('k1-batch').textContent = B.batchId(koeb.iso) || '–'; }
  $('k1-dato').addEventListener('change', function () { koeb.iso = this.value; opdaterBatchId(); gemKladde(); });
  $('k1-pris').addEventListener('input', function () { koeb.pris = this.value; gemKladde(); });

  function sikrTomSidsteLinje() {
    var l = koeb.linjer;
    if (!l.length || l[l.length - 1].setnr.trim()) l.push(tomLinje());
  }
  function tegnLinjer() {
    sikrTomSidsteLinje();
    var c = $('k1-linjer'); c.innerHTML = '';
    koeb.linjer.forEach(function (ln) { c.appendChild(lavLinje(ln)); });
    nummererLinjer();
  }
  function erSidste(ln) { return koeb.linjer[koeb.linjer.length - 1] === ln; }
  function nummererLinjer() {
    $('k1-linjer').querySelectorAll('.linje').forEach(function (d, i) {
      d.querySelector('input').setAttribute('aria-label', 'Sætnummer ' + (i + 1));
      d.querySelector('.slet').style.visibility = i === koeb.linjer.length - 1 ? 'hidden' : '';
    });
  }
  // Én linje. Ny tom linje tilføjes nedenunder uden at tegne de andre om,
  // så tastaturet og fokus bliver i det felt, man skriver i (vigtigt på iPhone).
  function lavLinje(ln) {
    var d = document.createElement('div'); d.className = 'linje';
    d.innerHTML =
      '<input inputmode="numeric" autocomplete="off" placeholder="Setnr" value="' + esc(ln.setnr) + '">' +
      '<div class="ovp" role="group" aria-label="OVP"><button type="button" data-ovp="1" class="' + (ln.ovp ? 'til' : '') + '">OVP</button><button type="button" data-ovp="0" class="' + (ln.ovp ? '' : 'til') + '">Uden</button></div>' +
      '<button type="button" class="slet" aria-label="Fjern linje">×</button>' +
      '<div class="navn"></div>';
    var inp = d.querySelector('input'), navn = d.querySelector('.navn');
    navnEl.set(ln, navn);
    visNavn(navn, ln);
    inp.addEventListener('input', function () {
      ln.setnr = inp.value.trim(); ln.opslag = null; visNavn(navn, ln);
      if (ln.setnr && erSidste(ln)) {
        var ny = tomLinje(); koeb.linjer.push(ny);
        $('k1-linjer').appendChild(lavLinje(ny)); nummererLinjer();
      }
      gemKladde();
      clearTimeout(timere.get(ln)); timere.set(ln, setTimeout(function () { slaaOp(ln); }, 450));
    });
    d.querySelectorAll('[data-ovp]').forEach(function (b) {
      b.addEventListener('click', function () {
        ln.ovp = b.getAttribute('data-ovp') === '1';
        d.querySelectorAll('[data-ovp]').forEach(function (x) { x.classList.toggle('til', x === b); });
        gemKladde();
      });
    });
    d.querySelector('.slet').addEventListener('click', function () {
      koeb.linjer.splice(koeb.linjer.indexOf(ln), 1); d.remove(); nummererLinjer(); gemKladde();
    });
    return d;
  }
  function visNavn(el, ln) {
    if (!ln.setnr) { el.textContent = ''; el.className = 'navn'; return; }
    if (!ln.opslag) { el.textContent = 'Slår op …'; el.className = 'navn'; return; }
    if (ln.opslag.fejl) { el.textContent = 'Opslag fejlede: ' + ln.opslag.fejl; el.className = 'navn ikke'; return; }
    el.textContent = ln.opslag.fundet ? ln.opslag.navn + (ln.opslag.aar ? ' (' + ln.opslag.aar + ')' : '') : 'Sæt findes ikke i DB';
    el.className = 'navn ' + (ln.opslag.fundet ? 'fundet' : 'ikke');
    if (!ln.opslag.fundet) el.appendChild(dbKnap(ln.setnr, function () { slaaOp(ln); }));
  }
  async function slaaOp(ln) {
    var nr = ln.setnr; if (!nr) return;
    if (Data.harDb()) ln.opslag = Data.slaaOp(nr);
    else {
      try {
        var r = await Api.kald('slaaOp', { setnr: nr }, 3);
        if (ln.setnr !== nr) return;
        ln.opslag = r;
      } catch (e) { if (ln.setnr === nr) ln.opslag = { fejl: 'Sæt-databasen er ikke hentet til telefonen endnu. Åbn appen med net én gang.' }; }
    }
    gemKladde();
    var el = navnEl.get(ln);
    if (el && el.isConnected) visNavn(el, ln);
  }

  $('k1-faerdig').addEventListener('click', async function () {
    var f = $('k1-fejl'); f.textContent = '';
    var dato = B.batchId(koeb.iso), pris = B.tal(koeb.pris);
    var saet = koeb.linjer.filter(function (l) { return l.setnr; });
    if (!dato) { f.textContent = 'Vælg købsdato.'; return; }
    if (!(pris > 0)) { f.textContent = 'Skriv den samlede pris i DKK.'; return; }
    if (!saet.length) { f.textContent = 'Tilføj mindst ét sæt.'; return; }
    // Vent på opslag der mangler
    this.disabled = true;
    try {
      for (var i = 0; i < saet.length; i++) if (!saet[i].opslag || saet[i].opslag.fejl) await slaaOp(saet[i]);
    } finally { this.disabled = false; }
    tegnLinjer();
    var mangler = saet.filter(function (l) { return !l.opslag || l.opslag.fejl || !l.opslag.fundet; });
    if (mangler.length) { f.textContent = 'Ret disse sætnumre (findes ikke i DB eller opslag fejlede): ' + mangler.map(function (l) { return l.setnr; }).join(', '); return; }
    koeb.linjer = saet; gemKladde();
    gaa('koeb2');
  });

  // ================= Side 2 =================
  function visKoeb2() {
    if (!koeb) { gaa('koeb1'); return; }
    var dato = B.batchId(koeb.iso), pris = B.tal(koeb.pris);
    var skuer = B.skuer(dato, koeb.linjer.map(function (l) { return l.setnr; }));
    $('k2-batch').textContent = dato; $('k2-pris').textContent = B.kr(pris); $('k2-fejl').textContent = '';
    var c = $('k2-liste'); c.innerHTML = '';
    koeb.linjer.forEach(function (ln, i) {
      var auto = B.vaerdiFraSalg(ln.opslag && ln.opslag.salg, ln.ovp);
      if (auto !== null) { ln.vaerdi = auto; ln.kilde = 'Egne salg'; }
      else if (ln.kilde === 'Egne salg') { ln.kilde = ''; ln.vaerdi = ''; }
      var d = document.createElement('div'); d.className = 'post';
      var s = ln.opslag && ln.opslag.salg;
      var info = auto !== null
        ? 'Egne salg: ' + s.antal + ' stk · gns. ' + B.kr(s.gns) + ' € · højeste ' + B.kr(s.hoejeste) + ' € → bruger ' + (ln.ovp ? 'højeste (OVP)' : 'gennemsnit')
        : '<span class="ikke-off">Ikke offentliggjort</span> – ingen egne salg';
      d.innerHTML =
        '<div class="post-top"><span class="navn">' + esc(ln.opslag.navn) + '</span><span class="mono">' + esc(skuer[i]) + '</span></div>' +
        '<div class="lille">' + (ln.ovp ? 'Med OVP' : 'Uden OVP') + ' · ' + info + '</div>' +
        (auto !== null
          ? '<div class="lille">Værdi: <b>' + B.kr(auto) + ' €</b></div>'
          : '<div class="vaerdi-raekke">' +
            '<input inputmode="decimal" aria-label="Værdi i euro for ' + esc(ln.setnr) + '" placeholder="Værdi €" value="' + esc(ln.vaerdi === '' ? '' : String(ln.vaerdi).replace('.', ',')) + '">' +
            '<select aria-label="Kilde for ' + esc(ln.setnr) + '"><option value="">Vælg kilde</option>' +
            KILDER_MANUEL.map(function (k) { return '<option' + (ln.kilde === k ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select></div>') +
        '<div class="koebspris"><span>Købspris</span><b data-kp>–</b></div>';
      var inp = d.querySelector('input'), sel = d.querySelector('select');
      if (inp) inp.addEventListener('input', function () { var v = B.tal(inp.value); ln.vaerdi = v > 0 ? v : ''; gemKladde(); opdaterKoebspriser(); });
      if (sel) sel.addEventListener('change', function () { ln.kilde = sel.value; gemKladde(); });
      c.appendChild(d);
    });
    gemKladde(); opdaterKoebspriser();
  }
  function opdaterKoebspriser() {
    var pris = B.tal(koeb.pris);
    var v = koeb.linjer.map(function (l) { return Number(l.vaerdi) || 0; });
    var kp = B.koebspriser(pris, v);
    var felter = $('k2-liste').querySelectorAll('[data-kp]');
    kp.forEach(function (k, i) { felter[i].textContent = v[i] > 0 ? B.kr(k) + ' kr' : '–'; });
    var sum = kp.reduce(function (a, k) { return a + k; }, 0);
    $('k2-sum').textContent = B.kr(sum) + ' kr' + (Math.abs(sum - pris) < 0.005 ? ' ✓' : '');
  }
  $('k2-gem').addEventListener('click', async function () {
    var f = $('k2-fejl'); f.textContent = '';
    var mangler = koeb.linjer.filter(function (l) { return !(Number(l.vaerdi) > 0) || !l.kilde; });
    if (mangler.length) { f.textContent = 'Udfyld værdi og kilde for: ' + mangler.map(function (l) { return l.setnr; }).join(', '); return; }
    var dato = B.batchId(koeb.iso), pris = B.tal(koeb.pris);
    if (Data.batchFindes(dato)) { f.textContent = 'Batch ' + dato + ' findes allerede i Indkøbslog.'; return; }
    var knap = this; knap.disabled = true;
    try {
      await Data.tilfoej('opretBatch', {
        dato: dato, pris: pris,
        saet: koeb.linjer.map(function (l) { return { setnr: l.setnr, ovp: l.ovp, vaerdi: Number(l.vaerdi), kilde: l.kilde }; })
      }, { navne: koeb.linjer.map(function (l) { return l.opslag && l.opslag.navn; }) });
      sletKladde();
      var rk = Data.batch(dato);
      aabnKlargoering(dato, rk[0] && rk[0].sku, 'forside');
      toast(Data.status().online ? 'Gemmer i Sheets …' : 'Gemt på telefonen – sendes til Sheets, når der er net');
    } catch (e) {
      f.textContent = 'Ikke gemt: ' + e.message;
    } finally { knap.disabled = false; }
  });

  // ================= Nyt LEGO: nye, forseglede sæt (v30) =================
  // Ét lagernummer pr. sætnummer (N-21348). Købspris = faktura minus cashback. Gaver (GWP) 0 kr.
  var NYT_KLADDE = 'cts.nytlego2';
  var nyt = null, nytTimer = new WeakMap();
  function nytTomLinje() { return { setnr: '', antal: '1', styk: '', gave: false, note: '', opslag: null }; }
  function nytGemKladde() { try { localStorage.setItem(NYT_KLADDE, JSON.stringify(nyt)); } catch (e) { /* ignorer */ } }
  function visNyt() {
    if (!nyt) { try { nyt = JSON.parse(localStorage.getItem(NYT_KLADDE)); } catch (e) { nyt = null; } }
    if (!nyt) nyt = { iso: iDag(), butik: 'LEGO.com', ordre: '', faktura: '', cb: '5', point: '0', linjer: [nytTomLinje()], id: '' };
    $('n-dato').value = nyt.iso; $('n-butik').value = nyt.butik; $('n-ordre').value = nyt.ordre; $('n-faktura').value = nyt.faktura;
    $('n-cb').value = nyt.cb; $('n-point').value = nyt.point;
    $('n-eget').checked = !!nyt.eget; $('n-dato').disabled = $('n-butik').disabled = !!nyt.eget;
    $('n-fejl').textContent = '';
    tegnNyt();
  }
  [['n-dato', 'iso', 'change'], ['n-butik', 'butik', 'input'], ['n-ordre', 'ordre', 'input'], ['n-faktura', 'faktura', 'input'], ['n-cb', 'cb', 'input'], ['n-point', 'point', 'change']]
    .forEach(function (x) { $(x[0]).addEventListener(x[2], function () { nyt[x[1]] = this.value; nytGemKladde(); nytSum(); }); });
  // Eget LEGO uden købsdato → samme nummer som det brugte eget LEGO (250000)
  $('n-eget').addEventListener('change', function () { nyt.eget = this.checked; $('n-dato').disabled = $('n-butik').disabled = nyt.eget;
    if (nyt.eget) { nyt.butik = ''; $('n-butik').value = ''; }   // egen samling: ingen butik
    nytGemKladde(); });
  $('n-tilfoej').addEventListener('click', function () {
    var ln = nytTomLinje(); nyt.linjer.push(ln); nytGemKladde();
    var el = nytLavLinje(ln); $('n-linjer').appendChild(el); el.querySelector('input').focus();
  });
  function tegnNyt() {
    if (!nyt.linjer.length) nyt.linjer.push(nytTomLinje());
    var c = $('n-linjer'); c.innerHTML = '';
    nyt.linjer.forEach(function (ln) { c.appendChild(nytLavLinje(ln)); });
    nytSum();
  }
  function nytPct() { var p = B.tal(nyt.cb); return p > 0 && p < 100 ? p : 0; }
  function nytAntal(ln) { var a = Math.round(B.tal(ln.antal)); return a >= 1 ? a : 0; }
  function nytTal(ln) { var f = ln.gave ? 0 : Math.round((B.tal(ln.styk) || 0) * nytAntal(ln) * 100) / 100, cb = Math.round(f * nytPct()) / 100; return { f: f, cb: cb, n: Math.round((f - cb) * 100) / 100 }; }
  function nytSum() {
    var t = { f: 0, cb: 0, n: 0 };
    nyt.linjer.forEach(function (ln) { if (!ln.setnr) return; var x = nytTal(ln); t.f += x.f; t.cb += x.cb; t.n += x.n; });
    $('n-sum-f').textContent = B.kr(t.f) + ' kr'; $('n-sum-cb').textContent = '− ' + B.kr(t.cb) + ' kr'; $('n-sum-n').textContent = B.kr(t.n) + ' kr';
  }
  function nytLavLinje(ln) {
    var d = document.createElement('div'); d.className = 'linje nyt-linje';
    d.innerHTML =
      '<input inputmode="numeric" autocomplete="off" placeholder="Sæt nr." aria-label="Sætnummer" value="' + esc(ln.setnr) + '">' +
      '<button type="button" class="slet" aria-label="Fjern sæt">×</button>' +
      '<div class="navn"></div>' +
      '<div class="nyt-priser">' +
        '<input inputmode="numeric" autocomplete="off" placeholder="Antal" aria-label="Antal" data-a value="' + esc(ln.antal) + '">' +
        '<input inputmode="decimal" autocomplete="off" placeholder="Stykpris kr" aria-label="Stykpris i kroner" data-f value="' + esc(ln.styk) + '"' + (ln.gave ? ' disabled' : '') + '>' +
      '</div>' +
      '<div class="nyt-ekstra"><label class="chip"><input type="checkbox" data-g' + (ln.gave ? ' checked' : '') + '><span>Gave (GWP) – 0 kr</span></label>' +
      '<input autocomplete="off" placeholder="Note (fx hvor sættet er fra)" aria-label="Note til sættet" data-n value="' + esc(ln.note || '') + '"></div>';
    var inp = d.querySelector('input'), navn = d.querySelector('.navn'), f = d.querySelector('[data-f]');
    navnEl.set(ln, navn);
    visNavn(navn, ln);
    inp.addEventListener('input', function () {
      ln.setnr = inp.value.trim(); ln.opslag = null; visNavn(navn, ln); nytGemKladde(); nytSum();
      clearTimeout(nytTimer.get(ln)); nytTimer.set(ln, setTimeout(function () { nytSlaaOp(ln); }, 450));
    });
    d.querySelector('[data-a]').addEventListener('input', function () { ln.antal = this.value; nytGemKladde(); nytSum(); });
    f.addEventListener('input', function () { ln.styk = f.value; nytGemKladde(); nytSum(); });
    d.querySelector('[data-n]').addEventListener('input', function () { ln.note = this.value; nytGemKladde(); });
    d.querySelector('[data-g]').addEventListener('change', function () {
      ln.gave = this.checked; f.disabled = ln.gave; if (ln.gave) { ln.styk = ''; f.value = ''; }
      nytGemKladde(); nytSum();
    });
    d.querySelector('.slet').addEventListener('click', function () {
      nyt.linjer.splice(nyt.linjer.indexOf(ln), 1); d.remove(); if (!nyt.linjer.length) tegnNyt(); nytGemKladde(); nytSum();
    });
    return d;
  }
  async function nytSlaaOp(ln) {
    var nr = ln.setnr; if (!nr) return;
    var r;
    if (Data.harDb()) r = Data.slaaOp(nr);
    else { try { r = await Api.kald('slaaOp', { setnr: nr }, 3); } catch (e) { r = { fejl: 'Sæt-databasen er ikke hentet til telefonen endnu. Åbn appen med net én gang.' }; } }
    if (ln.setnr !== nr) return;
    ln.opslag = r; nytGemKladde();
    var el = navnEl.get(ln); if (el && el.isConnected) visNavn(el, ln);
  }
  $('n-gem').addEventListener('click', async function () {
    var fe = $('n-fejl'); fe.textContent = '';
    var dato = nyt.eget ? '250000' : B.batchId(nyt.iso), butik = String(nyt.butik || '').trim();
    var saet = nyt.linjer.filter(function (l) { return l.setnr; });
    if (!dato) { fe.textContent = 'Vælg købsdato (eller markér Eget LEGO – ingen købsdato).'; return; }
    if (!butik && !nyt.eget) { fe.textContent = 'Skriv hvilken butik.'; return; }
    if (!saet.length) { fe.textContent = 'Tilføj mindst ét sæt.'; return; }
    var knap = this; knap.disabled = true;
    try { for (var i = 0; i < saet.length; i++) if (!saet[i].opslag || saet[i].opslag.fejl) await nytSlaaOp(saet[i]); }
    finally { knap.disabled = false; }
    tegnNyt();
    var ukendt = saet.filter(function (l) { return !l.opslag || l.opslag.fejl || !l.opslag.fundet; });
    if (ukendt.length) { fe.textContent = 'Ret disse sætnumre (findes ikke i DB eller opslag fejlede): ' + ukendt.map(function (l) { return l.setnr; }).join(', '); return; }
    var udenAntal = saet.filter(function (l) { return !nytAntal(l); });
    if (udenAntal.length) { fe.textContent = 'Skriv antal for: ' + udenAntal.map(function (l) { return l.setnr; }).join(', '); return; }
    var udenPris = saet.filter(function (l) { return !l.gave && !(B.tal(l.styk) >= 0); });   // 0 kr er tilladt (fx sæt betalt med BR-mærker)
    if (udenPris.length) { fe.textContent = 'Skriv stykpris (0 er tilladt) for: ' + udenPris.map(function (l) { return l.setnr; }).join(', '); return; }
    if (!nyt.id) { nyt.id = 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); nytGemKladde(); }
    knap.disabled = true;
    try {
      await Data.tilfoej('nytKoeb', {
        id: nyt.id, dato: dato, butik: butik, ordrenr: String(nyt.ordre || '').trim(), fakturanr: String(nyt.faktura || '').trim(),
        cashbackPct: nytPct(), pointFaktor: Number(nyt.point) || 0,
        linjer: saet.map(function (l) { return { setnr: l.setnr, antal: nytAntal(l), gave: !!l.gave, styk: l.gave ? 0 : B.tal(l.styk), note: String(l.note || '').trim() }; })
      }, { navne: saet.map(function (l) { return l.opslag && l.opslag.navn; }), temaer: saet.map(function (l) { return l.opslag && l.opslag.tema; }) });
      nyt = null; localStorage.removeItem(NYT_KLADDE);
      gaa('nytlager');
      toast(Data.status().online ? 'Gemmer i Sheets …' : 'Gemt på telefonen – sendes til Sheets, når der er net');
    } catch (e) {
      fe.textContent = 'Ikke gemt: ' + e.message;
    } finally { knap.disabled = false; }
  });

  // Lager: ét kort pr. lagernummer → fotos af kassen
  function visNytLager() {
    var q = $('nl-find').value.trim().toLowerCase(), alle = Data.nyt();
    // Sæt på lager uden fotos af kassen (tryk på tælleren → vis kun dem)
    var udenFoto = function (r) { return r.paaLager > 0 && !((r.fotos || 0) + (r.ventendeFotos || 0)); };
    var mangler = alle.filter(udenFoto).length;
    if (!mangler) nlKunUdenFoto = false;
    var vis = alle.filter(function (r) { return (!q || (r.lagernr + ' ' + r.navn + ' ' + r.tema).toLowerCase().indexOf(q) >= 0) && (!nlKunUdenFoto || udenFoto(r)); });
    var stk = alle.reduce(function (a, r) { return a + Math.max(0, r.paaLager); }, 0);
    $('nl-sum').innerHTML = '<span><b>' + alle.length + '</b> lagernumre</span><span><b>' + stk + '</b> sæt på lager</span>';
    var mk = $('nl-mangler');
    mk.hidden = !alle.length;
    mk.classList.toggle('til', nlKunUdenFoto);
    mk.innerHTML = mangler ? (nlKunUdenFoto ? 'Viser kun de <b>' + mangler + '</b> sæt uden fotos · tryk for at vise alle'
      : '<b>' + mangler + '</b> sæt mangler fotos · tryk for at se dem') : 'Alle sæt på lager har fotos ✓';
    mk.disabled = !mangler;
    var c = $('nl-liste'); c.innerHTML = '';
    if (!alle.length) { c.innerHTML = '<p class="hjaelp">Ingen nye sæt endnu. Opret et køb under "Nyt LEGO – køb".</p>'; return; }
    var tema = null;
    vis.forEach(function (r) {
      if (r.tema !== tema) { tema = r.tema; var h = document.createElement('h3'); h.textContent = tema || 'Uden tema'; c.appendChild(h); }
      var b = document.createElement('button'); b.type = 'button'; b.className = 'post nyt-kort';
      var fotos = (r.fotos || 0) + (r.ventendeFotos || 0);
      b.innerHTML = '<div class="post-top"><span class="navn">' + esc(r.navn) + '</span><span class="mono">' + esc(r.lagernr) + '</span></div>' +
        '<div class="lille"><b>' + r.paaLager + ' på lager</b> af ' + r.koebt + ' købt · ' + (fotos ? fotos + ' foto' + (fotos > 1 ? 's' : '') : '<span class="ikke-off">ingen fotos</span>') +
        (r.naesteKoebspris != null ? ' · købspris ' + B.kr(r.naesteKoebspris) + ' kr' : '') + (r.ikkeSendteFotos ? ' · <b>' + r.ikkeSendteFotos + ' foto' + (r.ikkeSendteFotos > 1 ? 's' : '') + ' ikke sendt</b>' : '') +
        (r.ventende ? ' · venter på at blive sendt' : '') + '</div>';
      b.addEventListener('click', function () { aabnNytFoto(r.lagernr); });
      c.appendChild(b);
    });
  }
  $('nl-find').addEventListener('input', visNytLager);
  var nlKunUdenFoto = false;
  $('nl-mangler').addEventListener('click', function () { nlKunUdenFoto = !nlKunUdenFoto; visNytLager(); });
  var nf = { lagernr: null };
  function aabnNytFoto(lagernr) { nf.lagernr = lagernr; gaa('nytfoto'); }
  function visNytFoto() {
    var r = Data.nyt().find(function (x) { return x.lagernr === nf.lagernr; }); if (!r) { gaa('nytlager'); return; }
    $('nf-lagernr').textContent = r.lagernr; $('nf-navn').textContent = r.navn;
    $('nf-info').textContent = r.paaLager + ' på lager · tag fotos af kassen (de gælder for alle ' + r.koebt + ' stk.)';
    tegnFotoListe($('nf-fotos'), r.lagernr, 'nytFoto');
  }

  // ================= Side 3: klargør =================
  var k3 = { dato: null, sku: null, fra: 'forside', stand: '' };
  function k3Saet() { return Data.batch(k3.dato); }
  function findSaet(sku) { return k3Saet().find(function (s) { return s.sku === sku; }); }

  function aabnKlargoering(dato, sku, fra) {
    k3.dato = String(dato); k3.fra = fra || 'forside'; $('k3-find').value = ''; k3VisAlle = false;
    gaa('koeb3');
    var alle = k3Saet();
    vaelgSaet(sku || (alle[0] && alle[0].sku));
    Data.opdaterFotos(k3.dato);
    Data.lgHent(k3.dato).then(function () { if (aktiv === 'koeb3') k3SorterInfo(); });
  }
  // Knappen "Sortér dele" på klargøringen: status for sættets sortering
  function k3SorterInfo() {
    var s = findSaet(k3.sku), el = $('k3-sorter-info'); if (!s) return;
    var lk = Data.lgKoeb(k3.dato), ls = lk.saet.find(function (x) { return x.sku === s.sku; });
    var dele = lk.dele.filter(function (d) { return d.sku === s.sku; });
    var ops = lk.opsaet[s.sku], fordelt = dele.filter(function (d) { return d.ok; }).length;
    el.textContent = s.sorteret ? 'Sorteret ✓' + (s.komplet ? ' · komplet' : '')
      : ops ? 'Pakkes i poser – brug knappen nedenfor'
      : dele.length ? 'Tæl og kryds delene af · ' + fordelt + ' af ' + dele.length + ' afkrydset'
      : ls && !ls.harListe ? 'Ingen sorteringsliste for ' + s.setnr + ' endnu' : ls ? 'Ikke startet' : '';
    $('k3-sorter').hidden = !!ops && !s.sorteret;
    $('k3-poser-info').textContent = ops ? lgPoseNavne(ops.antal, lk.plan.filter(function (x) { return x.sku === s.sku; })).length + ' poser' + (ops.diverse ? ' + diverse' : '') + ' · ' + fordelt + ' af ' + dele.length + ' dele lagt i poser' + (s.sorteret ? ' · overført ✓' : '')
      : lk.plan.some(function (x) { return x.sku === s.sku; }) ? 'Læg delene i nummererede poser efter manualen' : 'Skil sættet ad baglæns i nummererede poser';
  }
  $('k3-sorter').addEventListener('click', async function () {
    if (!findSaet(k3.sku)) return;
    if (erAendret()) await gem(false, true);
    aabnLg(k3.dato, k3.sku);
  });
  // v43: Pak i poser – samme skærm, men delene lægges i nummererede poser
  $('k3-poser').addEventListener('click', async function () {
    if (!findSaet(k3.sku)) return;
    if (erAendret()) await gem(false, true);
    aabnLg(k3.dato, k3.sku, true);
  });
  $('k3-tilbage').addEventListener('click', function () { gaa(k3.fra); });

  // Store køb (over 12 sæt): søgefelt i stedet for alle knapper, så det valgte sæt står øverst
  var STORT_KOEB = 12, k3VisAlle = false;
  function tegnVaelger() {
    var c = $('k3-vaelg'); c.innerHTML = '';
    var alle = k3Saet(), stort = alle.length > STORT_KOEB;
    var q = stort ? $('k3-find').value.trim().toLowerCase() : '';
    $('k3-find-boks').hidden = !stort;
    $('k3-visalle').textContent = k3VisAlle ? 'Skjul listen' : 'Vis alle ' + alle.length + ' sæt';
    var vis = !stort ? alle : q ? alle.filter(function (s) { return (s.sku + ' ' + s.setnr + ' ' + s.navn).toLowerCase().indexOf(q) >= 0; }) : k3VisAlle ? alle : [];
    c.hidden = !vis.length && !q;
    if (q && !vis.length) { var t = document.createElement('div'); t.className = 'lille'; t.textContent = 'Intet sæt i købet passer på "' + q + '"'; c.appendChild(t); }
    vis.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab');
      b.className = (s.sku === k3.sku ? 'til ' : '') + (s.klar ? 'klar' : '');
      b.setAttribute('aria-selected', s.sku === k3.sku ? 'true' : 'false');
      b.textContent = (s.klar ? '✓ ' : '') + s.setnr + (/-[a-z]$/.test(s.sku) ? s.sku.slice(-2) : '');
      b.addEventListener('click', async function () {
        if (s.sku === k3.sku) return;
        if (erAendret()) await gem(false, true);
        vaelgSaet(s.sku);
      });
      c.appendChild(b);
    });
  }

  function vaelgSaet(sku) {
    var s = findSaet(sku); if (!s) return;
    k3.sku = sku;
    tegnVaelger();
    $('k3-sku').textContent = s.sku;
    $('k3-navn').textContent = s.navn;
    $('k3-info').textContent = (s.ovp ? 'Med æske (OVP)' : 'Uden æske') + ' · købspris ' + B.kr(s.koebspris) + ' kr' + (s.lagerstatus ? ' · ' + s.lagerstatus : '');
    k3.stand = s.stand === '' || s.stand == null ? '' : Number(s.stand);
    $('k3-stand').textContent = k3.stand === '' ? '–' : k3.stand + '/10';
    $('k3-platform').value = s.platform || 'eBay';
    $('k3-vejledning').checked = !!s.vejledning;
    $('k3-komplet').checked = !!s.komplet;
    $('k3-sorteret').checked = !!s.sorteret;
    $('k3-noter').value = s.noter || '';
    k3SorterInfo();
    $('k3-status').textContent = '';
    $('k3-retform').hidden = true;
    tegnFotos(); visKrav(); visKoebStatus(); visListing();
  }

  function formular() {
    return {
      sku: k3.sku, stand: k3.stand, platform: $('k3-platform').value,
      vejledning: $('k3-vejledning').checked, komplet: $('k3-komplet').checked,
      sorteret: $('k3-sorteret').checked, noter: $('k3-noter').value.trim()
    };
  }
  function erAendret() {
    var s = findSaet(k3.sku); if (!s) return false;
    var f = formular();
    return String(f.stand) !== String(s.stand === null ? '' : s.stand) || f.platform !== (s.platform || 'eBay') ||
      f.vejledning !== !!s.vejledning || f.komplet !== !!s.komplet || f.sorteret !== !!s.sorteret || f.noter !== (s.noter || '');
  }

  function aendrStand(d) {
    if (k3.stand === '') k3.stand = 8; else k3.stand = Math.max(1, Math.min(10, k3.stand + d));
    $('k3-stand').textContent = k3.stand + '/10'; visKrav();
  }
  $('k3-minus').addEventListener('click', function () { aendrStand(-1); });
  $('k3-plus').addEventListener('click', function () { aendrStand(1); });
  $('k3-sorteret').addEventListener('change', visKrav);

  function visKrav() {
    var s = findSaet(k3.sku); if (!s) return;
    var iDrive = s.antalFotos || 0, venter = s.ventendeFotos || 0;
    var ok = { sorteret: $('k3-sorteret').checked, stand: k3.stand !== '', fotos: iDrive > 0 || venter > 0 || s.fotos };
    $('k3-krav').innerHTML = 'Klar til salg kræver: ' +
      [['sorteret', 'Sorteret'], ['stand', 'Stand'], ['fotos', 'Mindst ét foto']].map(function (k) { return (ok[k[0]] ? '✓ ' : '○ ') + k[1]; }).join(' · ') +
      ' — ' + iDrive + ' foto(s) i Drive' + (venter ? ', ' + venter + ' venter på at blive sendt' : '') + (s.ikkeSendteFotos ? ', ' + s.ikkeSendteFotos + ' ikke sendt (tryk "Send alle")' : '');
    var klarKnap = $('k3-klar');
    if (s.klar) { klarKnap.textContent = 'Markér som ikke klar'; klarKnap.disabled = false; }
    else { klarKnap.textContent = 'Klar til salg'; klarKnap.disabled = !(ok.sorteret && ok.stand && ok.fotos); }
  }

  async function gem(klar, stille) {
    var s = findSaet(k3.sku); if (!s) return false;
    var d = formular(); d.klar = klar === null ? !!s.klar : klar;
    var st = $('k3-status'); st.className = 'besked';
    try {
      await Data.tilfoej('gemKlargoering', d, { sku: d.sku });
      if (!stille) st.textContent = (d.klar ? '✓ Klar til salg' : '✓ Gemt') + (Data.status().online ? '' : ' på telefonen – sendes, når der er net');
      tegnVaelger(); visKrav();
      return true;
    } catch (e) { st.className = 'besked fejl'; st.textContent = 'Ikke gemt: ' + e.message; return false; }
  }
  $('k3-gem').addEventListener('click', function () { gem(null, false); });
  $('k3-klar').addEventListener('click', async function () {
    var s = findSaet(k3.sku); if (!s) return;
    var ok = await gem(!s.klar, false);
    if (ok && !s.klar) {
      var naeste = k3Saet().find(function (x) { return !x.klar; });
      toast(naeste ? 'Klar ✓ – næste: ' + naeste.setnr : 'Alle sæt i batchen er klar ✓');
    }
  });

  // ================= Kamera + fotos (fælles for Lego og Retro) =================
  // Foto → beskæring → udbakke. SKU låses, når fotoet tages.
  var kameraer = {}; // visning → {ui, stop}
  var beskaerer = false;
  async function beskaerOgSend(raa, sku, type, ekstra) {
    var r = await Beskaer.aabn(raa);
    if (!r) return false;
    var jpg = Foto.beskaerTilJpg(raa, r);
    var thumb = await Foto.miniature(jpg.dataUrl);
    var uploadId = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await Data.tilfoej(type, Object.assign({ sku: sku, billede: jpg.base64, uploadId: uploadId }, ekstra || {}), { sku: sku, thumb: thumb });
    return true;
  }
  // v41: Nyt LEGO, brugt LEGO og Retro – fotoet gemmes på telefonen som "ikke sendt" (ingen beskæring nu).
  // Thomas beskærer/drejer bagefter og trykker "Send alle".
  async function gemIkkeSendt(raa, sku, type, ekstra) {
    var k = Foto.kladde(raa);
    var uploadId = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await Data.tilfoej(type, Object.assign({ sku: sku, billede: null, uploadId: uploadId }, ekstra || {}), { sku: sku, thumb: k.thumb, raa: k.raa }, { kladde: true });
    return Data.kladder(type, sku).length;
  }
  // p = id-forstavelse ('k3' / 'rk2'): <p>-video, -start, -tag, -fil, -kamera-tom, -kamerainfo, -kamerafejl
  function lavKamera(p, type, skuFn, ekstraFn) {
    var video = $(p + '-video');
    function info() {
      // Viser den opløsning, iPhonen faktisk giver live-kameraet (til test af fotokvalitet)
      $(p + '-kamerainfo').textContent = Foto.kameraKoerer() && video.videoWidth ? 'Kamera: ' + video.videoWidth + ' × ' + video.videoHeight + ' px' : '';
    }
    function ui() {
      var koerer = Foto.kameraKoerer();
      $(p + '-start').textContent = koerer ? 'Stop kamera' : 'Start kamera';
      $(p + '-tag').disabled = !koerer;
      $(p + '-kamera-tom').hidden = koerer;
      info();
    }
    video.addEventListener('loadedmetadata', info);
    video.addEventListener('resize', info);
    $(p + '-start').addEventListener('click', async function () {
      var f = $(p + '-kamerafejl'); f.textContent = '';
      if (Foto.kameraKoerer()) { Foto.stopKamera(video); ui(); return; }
      try { await Foto.startKamera(video); }
      catch (e) {
        var standalone = window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
        var t = e && e.name === 'NotAllowedError'
          ? 'iPhonen afviste kameraet uden at spørge. Tjek Indstillinger → Apps → Safari → Kamera (skal være Spørg eller Tillad).'
          : (e.message || String(e));
        f.textContent = 'Live-kamera virker ikke: ' + t + ' [' + (e && e.name) + ', ' + (standalone ? 'hjemmeskærm' : 'Safari') + ']. Brug imens knappen herover.';
      }
      ui();
    });
    $(p + '-tag').addEventListener('click', async function () {
      if (beskaerer) return;
      var sku = skuFn();
      try {
        var raa = Foto.tagRaa(video);
        beskaerer = true;
        var n = await gemIkkeSendt(raa, sku, type, ekstraFn && ekstraFn());
        toast('Foto taget ✓ – ' + n + ' ikke sendt');
      } catch (e) { $(p + '-kamerafejl').textContent = e.message; }
      finally { beskaerer = false; }
    });
    $(p + '-fil').addEventListener('change', async function () {
      var filer = Array.prototype.slice.call(this.files || []); this.value = '';
      var sku = skuFn();
      beskaerer = true;
      try {
        for (var i = 0; i < filer.length; i++) {
          try { await gemIkkeSendt(await Foto.filTilRaa(filer[i]), sku, type, ekstraFn && ekstraFn()); }
          catch (e) { $(p + '-kamerafejl').textContent = e.message; }
        }
      } finally { beskaerer = false; }
    });
    return { ui: ui, stop: function () { Foto.stopKamera(video); ui(); } };
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && kameraer[aktiv]) kameraer[aktiv].stop();
  });
  // Miniaturer. Nyt LEGO, brugt LEGO og Retro (v35): fotos i Drive (tryk = slet/flyt/redigér) + venter i udbakken.
  // Øvrige: sendt i denne session + venter i udbakken.
  var FOTO_TYPE = { uploadFoto: 'brugt', nytFoto: 'nyt', retroUploadFoto: 'retro' };
  function tegnFotoListe(c, sku, type) {
    if (FOTO_TYPE[type]) { tegnFotoGalleri(c, sku, type); return; }
    c.innerHTML = '';
    var vis = Data.sendteFotos(sku).map(function (f) { return { thumb: f.thumb, tekst: f.navn.replace(sku, ''), kl: 'ok' }; });
    Data.poster().filter(function (p) { return p.type === type && p.data.sku === sku; }).forEach(function (p) {
      vis.push({ thumb: p.meta.thumb, kl: p.status, tekst: p.status === 'sender' ? 'sender …' : p.status === 'fejl' ? 'fejlede' : 'venter', post: p });
    });
    vis.forEach(function (f) {
      var d = document.createElement('div'); d.className = 'foto ' + f.kl;
      d.innerHTML = '<img alt="" src="' + f.thumb + '"><span>' + esc(f.tekst) + '</span>';
      if (f.post && f.post.status === 'fejl') {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Prøv igen'; b.title = f.post.fejl;
        b.addEventListener('click', function () { Data.proevIgen(f.post.seq); });
        d.appendChild(b);
      }
      c.appendChild(d);
    });
  }
  function tegnFotoGalleri(c, sku, type) {
    var ft = FOTO_TYPE[type], L = Data.fotos.liste(ft, sku), online = navigator.onLine !== false;
    if (!L && sku && online) { Data.fotos.hent(ft, sku); L = Data.fotos.liste(ft, sku); }
    c.innerHTML = '';
    var drive = L && L.fotos;
    var vis = drive ? drive.map(function (f, i) { return { thumb: Data.fotos.thumb(f), tekst: (f.nr < 10 ? '0' : '') + f.nr, kl: 'ok', i: i }; })
      : Data.sendteFotos(sku).map(function (f) { return { thumb: f.thumb, tekst: f.navn.replace(sku, ''), kl: 'ok' }; });
    Data.poster().filter(function (p) { return p.type === type && p.data.sku === sku && p.status !== 'kladde'; }).forEach(function (p) {
      vis.push({ thumb: p.meta.thumb, kl: p.status, tekst: p.status === 'sender' ? 'sender …' : p.status === 'fejl' ? 'fejlede' : 'venter', post: p });
    });
    var kl = Data.kladder(type, sku);
    kl.forEach(function (p, i) { vis.push({ thumb: p.meta.thumb, kl: 'kladde', tekst: 'ikke sendt', k: i }); });
    vis.forEach(function (f) {
      if (f.k !== undefined) {
        var kb = document.createElement('button'); kb.type = 'button'; kb.className = 'foto kladde';
        kb.setAttribute('aria-label', 'Foto der ikke er sendt – tryk for at beskære, dreje, flytte eller slette');
        kb.innerHTML = '<img alt="" src="' + esc(f.thumb || '') + '"><span>' + esc(f.tekst) + '</span>';
        kb.addEventListener('click', function () { aabnKladdeMenu(type, sku, f.k); });
        c.appendChild(kb); return;
      }
      var trykbar = f.i !== undefined || (f.post && f.post.status !== 'sender');
      var d = document.createElement(trykbar ? 'button' : 'div'); d.className = 'foto ' + f.kl;
      if (trykbar) { d.type = 'button'; d.setAttribute('aria-label', f.post ? 'Foto der venter – tryk for at slette' : 'Foto ' + f.tekst + ' – tryk for at slette, flytte eller redigere'); }
      d.innerHTML = '<img alt="" src="' + esc(f.thumb || '') + '"><span>' + esc(f.tekst) + '</span>';
      if (f.i !== undefined) d.addEventListener('click', function () { aabnFotoMenu(ft, sku, f.i); });
      else if (trykbar) d.addEventListener('click', function () {
        if (confirm('Slette dette foto? Det er ikke sendt endnu og bliver ikke sendt.')) Data.slet(f.post.seq);
      });
      if (f.post && f.post.status === 'fejl') {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Prøv igen'; b.title = f.post.fejl;
        b.addEventListener('click', function (e) { e.stopPropagation(); Data.proevIgen(f.post.seq); });
        var w = document.createElement('div'); w.className = 'foto ' + f.kl; w.appendChild(d); w.appendChild(b);
        c.appendChild(w); return;
      }
      c.appendChild(d);
    });
    // Linje under fotoene: henter / fejl / hjælp
    var st = document.createElement('div'); st.className = 'foto-status';
    if (L && L.henter) st.textContent = 'Henter fotos fra Drive …';
    else if (L && L.fejl) {
      st.className += ' fejl'; st.textContent = 'Fotos i Drive kunne ikke hentes: ' + L.fejl;
      var hb = document.createElement('button'); hb.type = 'button'; hb.className = 'knap'; hb.textContent = 'Hent fotos igen';
      hb.addEventListener('click', function () { Data.fotos.hent(ft, sku); });
      st.appendChild(hb);
    } else if (!drive) st.textContent = 'Fotos i Drive vises, når der er net.';
    else if (vis.length > kl.length) st.textContent = 'Tryk på et foto for at slette, flytte eller redigere det.';
    if (st.textContent) c.appendChild(st);
    if (kl.length) {
      var ks = document.createElement('div'); ks.className = 'kladde-linje';
      ks.innerHTML = '<p><b>' + kl.length + ' foto' + (kl.length > 1 ? 's' : '') + ' ikke sendt.</b> Tryk på et foto for at beskære, dreje, flytte eller slette det. Intet sendes, før du trykker "Send alle".</p>';
      var sb = document.createElement('button'); sb.type = 'button'; sb.className = 'knap knap-gul';
      sb.textContent = kladdeSender ? 'Gør fotos klar …' : 'Send alle ' + kl.length + ' fotos';
      sb.disabled = kladdeSender;
      sb.addEventListener('click', function () { sendKladder(type, sku, sb); });
      var rb = document.createElement('button'); rb.type = 'button'; rb.className = 'knap';
      rb.textContent = 'Redigér alle (' + kl.length + ' foto' + (kl.length > 1 ? 's' : '') + ')';
      rb.disabled = kladdeSender;
      rb.addEventListener('click', function () { redigerAlle(type, sku, 0); });
      ks.appendChild(rb); ks.appendChild(sb); c.appendChild(ks);
    }
  }
  var kladdeSender = false;
  async function sendKladder(type, sku, knap) {
    if (kladdeSender || beskaerer) return;
    kladdeSender = true; knap.disabled = true;
    try {
      var n = await Data.kladde.send(type, sku, async function (p, i, ialt) {
        knap.textContent = 'Gør fotos klar … ' + (i + 1) + '/' + ialt;
        if (p.data.billede) return;
        var raa = await Foto.dataTilRaa(p.meta.raa);
        p.data.billede = Foto.beskaerTilJpg(raa, null).base64;
      });
      toast(n + ' foto' + (n > 1 ? 's' : '') + ' lagt i udbakken – sendes nu ✓');
    } catch (e) { toast('Ikke sendt: ' + (e.message || e)); }
    finally { kladdeSender = false; knap.disabled = false; Data.koer(); }
  }

  // ---------- Foto-menu: flyt, gør til forside, beskær/drej, slet ----------
  // fm.ptype sat = foto der ikke er sendt (kladde, v41): alt sker på telefonen, intet i Drive.
  var fm = { type: '', sku: '', i: 0, travl: false, ptype: '' };
  function fmFotos() {
    if (fm.ptype) return Data.kladder(fm.ptype, fm.sku);
    var L = Data.fotos.liste(fm.type, fm.sku); return (L && L.fotos) || [];
  }
  function aabnKladdeMenu(ptype, sku, i) {
    fm = { type: FOTO_TYPE[ptype], sku: sku, i: i, travl: false, ptype: ptype };
    $('fm-status').textContent = ''; $('fm-status').className = 'besked';
    $('fm').hidden = false; tegnFotoMenu();
  }
  function aabnFotoMenu(type, sku, i) {
    fm = { type: type, sku: sku, i: i, travl: false, ptype: '' };
    $('fm-status').textContent = ''; $('fm-status').className = 'besked';
    $('fm').hidden = false; tegnFotoMenu();
  }
  function lukFotoMenu() { if (!fm.travl) $('fm').hidden = true; }
  function tegnFotoMenu() {
    if ($('fm').hidden) return;
    var l = fmFotos(), f = l[fm.i];
    if (!f) { if (!fm.travl) $('fm').hidden = true; return; }
    if (fm.ptype) {
      var L = Data.fotos.liste(fm.type, fm.sku), iDrive = (L && L.fotos && L.fotos.length) || 0;
      $('fm-titel').textContent = 'Ikke sendt · foto ' + (fm.i + 1) + ' af ' + l.length;
      $('fm-billede').src = f.meta.thumb || '';
      $('fm-navn').textContent = 'Ligger kun på telefonen, til du trykker "Send alle".';
      $('fm-forside').hidden = iDrive > 0;   // med fotos i Drive bliver de nye ikke nr. 1
    } else {
      $('fm-titel').textContent = 'Foto ' + (fm.i + 1) + ' af ' + l.length + (fm.i === 0 ? ' · forside' : '');
      $('fm-billede').src = Data.fotos.thumb(f) || '';
      $('fm-navn').textContent = f.navn;
      $('fm-forside').hidden = false;
    }
    $('fm-venstre').disabled = fm.travl || fm.i === 0;
    $('fm-forside').disabled = fm.travl || fm.i === 0;
    $('fm-hoejre').disabled = fm.travl || fm.i === l.length - 1;
    $('fm-rediger').disabled = $('fm-slet').disabled = $('fm-luk').disabled = fm.travl;
  }
  async function fmKoer(tekst, fn) {
    var st = $('fm-status'); st.className = 'besked'; st.textContent = tekst;
    fm.travl = true; tegnFotoMenu();
    try { await fn(); st.textContent = ''; }
    catch (e) { st.className = 'besked fejl'; st.textContent = 'Ikke gemt: ' + (e.message || e); }
    finally { fm.travl = false; tegnFotoMenu(); }
  }
  function fmFlyt(til) {
    if (fm.ptype) { var fra = fm.i; fmKoer('', async function () { await Data.kladde.flyt(fm.ptype, fm.sku, fra, til); fm.i = til; }); return; }
    var ids = fmFotos().map(function (f) { return f.id; }), id = ids.splice(fm.i, 1)[0];
    ids.splice(til, 0, id);
    fmKoer('Flytter …', async function () { await Data.fotos.flyt(fm.type, fm.sku, ids); fm.i = til; });
  }
  $('fm-venstre').addEventListener('click', function () { fmFlyt(fm.i - 1); });
  $('fm-hoejre').addEventListener('click', function () { fmFlyt(fm.i + 1); });
  $('fm-forside').addEventListener('click', function () { fmFlyt(0); });
  $('fm-slet').addEventListener('click', function () {
    var f = fmFotos()[fm.i]; if (!f) return;
    if (fm.ptype) {
      if (!confirm('Slette dette foto? Det er ikke sendt og bliver ikke sendt.')) return;
      fmKoer('', async function () { await Data.slet(f.seq); var n = fmFotos().length; if (!n) $('fm').hidden = true; else fm.i = Math.min(fm.i, n - 1); toast('Foto slettet ✓'); });
      return;
    }
    if (!confirm('Slette foto ' + (fm.i + 1) + '?\n\nDet lægges i papirkurven i Drive (kan hentes tilbage i 30 dage). Fotoene efter rykker et nummer op.')) return;
    fmKoer('Sletter …', async function () {
      await Data.fotos.slet(fm.type, fm.sku, f.id);
      var n = fmFotos().length;
      if (!n) { fm.travl = false; $('fm').hidden = true; toast('Foto slettet ✓'); return; }
      fm.i = Math.min(fm.i, n - 1); toast('Foto slettet ✓');
    });
  });
  $('fm-rediger').addEventListener('click', function () {
    var f = fmFotos()[fm.i]; if (!f || beskaerer) return;
    if (fm.ptype) { redigerAlle(fm.ptype, fm.sku, fm.i); return; }
    var type = fm.type, sku = fm.sku;
    fmKoer('Henter fotoet …', async function () {
      var b = await Data.fotos.billede(type, sku, f.id);
      var raa = await Foto.dataTilRaa('data:' + (b.mime || 'image/jpeg') + ';base64,' + b.billede);
      $('fm').hidden = true; beskaerer = true;
      var r;
      try { r = await Beskaer.aabn(raa, { rediger: true }); } finally { beskaerer = false; $('fm').hidden = false; }
      if (!r) return;
      $('fm-status').textContent = 'Gemmer …';
      var jpg = Foto.beskaerTilJpg(r.kilde, r);
      await Data.fotos.erstat(type, sku, f.id, jpg.base64, await Foto.miniature(jpg.dataUrl));
      toast('Foto gemt ✓');
    });
  });
  // v42: redigér alle fotos der ikke er sendt, efter hinanden (Forrige/Næste gemmer af sig selv på telefonen).
  async function redigerAlle(ptype, sku, i) {
    if (beskaerer) return;
    beskaerer = true;
    var menuVar = !$('fm').hidden; $('fm').hidden = true;
    try {
      for (;;) {
        var l = Data.kladder(ptype, sku); if (!l.length) break;
        i = Math.max(0, Math.min(i, l.length - 1));
        var p = l[i], raa = await Foto.dataTilRaa(p.meta.raa);
        var r = await Beskaer.aabn(raa, { rediger: true, ramme: p.meta.ramme,
          serie: { tekst: 'Foto ' + (i + 1) + ' af ' + l.length + ' · ikke sendt', forrige: i > 0, naeste: i < l.length - 1 } });
        if (!r) break;
        if (r.handling === 'slet') {
          if (confirm('Slette foto ' + (i + 1) + '? Det er ikke sendt og bliver ikke sendt.')) { await Data.slet(p.seq); toast('Foto slettet ✓'); }
          continue;
        }
        var gl = p.meta.ramme || { x: 0, y: 0, w: raa.width, h: raa.height };
        var aendret = r.kilde !== raa || ['x', 'y', 'w', 'h'].some(function (k) { return Math.abs(r[k] - gl[k]) > 1; });
        if (aendret) {
          var jpg = Foto.beskaerTilJpg(r.kilde, r), meta = { thumb: await Foto.miniature(jpg.dataUrl), ramme: { x: r.x, y: r.y, w: r.w, h: r.h } };
          if (r.kilde !== raa) meta.raa = Foto.kladde(r.kilde).raa;   // drejet: gem det drejede billede
          await Data.kladde.opdater(p.seq, { billede: jpg.base64 }, meta);
        }
        if (r.handling === 'forrige') i--; else if (r.handling === 'naeste') i++; else break;
      }
    } catch (e) { toast('Fejl: ' + (e.message || e)); }
    finally {
      beskaerer = false;
      if (menuVar) { var n = Data.kladder(ptype, sku).length; if (n) { fm.i = Math.min(i, n - 1); $('fm').hidden = false; tegnFotoMenu(); } }
    }
  }
  $('fm-luk').addEventListener('click', lukFotoMenu);
  $('fm').addEventListener('click', function (e) { if (e.target === this) lukFotoMenu(); });

  kameraer.koeb3 = lavKamera('k3', 'uploadFoto', function () { return k3.sku; });
  kameraer.nytfoto = lavKamera('nf', 'nytFoto', function () { return nf.lagernr; });
  function tegnFotos() { tegnFotoListe($('k3-fotos'), k3.sku, 'uploadFoto'); }

  function opdaterK3() {
    visKoebStatus();
    if (!findSaet(k3.sku)) return;
    visListing();
    tegnVaelger(); tegnFotos(); visKrav();
    var s = findSaet(k3.sku);
    $('k3-info').textContent = (s.ovp ? 'Med æske (OVP)' : 'Uden æske') + ' · købspris ' + B.kr(s.koebspris) + ' kr' + (s.lagerstatus ? ' · ' + s.lagerstatus : '') + (s.ventende ? ' · venter på at blive sendt' : '');
  }

  // ================= Ret køb: status, tilføj, ret, fjern =================
  function visKoebStatus() {
    var st = Data.koebStatus(k3.dato);
    $('k3-koeb').textContent = st.privat ? 'Eget LEGO (250000) · altid åbent · ' + st.ialt + ' sæt'
      : 'Køb ' + k3.dato + ' · ' + (st.aaben ? 'åbent · ' + st.mangler + ' af ' + st.ialt + ' mangler klargøring' : 'lukket · alle sæt klargjort eller solgt');
    var s = findSaet(k3.sku), solgt = s && s.lagerstatus === 'Solgt';
    $('k3-ret').hidden = !s || solgt; $('k3-fjern').hidden = !s || solgt;
  }
  var ny = { ovp: true, opslag: null };
  function visVaerdiFelt(prefix, opslag, ovp) {
    var privat = String(k3.dato) === '250000';
    var auto = opslag && opslag.salg ? B.vaerdiFraSalg(opslag.salg, ovp) : null;
    $(prefix + '-vaerdi-raekke').hidden = privat;
    if (auto !== null && !privat) { $(prefix + '-vaerdi').value = String(auto).replace('.', ','); $(prefix + '-kilde').value = 'Egne salg'; }
  }
  function slaaOpFelt(prefix, cb) {
    var nr = $(prefix + '-setnr').value.trim();
    var o = nr ? (Data.harDb() ? Data.slaaOp(nr) : null) : null;
    $(prefix + '-navn').textContent = !nr ? '' : !o ? 'Sæt-databasen er ikke hentet endnu' : o.fundet ? o.navn + (o.aar ? ' (' + o.aar + ')' : '') : 'Sæt findes ikke i DB';
    $(prefix + '-navn').className = 'lille ' + (o && o.fundet ? 'ok-tekst' : '');
    if (o && !o.fundet) $(prefix + '-navn').appendChild(dbKnap(nr, function () { slaaOpFelt(prefix, cb); }));
    if (cb) cb(o);
  }
  // v39: søgning i et stort køb – præcis ét træf (eller ét sæt med netop det sætnummer) vælges med det samme
  $('k3-find').addEventListener('input', async function () {
    tegnVaelger();
    var q = this.value.trim().toLowerCase(); if (!q) return;
    var alle = k3Saet(), traef = alle.filter(function (s) { return (s.sku + ' ' + s.setnr + ' ' + s.navn).toLowerCase().indexOf(q) >= 0; });
    var praecis = alle.filter(function (s) { return String(s.setnr).toLowerCase() === q; });
    var valg = traef.length === 1 ? traef[0] : praecis.length === 1 ? praecis[0] : null;
    if (!valg || valg.sku === k3.sku) return;
    if (erAendret()) await gem(false, true);
    vaelgSaet(valg.sku);
  });
  $('k3-visalle').addEventListener('click', function () { k3VisAlle = !k3VisAlle; if (!k3VisAlle) $('k3-find').value = ''; tegnVaelger(); });
  $('k3-tilfoej').addEventListener('click', function () {
    ny = { ovp: true, opslag: null };
    ['ny-setnr', 'ny-vaerdi'].forEach(function (id) { $(id).value = ''; }); $('ny-kilde').value = ''; $('ny-navn').textContent = ''; $('ny-fejl').textContent = '';
    document.querySelectorAll('[data-ny-ovp]').forEach(function (b) { b.classList.toggle('til', b.getAttribute('data-ny-ovp') === '1'); });
    visVaerdiFelt('ny', null, true);
    $('k3-ny').hidden = false; $('ny-setnr').focus();
  });
  $('ny-annuller').addEventListener('click', function () { $('k3-ny').hidden = true; });
  $('ny-setnr').addEventListener('input', function () { slaaOpFelt('ny', function (o) { ny.opslag = o; visVaerdiFelt('ny', o, ny.ovp); }); });
  document.querySelectorAll('[data-ny-ovp]').forEach(function (b) {
    b.addEventListener('click', function () {
      ny.ovp = b.getAttribute('data-ny-ovp') === '1';
      document.querySelectorAll('[data-ny-ovp]').forEach(function (x) { x.classList.toggle('til', x === b); });
      visVaerdiFelt('ny', ny.opslag, ny.ovp);
    });
  });
  async function koebHandling(handling, data, fejlFelt) {
    try { return await Data.retKoeb(handling, data); }
    catch (e) {
      if (/^LUKKET:/.test(e.message)) {
        if (!confirm(e.message.replace('LUKKET: ', '') + '\n\nVil du åbne købet igen og tilføje sættet?')) return null;
        data.genaabn = true; return await koebHandling(handling, data, fejlFelt);
      }
      $(fejlFelt).textContent = e.fraServer ? e.message : 'Kræver net – prøv igen, når der er forbindelse.';
      return null;
    }
  }
  function saetData(prefix, ovp) {
    var privat = String(k3.dato) === '250000';
    var v = B.tal($(prefix + '-vaerdi').value);
    return { setnr: $(prefix + '-setnr').value.trim(), ovp: ovp, vaerdi: privat || isNaN(v) ? '' : v, kilde: privat ? '' : $(prefix + '-kilde').value };
  }
  function tjekSaet(d, fejlFelt) {
    if (!d.setnr) { $(fejlFelt).textContent = 'Skriv sætnummer.'; return false; }
    if (String(k3.dato) !== '250000' && (!(d.vaerdi > 0) || !d.kilde)) { $(fejlFelt).textContent = 'Udfyld værdi og kilde.'; return false; }
    return true;
  }
  $('ny-gem').addEventListener('click', async function () {
    $('ny-fejl').textContent = '';
    var d = saetData('ny', ny.ovp); if (!tjekSaet(d, 'ny-fejl')) return;
    this.disabled = true;
    var b = await koebHandling('tilfoejSaet', { dato: k3.dato, saet: [d] }, 'ny-fejl');
    this.disabled = false;
    if (!b) return;
    $('k3-ny').hidden = true;
    var nyeste = b.saet.filter(function (x) { return x.setnr === String(d.setnr); }).pop();
    vaelgSaet(nyeste ? nyeste.sku : (b.saet[0] && b.saet[0].sku));
    toast('Sæt tilføjet · købspriserne er fordelt igen');
  });
  var ret = { ovp: true };
  $('k3-ret').addEventListener('click', function () {
    var s = findSaet(k3.sku); if (!s) return;
    ret = { ovp: !!s.ovp };
    $('ret-setnr').value = s.setnr; $('ret-vaerdi').value = s.vaerdi ? String(s.vaerdi).replace('.', ',') : ''; $('ret-kilde').value = s.kilde || '';
    document.querySelectorAll('[data-ret-ovp]').forEach(function (b) { b.classList.toggle('til', (b.getAttribute('data-ret-ovp') === '1') === ret.ovp); });
    $('ret-fejl').textContent = ''; slaaOpFelt('ret'); $('ret-vaerdi-raekke').hidden = String(k3.dato) === '250000';
    $('k3-retform').hidden = false;
  });
  $('ret-annuller').addEventListener('click', function () { $('k3-retform').hidden = true; });
  $('ret-setnr').addEventListener('input', function () { slaaOpFelt('ret'); });
  document.querySelectorAll('[data-ret-ovp]').forEach(function (b) {
    b.addEventListener('click', function () { ret.ovp = b.getAttribute('data-ret-ovp') === '1'; document.querySelectorAll('[data-ret-ovp]').forEach(function (x) { x.classList.toggle('til', x === b); }); });
  });
  $('ret-gem').addEventListener('click', async function () {
    $('ret-fejl').textContent = '';
    var d = saetData('ret', ret.ovp); if (!tjekSaet(d, 'ret-fejl')) return;
    var gl = k3Saet().map(function (x) { return x.sku; }).indexOf(k3.sku);
    d.sku = k3.sku;
    this.disabled = true;
    var b = await koebHandling('retSaet', d, 'ret-fejl');
    this.disabled = false;
    if (!b) return;
    $('k3-retform').hidden = true;
    // Samme sæt igen: samme SKU, hvis sætnummeret er uændret, ellers det rettede sætnummer
    var nr = String(d.setnr).trim();
    var x = b.saet.find(function (y) { return y.sku === k3.sku && y.setnr === nr; }) ||
      b.saet.filter(function (y) { return y.setnr === nr; }).pop() || k3Saet()[Math.max(0, Math.min(gl, k3Saet().length - 1))];
    vaelgSaet(x && x.sku); toast('Sættet er rettet');
  });
  $('k3-fjern').addEventListener('click', async function () {
    var s = findSaet(k3.sku); if (!s) return;
    if (!confirm('Fjerne ' + s.sku + ' ' + s.navn + ' fra købet? Købspriserne fordeles på de øvrige sæt.')) return;
    var b = await koebHandling('fjernSaet', { sku: s.sku }, 'k3-status');
    if (!b) return;
    if (b.saet.length) vaelgSaet(b.saet[0].sku); else gaa(k3.fra);
    toast('Sættet er fjernet fra købet');
  });

  // ================= Listings =================
  function visListing() {
    var s = findSaet(k3.sku), l = s && Data.listing(s.sku);
    $('k3-listing').hidden = !l;
    if (l) { $('lt-titel').textContent = l.titel; $('lt-zustand').textContent = l.zustand; $('lt-beskrivelse').textContent = l.beskrivelse; }
    $('k3-listet').checked = !!(s && s.listet);
    var url = Data.listingDoc(k3.dato); $('k3-doc').hidden = !url; if (url) $('k3-doc').href = url;
  }
  $('k3-lav-listings').addEventListener('click', async function () {
    var m = $('k3-listing-besked'); m.textContent = 'Laver listings …'; this.disabled = true;
    try {
      var r = await Data.lavListings(k3.dato);
      m.textContent = r.antal ? r.antal + ' sæt er skrevet i dokumentet "' + k3.dato + ' Listings" i købsmappen.' : r.besked;
      visListing();
    } catch (e) { m.textContent = e.fraServer ? 'Fejl: ' + e.message : 'Kræver net – prøv igen, når der er forbindelse.'; }
    finally { this.disabled = false; }
  });
  document.querySelectorAll('[data-kopier]').forEach(function (b) {
    b.addEventListener('click', async function () {
      var l = Data.listing(k3.sku); if (!l) return;
      var t = l[b.getAttribute('data-kopier')];
      try { await navigator.clipboard.writeText(t); toast('Kopieret ✓'); }
      catch (e) {
        var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); toast('Kopieret ✓'); } catch (e2) { toast('Kunne ikke kopiere'); }
        ta.remove();
      }
    });
  });
  $('k3-listet').addEventListener('change', function () {
    Data.tilfoej('saetListet', { sku: k3.sku, listet: this.checked }, { sku: k3.sku });
    toast(this.checked ? 'Markeret som listet – kommer ikke med i dokumentet næste gang' : 'Ikke listet');
  });

  // ================= Lager =================
  var filter = 'alle';
  function visLager() {
    tegnLager();
    if (Date.now() - Data.hentetTid() > 60000) Data.hentAlt();
  }
  $('l-opdater').addEventListener('click', async function () {
    $('l-antal').textContent = 'Henter …';
    var ok = await Data.hentAlt();
    if (!ok) toast('Ingen forbindelse – viser kopien på telefonen');
    tegnLager();
  });
  $('l-soeg').addEventListener('input', tegnLager);
  $('l-tema').addEventListener('change', tegnLager);
  $('l-dato').addEventListener('change', tegnLager);
  document.querySelectorAll('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      filter = b.getAttribute('data-filter');
      document.querySelectorAll('[data-filter]').forEach(function (x) { x.classList.toggle('til', x === b); });
      tegnLager();
    });
  });
  function erKlar(s) { return s.klar && s.lagerstatus === 'På lager'; }
  var UDEN_TEMA = 'Uden tema';
  function temaFor(s) { return (Data.harDb() && Data.slaaOp(s.setnr).tema) || UDEN_TEMA; }
  function tegnLager() {
    var q = $('l-soeg').value.trim().toLowerCase();
    var lager = Data.lager().filter(function (s) { return s.lagerstatus !== 'Solgt'; }); // solgte sæt vises ikke i Lager
    var status = lager.filter(function (s) {
      if (filter === 'klar' && !erKlar(s)) return false;
      if (filter === 'ikke' && (s.klar || s.lagerstatus === 'Solgt')) return false;
      if (filter === 'ebay' && !(s.platform === 'eBay' && s.lagerstatus === 'På lager')) return false;
      return true;
    });
    status.forEach(function (s) { s.tema = temaFor(s); });
    // Temafeltet: de temaer, der er sæt i med det valgte filter, og antal
    var antal = {}; status.forEach(function (s) { antal[s.tema] = (antal[s.tema] || 0) + 1; });
    var sel = $('l-tema'), valgt = sel.value;
    var temaer = Object.keys(antal).sort(function (a, b) { return (a === UDEN_TEMA) - (b === UDEN_TEMA) || a.localeCompare(b); });
    if (valgt && !antal[valgt]) temaer.push(valgt);
    sel.innerHTML = '<option value="">Alle temaer (' + status.length + ')</option>' + temaer.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + ' (' + (antal[t] || 0) + ')</option>'; }).join('');
    sel.value = valgt;
    // Købsdato-feltet (de 6 cifre i SKU'en): købsdatoer med sæt i det valgte filter og tema, nyeste først
    var iTema = status.filter(function (s) { return !valgt || s.tema === valgt; });
    var dAntal = {}; iTema.forEach(function (s) { var d = String(s.dato); dAntal[d] = (dAntal[d] || 0) + 1; });
    var dSel = $('l-dato'), dValgt = dSel.value;
    var datoer = Object.keys(dAntal).sort(function (a, b) { return (a === '250000') - (b === '250000') || (a < b ? 1 : a > b ? -1 : 0); });
    if (dValgt && !dAntal[dValgt]) datoer.push(dValgt);
    dSel.innerHTML = '<option value="">Alle købsdatoer (' + iTema.length + ')</option>' + datoer.map(function (d) { return '<option value="' + esc(d) + '">' + esc(d) + ' (' + (dAntal[d] || 0) + ')</option>'; }).join('');
    dSel.value = dValgt;
    var vis = status.filter(function (s) {
      if (valgt && s.tema !== valgt) return false;
      if (dValgt && String(s.dato) !== dValgt) return false;
      if (!q) return true;
      return (s.sku + ' ' + s.setnr + ' ' + s.navn + ' ' + s.tema).toLowerCase().indexOf(q) >= 0;
    });
    var hentet = Data.hentetTid();
    $('l-antal').textContent = vis.length + ' af ' + lager.length + ' sæt' + (hentet ? ' · kopi fra ' + new Date(hentet).toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' }) : ' · ingen kopi hentet endnu');
    var c = $('l-liste'); c.innerHTML = '';
    vis.slice(0, 300).forEach(function (s) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'lager-post';
      var maerke = s.lagerstatus === 'Solgt' ? ['solgt', 'Solgt'] : erKlar(s) ? ['klar', 'Klar'] : ['', 'Ikke klar'];
      b.innerHTML = '<span class="mono">' + esc(s.sku) + '</span><span class="maerke ' + maerke[0] + '">' + maerke[1] + '</span>' +
        '<span class="navn">' + esc(s.navn) + '</span>' +
        '<span class="lille">' + [s.tema !== UDEN_TEMA ? s.tema : '', s.stand ? 'Stand ' + s.stand : '', s.platform, s.ovp ? 'OVP' : '', s.ventende || s.ventendeFotos ? 'venter på at blive sendt' : '', s.ikkeSendteFotos ? s.ikkeSendteFotos + ' fotos ikke sendt' : ''].filter(Boolean).join(' · ') + '</span>';
      b.addEventListener('click', function () {
        if (s.lagerstatus === 'Solgt') { toast('Sættet er solgt.'); return; }
        aabnKlargoering(s.dato, s.sku, 'lager');
      });
      c.appendChild(b);
    });
    if (vis.length > 300) { var m = document.createElement('div'); m.className = 'lille'; m.textContent = 'Viser de første 300. Søg for at indsnævre.'; c.appendChild(m); }
  }

  // ================= Registrér salg =================
  var SALGKLADDE = 'cts.salgkladde';
  var salg = null;
  var vareEl = new WeakMap();
  function nySalg() { return { iso: iDag(), platform: 'eBay', koeber: '', ordrenr: '', bilag: '', fragtInd: '', gebyr: '', fragtUd: '', refund: '', varer: [{ sku: '', pris: '' }] }; }
  function gemSalgKladde() { try { localStorage.setItem(SALGKLADDE, JSON.stringify(salg)); } catch (e) { /* */ } }
  function ledige() {
    var nye = Data.nyt().filter(function (r) { return r.paaLager > 0; }).map(function (r) {
      return { sku: r.lagernr, setnr: r.setnr, navn: r.navn + ' (nyt, ' + r.paaLager + ' på lager)', koebspris: r.naesteKoebspris || 0, nyt: true, paaLager: r.paaLager };
    });
    return Data.lager().filter(function (r) { return r.lagerstatus !== 'Solgt'; }).concat(nye);
  }
  function findLedig(tekst) {
    var t = String(tekst || '').trim(); if (!t) return null;
    var alle = ledige();
    var eks = alle.find(function (r) { return r.sku.toUpperCase() === t.toUpperCase(); });
    if (eks) return eks;
    var paaNr = alle.filter(function (r) { return r.setnr === t; });
    return paaNr.length === 1 ? paaNr[0] : null;
  }
  var SFELTER = { 's-koeber': 'koeber', 's-ordrenr': 'ordrenr', 's-bilag': 'bilag', 's-fragtind': 'fragtInd', 's-gebyr': 'gebyr', 's-fragtud': 'fragtUd', 's-refund': 'refund' };
  function visSalg() {
    if (!salg) { try { salg = JSON.parse(localStorage.getItem(SALGKLADDE)); } catch (e) { salg = null; } }
    if (!salg) salg = nySalg();
    $('s-dato').value = salg.iso; $('s-platform').value = salg.platform;
    Object.keys(SFELTER).forEach(function (id) { $(id).value = salg[SFELTER[id]] || ''; });
    var dl = $('s-skuer'); dl.innerHTML = '';
    ledige().forEach(function (r) { var o = document.createElement('option'); o.value = r.sku; o.label = r.navn; dl.appendChild(o); });
    tegnVarer(); $('s-fejl').textContent = ''; regnSalg();
  }
  $('s-dato').addEventListener('change', function () { salg.iso = this.value; gemSalgKladde(); regnSalg(); });
  $('s-platform').addEventListener('change', function () { salg.platform = this.value; gemSalgKladde(); });
  Object.keys(SFELTER).forEach(function (id) {
    $(id).addEventListener('input', function () { salg[SFELTER[id]] = this.value; gemSalgKladde(); regnSalg(); });
  });
  function tegnVarer() {
    var l = salg.varer; if (!l.length || String(l[l.length - 1].sku).trim()) l.push({ sku: '', pris: '' });
    var c = $('s-varer'); c.innerHTML = '';
    l.forEach(function (v) { c.appendChild(lavVare(v)); });
    nummererVarer();
  }
  function nummererVarer() {
    $('s-varer').querySelectorAll('.vare').forEach(function (d, i, alle) { d.querySelector('.slet').style.visibility = i === alle.length - 1 ? 'hidden' : ''; });
  }
  function lavVare(v) {
    var d = document.createElement('div'); d.className = 'vare';
    d.innerHTML = '<input class="sku" list="s-skuer" autocomplete="off" autocapitalize="off" placeholder="SKU eller setnr" aria-label="SKU" value="' + esc(v.sku) + '">' +
      '<input class="pris" inputmode="decimal" placeholder="Pris €" aria-label="Pris i euro" value="' + esc(String(v.pris).replace('.', ',')) + '">' +
      '<button type="button" class="slet" aria-label="Fjern vare">×</button><div class="info"></div>';
    var si = d.querySelector('.sku'), pi = d.querySelector('.pris'), info = d.querySelector('.info');
    vareEl.set(v, info); visVare(v);
    si.addEventListener('input', function () {
      v.sku = si.value.trim();
      var hit = findLedig(v.sku); if (hit && hit.sku !== v.sku && hit.setnr === v.sku) { v.sku = hit.sku; }
      visVare(v);
      if (v.sku && salg.varer[salg.varer.length - 1] === v) { var ny = { sku: '', pris: '' }; salg.varer.push(ny); $('s-varer').appendChild(lavVare(ny)); nummererVarer(); }
      gemSalgKladde(); regnSalg();
    });
    si.addEventListener('change', function () { var hit = findLedig(si.value); if (hit) { v.sku = hit.sku; si.value = hit.sku; visVare(v); gemSalgKladde(); regnSalg(); } });
    pi.addEventListener('input', function () { v.pris = pi.value; gemSalgKladde(); regnSalg(); });
    d.querySelector('.slet').addEventListener('click', function () { salg.varer.splice(salg.varer.indexOf(v), 1); d.remove(); nummererVarer(); gemSalgKladde(); regnSalg(); });
    return d;
  }
  function visVare(v) {
    var el = vareEl.get(v); if (!el) return;
    if (!v.sku) { el.textContent = ''; el.className = 'info'; return; }
    var r = findLedig(v.sku);
    var solgt = !r && Data.lager().some(function (x) { return x.sku.toUpperCase() === v.sku.toUpperCase() && x.lagerstatus === 'Solgt'; });
    if (r) { el.textContent = r.sku + ' · ' + r.navn + ' · købspris ' + B.kr(r.koebspris) + ' kr' + (r.stand ? ' · stand ' + r.stand : ''); el.className = 'info fundet'; }
    else { el.textContent = solgt ? 'Er allerede solgt' : 'Findes ikke på lager – skriv hele SKU\'et'; el.className = 'info ikke'; }
  }
  function regnSalg() {
    var t = B.tal, n = function (x) { var v = t(x); return isNaN(v) ? 0 : v; };
    var varer = salg.varer.filter(function (v) { return v.sku; });
    var sumH = varer.reduce(function (a, v) { return a + n(v.pris); }, 0);
    $('s-sum').textContent = B.kr(sumH + n(salg.fragtInd)) + ' €';
    var kurs = Data.kurs((salg.iso || '').slice(0, 4));
    var ok = varer.length && varer.every(function (v) { return findLedig(v.sku) && n(v.pris) >= 0; }) && sumH > 0;
    if (!ok) { $('s-fortj').textContent = '–'; return; }
    var f = varer.reduce(function (a, v) {
      var r = findLedig(v.sku), andel = n(v.pris) / sumH;
      return a + (n(v.pris) + andel * (n(salg.fragtInd) - n(salg.gebyr) - n(salg.refund))) * kurs - andel * n(salg.fragtUd) - (r.koebspris || 0);
    }, 0);
    $('s-fortj').textContent = 'ca. ' + B.kr(f) + ' kr';
  }
  $('s-ny').addEventListener('click', function () {
    if (salg && salg.varer.some(function (v) { return v.sku; }) && !confirm('Rydde formularen? Det, du har tastet, bliver ikke gemt.')) return;
    salg = nySalg(); gemSalgKladde(); visSalg();
  });
  $('s-gem').addEventListener('click', async function () {
    var f = $('s-fejl'); f.textContent = '';
    var varer = salg.varer.filter(function (v) { return v.sku; });
    if (!salg.iso) { f.textContent = 'Vælg salgsdato.'; return; }
    if (!salg.koeber.trim()) { f.textContent = 'Skriv køber (by, land).'; return; }
    if (!varer.length) { f.textContent = 'Tilføj mindst én vare.'; return; }
    var fejl = varer.filter(function (v) { return !findLedig(v.sku) || isNaN(B.tal(v.pris)) || B.tal(v.pris) < 0; });
    if (fejl.length) { f.textContent = 'Ret disse varer (findes ikke på lager, allerede solgt eller mangler pris): ' + fejl.map(function (v) { return v.sku; }).join(', '); return; }
    var dubl = varer.map(function (v) { return findLedig(v.sku); }).filter(function (x, i, a) {
      return x.nyt ? a.filter(function (y) { return y.sku === x.sku; }).length > x.paaLager && a.indexOf(x) === i : a.indexOf(x) !== i;
    }).map(function (x) { return x.nyt ? x.sku + ' (kun ' + x.paaLager + ' på lager)' : x.sku; });
    if (dubl.length) { f.textContent = 'Samme SKU står to gange: ' + dubl.join(', '); return; }
    var num = function (x) { var v = B.tal(x); return isNaN(v) ? 0 : v; };
    var knap = this; knap.disabled = true;
    try {
      await Data.tilfoej('registrerSalg', {
        dato: salg.iso, koeber: salg.koeber.trim(), platform: salg.platform, ordrenr: salg.ordrenr.trim(), bilag: salg.bilag.trim(),
        fragtInd: num(salg.fragtInd), gebyr: num(salg.gebyr), fragtUd: num(salg.fragtUd), refund: num(salg.refund),
        varer: varer.map(function (v) { return { sku: findLedig(v.sku).sku, pris: num(v.pris) }; })
      }, { antal: varer.length });
      toast(Data.status().online ? 'Gemmer salget i Sheets …' : 'Gemt på telefonen – sendes til Sheets, når der er net');
      salg = nySalg(); gemSalgKladde(); visSalg();
    } catch (e) { f.textContent = 'Ikke gemt: ' + e.message; }
    finally { knap.disabled = false; }
  });

  // ================= Retro Design =================
  var R = window.Retro;
  var RKLADDE = 'cts.retrokladde';
  var RTYPER = ['Brødskærer', 'Lampe', 'Møbel', 'Radio/TV-kabinet', 'Andet'];
  var rk = null, rlEl = new WeakMap(); // kladde for nyt køb; linje → element
  function nyRk() { return { iso: iDag(), pris: '', hvor: '', noter: '', linjer: [nyRLinje()] }; }
  function nyRLinje() { return { type: RTYPER[0], andet: '', producent: '', kode: '', model: '', antal: '1' }; }
  function gemRk() { try { localStorage.setItem(RKLADDE, JSON.stringify(rk)); } catch (e) { /* ignorer */ } }
  function hentRk() { try { return JSON.parse(localStorage.getItem(RKLADDE)); } catch (e) { return null; } }
  function sletRk() { localStorage.removeItem(RKLADDE); rk = null; }
  function rlType(l) { return l.type === 'Andet' ? String(l.andet || '').trim() : l.type; }
  // Linje → data til maskinrummet (kendt producent: koden fra Mærker)
  function rlData(l) {
    var p = String(l.producent || '').trim(), kendt = Data.retroKode(p);
    return { type: rlType(l), producent: p, kode: p ? (kendt || String(l.kode || '').trim().toUpperCase()) : '', model: String(l.model || '').trim(),
      antal: /^\d+$/.test(String(l.antal).trim()) ? Number(String(l.antal).trim()) : NaN };
  }

  function visRk1() {
    if (!rk) rk = hentRk() || nyRk();
    $('rk1-dato').value = rk.iso; $('rk1-pris').value = rk.pris; $('rk1-hvor').value = rk.hvor; $('rk1-noter').value = rk.noter || '';
    $('rk1-fejl').textContent = '';
    tegnRLinjer(); rk1Opdater();
    Data.retroHentMaerker();
  }
  function rk1Opdater() {
    if (!rk) return;
    var dl = Data.retroMaerker().map(function (m) { return '<option value="' + esc(m.producent) + '">' + esc(m.kode) + '</option>'; }).join('');
    if (rk1Opdater.dl !== dl) { $('rk1-maerker').innerHTML = dl; rk1Opdater.dl = dl; }
    $('rk1-info').textContent = Data.status().retroFejl ? 'Maskinrummet: ' + Data.status().retroFejl : '';
    rk.linjer.forEach(function (l) { var d = rlEl.get(l); if (d && d.isConnected) visKode(d, l); });
    visRkSkuer();
  }
  $('rk1-dato').addEventListener('change', function () { rk.iso = this.value; gemRk(); visRkSkuer(); });
  $('rk1-pris').addEventListener('input', function () { rk.pris = this.value; gemRk(); visRkSkuer(); });
  $('rk1-hvor').addEventListener('input', function () { rk.hvor = this.value; gemRk(); });
  $('rk1-noter').addEventListener('input', function () { rk.noter = this.value; gemRk(); });
  $('rk1-ny-linje').addEventListener('click', function () {
    var l = nyRLinje(); rk.linjer.push(l); $('rk1-linjer').appendChild(lavRLinje(l)); nummererRLinjer(); gemRk(); visRkSkuer();
  });

  function tegnRLinjer() {
    if (!rk.linjer.length) rk.linjer.push(nyRLinje());
    var c = $('rk1-linjer'); c.innerHTML = '';
    rk.linjer.forEach(function (l) { c.appendChild(lavRLinje(l)); });
    nummererRLinjer();
  }
  function nummererRLinjer() {
    $('rk1-linjer').querySelectorAll('.rlinje').forEach(function (d, i, alle) {
      d.querySelector('.rl-nr').textContent = 'Linje ' + (i + 1);
      d.querySelector('.slet').style.visibility = alle.length > 1 ? '' : 'hidden';
    });
  }
  function lavRLinje(l) {
    var d = document.createElement('div'); d.className = 'rlinje';
    d.innerHTML =
      '<div class="rl-top"><span class="rl-nr lille"></span><button type="button" class="slet" aria-label="Fjern linje">×</button></div>' +
      '<div class="rl-typer"><select class="rl-type" aria-label="Type">' + RTYPER.map(function (t) { return '<option' + (l.type === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
      '<input class="rl-andet" autocomplete="off" placeholder="Hvilken type?" aria-label="Anden type" value="' + esc(l.andet) + '"></div>' +
      '<div class="rl-felter"><input class="rl-producent" list="rk1-maerker" autocomplete="off" placeholder="Producent (kan udelades)" aria-label="Producent" value="' + esc(l.producent) + '">' +
      '<input class="rl-kode mono" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="4" placeholder="Kode" aria-label="Mærkekode"></div>' +
      '<div class="rl-felter"><input class="rl-model" autocomplete="off" placeholder="Model (fx 294)" aria-label="Model" value="' + esc(l.model) + '">' +
      '<input class="rl-antal" inputmode="numeric" autocomplete="off" aria-label="Antal" placeholder="Antal" value="' + esc(l.antal) + '"></div>' +
      '<div class="rl-info lille"></div>';
    rlEl.set(l, d);
    var q = function (k) { return d.querySelector(k); };
    var andet = q('.rl-andet');
    andet.hidden = l.type !== 'Andet';
    var aendret = function () { gemRk(); visRkSkuer(); };
    q('.rl-type').addEventListener('change', function () { l.type = this.value; andet.hidden = l.type !== 'Andet'; if (!andet.hidden) andet.focus(); aendret(); });
    andet.addEventListener('input', function () { l.andet = this.value; aendret(); });
    q('.rl-producent').addEventListener('input', function () { l.producent = this.value; visKode(d, l); aendret(); });
    q('.rl-kode').addEventListener('input', function () {
      var v = this.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
      if (this.value !== v) this.value = v;
      l.kode = v; aendret();
    });
    q('.rl-model').addEventListener('input', function () { l.model = this.value; aendret(); });
    q('.rl-antal').addEventListener('input', function () { l.antal = this.value; aendret(); });
    q('.slet').addEventListener('click', function () {
      if (rk.linjer.length < 2) return;
      rk.linjer.splice(rk.linjer.indexOf(l), 1); d.remove(); nummererRLinjer(); aendret();
    });
    visKode(d, l);
    return d;
  }
  // Kendt producent: koden vises og kan ikke ændres. Ny producent: koden skal skrives.
  function visKode(d, l) {
    var kode = d.querySelector('.rl-kode'), info = d.querySelector('.rl-info');
    var p = String(l.producent || '').trim(), kendt = Data.retroKode(p), v;
    if (!p) { v = ''; kode.disabled = true; kode.readOnly = false; info.textContent = ''; info.className = 'rl-info lille'; }
    else if (kendt) { v = kendt; kode.disabled = false; kode.readOnly = true; info.textContent = 'Kendt producent · kode ' + kendt; info.className = 'rl-info lille ok-tekst'; }
    else {
      v = l.kode || ''; kode.disabled = false; kode.readOnly = false;
      info.textContent = 'Ny producent – skriv en kode på 2–4 store bogstaver (fx RV for Raadvad). Appen husker den.'; info.className = 'rl-info lille';
    }
    if (kode.value !== v) kode.value = v;
  }
  function visRkSkuer() {
    var el = $('rk1-skuer'), dato = B.batchId(rk.iso);
    if (!dato) { el.textContent = 'Vælg købsdato'; $('rk1-pr-ting').textContent = ''; return; }
    var linjer = rk.linjer.map(rlData).filter(function (l) { return l.type && l.antal >= 1; });
    var eks = Data.retroKoeb(dato).ting.map(function (t) { return t.sku; });
    var plan = R.retroSkuer(dato, linjer, eks);
    el.innerHTML = plan.skuer.map(function (s) { return '<span class="rsku mono">' + esc(s) + '</span>'; }).join('') +
      (plan.omdoeb.length ? '<div class="lille">Omdøbes i købet: ' + plan.omdoeb.map(function (o) { return esc(o[0]) + ' → ' + esc(o[1]); }).join(', ') + '</div>' : '');
    var pris = B.tal(rk.pris), n = plan.skuer.length;
    $('rk1-pr-ting').textContent = !n ? '' : eks.length
      ? 'Købet ' + dato + ' findes allerede (' + eks.length + ' ting) – tingene tilføjes til det.'
      : pris > 0 ? n + ' ting · købspris ca. ' + B.kr(pris / n) + ' kr pr. ting' : n + ' ting';
  }
  function tjekRLinjer(linjer) {
    var kendte = Data.retroMaerker(), nye = {};
    for (var i = 0; i < linjer.length; i++) {
      var l = linjer[i], nr = 'Linje ' + (i + 1) + ': ';
      if (!l.type) return nr + 'skriv hvilken type.';
      if (!(l.antal >= 1 && l.antal <= 99)) return nr + 'antal skal være et helt tal fra 1 til 99.';
      if (!l.producent || Data.retroKode(l.producent)) continue;
      if (!/^[A-Z]{2,4}$/.test(l.kode)) return nr + 'skriv en kode på 2–4 store bogstaver for den nye producent ' + l.producent + '.';
      var ejer = kendte.find(function (m) { return m.kode === l.kode; });
      if (ejer) return nr + 'koden ' + l.kode + ' bruges allerede af ' + ejer.producent + '.';
      var p = l.producent.toLowerCase();
      if (nye[p] && nye[p] !== l.kode) return nr + l.producent + ' har fået to forskellige koder.';
      var andenP = Object.keys(nye).find(function (k) { return k !== p && nye[k] === l.kode; });
      if (andenP) return nr + 'koden ' + l.kode + ' er brugt til en anden ny producent.';
      nye[p] = l.kode;
    }
    return '';
  }
  $('rk1-gem').addEventListener('click', async function () {
    var f = $('rk1-fejl'); f.textContent = '';
    var dato = B.batchId(rk.iso), pris = B.tal(rk.pris);
    if (!dato) { f.textContent = 'Vælg købsdato.'; return; }
    var linjer = rk.linjer.map(rlData);
    var t = tjekRLinjer(linjer); if (t) { f.textContent = t; return; }
    var tilfoej = false;
    if (Data.retroKoebFindes(dato)) {
      if (isNaN(pris)) pris = 0;
      if (pris < 0) { f.textContent = 'Prisen kan ikke være negativ.'; return; }
      if (!confirm('Køb ' + dato + ' findes allerede.\n\nVil du tilføje tingene til købet? ' + B.kr(pris) + ' kr lægges til købets samlede pris, og hele prisen fordeles igen ligeligt på alle ting i købet.')) return;
      tilfoej = true;
    } else if (!(pris > 0)) { f.textContent = 'Skriv den samlede pris i DKK.'; return; }
    var plan = R.retroSkuer(dato, linjer, Data.retroKoeb(dato).ting.map(function (x) { return x.sku; }));
    var knap = this; knap.disabled = true;
    try {
      await Data.tilfoej('retroOpretKoeb', {
        dato: rk.iso, pris: pris, hvorKoebt: String(rk.hvor || '').trim(), noter: String(rk.noter || '').trim(), ting: linjer, tilfoej: tilfoej,
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
      }, { dato: dato });
      sletRk();
      aabnRk2(dato, plan.skuer[0]);
      toast(Data.status().online ? 'Gemmer i Sheets …' : 'Gemt på telefonen – sendes til Sheets, når der er net');
    } catch (e) { f.textContent = 'Ikke gemt: ' + e.message; }
    finally { knap.disabled = false; }
  });

  // ----- Side 2: klargør -----
  var rk2 = { dato: null, sku: null };
  function rk2Ting() { return Data.retroKoeb(rk2.dato).ting; }
  function findTing(sku) { return rk2Ting().find(function (t) { return t.sku === sku; }); }
  function kortSku(sku) { return String(sku).replace(/^R\d{6}-/, ''); }
  function aabnRk2(dato, sku) {
    rk2.dato = String(dato);
    gaa('rk2');
    var alle = rk2Ting();
    vaelgTing(sku && findTing(sku) ? sku : (alle[0] && alle[0].sku));
    Data.retroOpdaterKoeb(rk2.dato);
  }
  function tegnRVaelger() {
    var c = $('rk2-vaelg'); c.innerHTML = '';
    rk2Ting().forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab');
      b.className = (t.sku === rk2.sku ? 'til ' : '') + (t.klar ? 'klar' : '');
      b.setAttribute('aria-selected', t.sku === rk2.sku ? 'true' : 'false');
      b.textContent = (t.klar ? '✓ ' : '') + kortSku(t.sku);
      b.addEventListener('click', async function () {
        if (t.sku === rk2.sku) return;
        if (rErAendret()) await rGem(true);
        vaelgTing(t.sku);
      });
      c.appendChild(b);
    });
  }
  function rk2Info(t) {
    var n = (t.antalFotos || 0), v = t.ventendeFotos || 0;
    return 'Købspris ' + B.kr(t.koebspris) + ' kr' + (t.lagerstatus ? ' · ' + t.lagerstatus : '') + ' · ' + n + ' foto(s) i Drive' +
      (v ? ', ' + v + ' venter' : '') + (t.ikkeSendteFotos ? ', ' + t.ikkeSendteFotos + ' ikke sendt' : '') + (t.ventende ? ' · venter på at blive sendt' : '');
  }
  function rk2Koeb() {
    var k = Data.retroKoeb(rk2.dato);
    $('rk2-koeb').textContent = 'Køb ' + rk2.dato + ' · ' + k.ting.length + ' ting' + (k.log ? ' · ' + B.kr(k.log.pris) + ' kr' + (k.log.hvorKoebt ? ' · ' + k.log.hvorKoebt : '') : '');
  }
  var RFELTER = { designer: 'rk2-designer', farve: 'rk2-farve', kendetegn: 'rk2-kendetegn', stand: 'rk2-stand', arbejde: 'rk2-arbejde', noter: 'rk2-noter' };
  function vaelgTing(sku) {
    var t = findTing(sku); if (!t) return;
    rk2.sku = sku;
    tegnRVaelger(); rk2Koeb();
    $('rk2-sku').textContent = t.sku;
    $('rk2-navn').textContent = [t.type, t.producent, t.model].filter(Boolean).join(' ');
    $('rk2-info').textContent = rk2Info(t);
    Object.keys(RFELTER).forEach(function (k) { $(RFELTER[k]).value = t[k] == null ? '' : String(t[k]); });
    $('rk2-klar').checked = !!t.klar;
    $('rk2-status').textContent = '';
    tegnFotoListe($('rk2-fotos'), rk2.sku, 'retroUploadFoto');
  }
  function rFormular() {
    var d = { sku: rk2.sku, klar: $('rk2-klar').checked };
    Object.keys(RFELTER).forEach(function (k) { d[k] = $(RFELTER[k]).value.trim(); });
    return d;
  }
  function rErAendret() {
    var t = findTing(rk2.sku); if (!t) return false;
    var f = rFormular();
    return f.klar !== !!t.klar || Object.keys(RFELTER).some(function (k) { return f[k] !== String(t[k] == null ? '' : t[k]); });
  }
  async function rGem(stille) {
    if (!findTing(rk2.sku)) return false;
    var d = rFormular(), st = $('rk2-status'); st.className = 'besked';
    try {
      await Data.tilfoej('retroGemTing', d, { sku: d.sku });
      if (!stille) st.textContent = (d.klar ? '✓ Gemt · klar' : '✓ Gemt') + (Data.status().online ? '' : ' på telefonen – sendes, når der er net');
      tegnRVaelger();
      return true;
    } catch (e) { st.className = 'besked fejl'; st.textContent = 'Ikke gemt: ' + e.message; return false; }
  }
  $('rk2-gem').addEventListener('click', function () { rGem(false); });
  kameraer.rk2 = lavKamera('rk2', 'retroUploadFoto', function () { return rk2.sku; });
  function opdaterRk2() {
    if (!rk2.dato) return;
    rk2Koeb();
    if (!findTing(rk2.sku)) { var a = rk2Ting(); if (a[0]) vaelgTing(a[0].sku); return; }
    tegnRVaelger();
    tegnFotoListe($('rk2-fotos'), rk2.sku, 'retroUploadFoto');
    $('rk2-info').textContent = rk2Info(findTing(rk2.sku));
  }

  // ================= Lego: sortering af dele (pr. køb) =================
  function soegNorm(t) { return String(t).toLowerCase().replace(/\s+/g, ''); }
  var KAMERA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  // Regler (+ sætter ikke ✓, grøn kant ved fuldt antal, ✓ = færdig, markør tilbage i søgefeltet).
  // Første gang et sæt åbnes, kopierer maskinrummet sættets rene liste ind i købets sorteringsark (kræver net).
  var lgv = { dato: null, sku: null, filter: 'alle', pend: {}, timere: {}, redigerer: false, starter: false, vilPoser: false, pose: '', ppend: {}, ptimere: {}, retOps: false, hoved: false, maade: '', aabne: {} };
  function lgNoegle(d) { return d.sku + '|' + d.nr + '|' + d.del; }
  function lgSamme(a, b) { return a.sku === b.sku && a.nr === b.nr && a.del === b.del; }
  // v43: Pak i poser – opsætning (antal poser, diverse) for det valgte sæt, og om skærmen er i pose-tilstand
  function lgOps() { return lgv.dato ? Data.lgKoeb(lgv.dato).opsaet[lgv.sku] || null : null; }
  function lgErPoser() { return !!(lgv.vilPoser || lgOps()); }
  // v44: plan = antal pr. pose efter manualen (kun sæt, hvis rene liste har fanen "Poser"). Uden plan virker alt som i v43.
  function lgPlan() { return lgv.dato ? Data.lgKoeb(lgv.dato).plan.filter(function (x) { return x.sku === lgv.sku; }) : []; }
  function lgPlanTal(plan, d, pose) { var n = 0; plan.forEach(function (x) { if (x.pose === pose && lgSamme(x, d)) n += x.antal; }); return n; }
  function lgHer(d, pose) { var n = 0; (d.poser || []).forEach(function (x) { if (x.pose === pose) n += x.antal; }); return n; }
  function lgPoserAlle() {
    var p = Data.lgKoeb(lgv.dato).poser.slice();
    Object.keys(lgv.ppend).forEach(function (k) {
      var x = lgv.ppend[k];
      p = p.filter(function (y) { return !(lgSamme(y, x) && y.pose === x.pose); });
      if (x.antal > 0) p.push(Object.assign({ gemmer: true }, x));
    });
    return p.filter(function (x) { return x.sku === lgv.sku; });
  }
  function lgPoseOrden(p) { return p === 'Diverse' ? 1000 : p === 'Monteret' ? 1001 : parseInt(p, 10) || 999; }
  // v45: poser, der åbnes sammen i manualen, er én pose ("1+2"). Højeste nummer i posen, og hvilken pose hvert nummer hører til.
  function lgPoseHoej(p) { return /^\d+(\+\d+)*$/.test(p) ? Math.max.apply(null, p.split('+').map(Number)) : 0; }
  function lgGrupper(plan) {
    var g = {};
    plan.forEach(function (x) { if (x.pose.indexOf('+') > 0) x.pose.split('+').forEach(function (n) { g[n] = x.pose; }); });
    return g;
  }
  function lgPoseNavne(antal, plan) {
    var g = lgGrupper(plan), ud = [];
    for (var i = 1; i <= antal; i++) { var n = g[i] || String(i); if (ud.indexOf(n) < 0) ud.push(n); }
    return ud;
  }
  function lgPoseNavn(p) { return p === 'Diverse' ? 'Diverse-posen' : p === 'Monteret' ? 'Monteret' : 'Pose ' + p; }
  function lgErMaerkat(d) { return /sticker sheet/i.test(String(d.del)) || /stk\d*$/i.test(String(d.nr)); }
  function lgDele() {
    var dele = Data.lgKoeb(lgv.dato).dele.filter(function (d) { return d.sku === lgv.sku; })
      .map(function (d) { var p = lgv.pend[lgNoegle(d)]; return p ? Object.assign(d, p, { gemmer: true }) : d; });
    if (!lgOps()) return dele;
    var poser = lgPoserAlle();
    return dele.map(function (d) {
      var mine = poser.filter(function (x) { return lgSamme(x, d); }).sort(function (a, b) { return lgPoseOrden(b.pose) - lgPoseOrden(a.pose); }), sum = 0;
      mine.forEach(function (x) { sum += x.antal; });
      return Object.assign(d, { fundet: mine.length ? sum : null, ok: sum === d.skal, poser: mine, gemmer: d.gemmer || mine.some(function (x) { return x.gemmer; }) });
    });
  }
  function lgPoseAendr(d, pose, antal) {
    var k = lgNoegle(d) + '|' + pose;
    lgv.ppend[k] = { sku: d.sku, nr: d.nr, del: d.del, r: d.r, pose: pose, antal: antal };
    clearTimeout(lgv.ptimere[k]);
    lgv.ptimere[k] = setTimeout(function () { lgPoseSend(k); }, 700);
  }
  async function lgPoseSend(k) {
    var x = lgv.ppend[k];
    clearTimeout(lgv.ptimere[k]); delete lgv.ptimere[k];
    if (!x) return;
    await Data.tilfoej('lgPose', { dato: lgv.dato, r: x.r, sku: x.sku, nr: x.nr, del: x.del, pose: x.pose, antal: x.antal }, { sku: x.sku, nr: x.nr, pose: x.pose });
    if (lgv.ppend[k] === x) delete lgv.ppend[k];
  }
  function lgAendr(d, felter, ms) {
    var k = lgNoegle(d);
    lgv.pend[k] = Object.assign(lgv.pend[k] || {}, felter);
    clearTimeout(lgv.timere[k]);
    lgv.timere[k] = setTimeout(function () { lgSend(d); }, ms || 600);
  }
  function lgSend(d) {
    var k = lgNoegle(d), f = lgv.pend[k];
    clearTimeout(lgv.timere[k]); delete lgv.timere[k];
    if (!f) return;
    delete lgv.pend[k];
    Data.tilfoej('lgGem', Object.assign({ dato: lgv.dato, r: d.r, sku: d.sku, nr: d.nr, del: d.del }, f), { sku: d.sku, nr: d.nr });
  }
  function lgSendAlt() {
    if (lgv.dato) Data.lgKoeb(lgv.dato).dele.forEach(function (d) { if (lgv.pend[lgNoegle(d)]) lgSend(d); });
    Object.keys(lgv.ppend).forEach(function (k) { if (lgv.ptimere[k]) lgPoseSend(k); });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) lgSendAlt(); });
  function lgBesked(t, fejl) { var b = $('lg-besked'); b.hidden = !t; b.textContent = t || ''; b.className = 'besked' + (fejl ? ' fejl' : ''); }

  async function aabnLg(dato, sku, poser) {
    lgv.dato = String(dato); lgv.sku = sku; lgv.redigerer = false; lgv.farve = ''; $('lg-q').value = '';
    lgv.vilPoser = !!poser; lgv.pose = ''; lgv.retOps = false; lgv.hoved = false; lgv.maade = '';
    gaa('lgs');
    lgBesked('');
    lgTegn();
    await lgSikrStartet();
    Data.lgHent(lgv.dato); Data.ldHent();
  }
  async function lgSikrStartet() {
    if (lgDele().length || lgv.starter) return;
    if (Data.status().online === false) { lgBesked('Første gang et sæt sorteres, skal der være net (listen hentes fra Drive).', true); return; }
    lgv.starter = true; lgBesked('Henter sorteringslisten …');
    try { await Data.lgStart(lgv.sku); lgBesked(''); }
    catch (e) { lgBesked(e.message, true); }
    finally { lgv.starter = false; lgTegn(); }
  }
  function lgTilbage() { lgSendAlt(); aabnKlargoering(lgv.dato, lgv.sku, k3.fra); window.scrollTo(0, 0); }
  $('lg-tilbage').addEventListener('click', lgTilbage);
  // v29: tydelig tilbage-knap over søgefeltet og nederst under listen
  document.querySelectorAll('[data-lgtilbage]').forEach(function (b) { b.addEventListener('click', lgTilbage); });
  function lgOpdater() { if (!lgv.redigerer) lgTegn(); else lgTegnStatus(); }
  // Vises delen under den valgte pose? (mærkatarket vises under Diverse – eller under alle poser, hvis der ingen Diverse er)
  function lgIPose(d, plan) {
    if (lgPlanTal(plan, d, lgv.pose) || lgHer(d, lgv.pose)) return true;
    return lgErMaerkat(d) && (lgv.pose === 'Diverse' || !plan.some(function (x) { return x.pose === 'Diverse'; }));
  }
  function lgFiltrer(dele) {
    var q = soegNorm($('lg-q').value), plan = lgOps() ? lgPlan() : [], iPose = plan.length && !lgv.hoved;
    return dele.filter(function (d) {
      var ok = d.ok;
      if (iPose) {
        // Kun delene til den valgte pose (+ det, der allerede ligger i den). Søgning finder også dele til andre poser.
        if (!q && !lgIPose(d, plan)) return false;
        ok = lgErMaerkat(d) ? d.ok : lgHer(d, lgv.pose) >= lgPlanTal(plan, d, lgv.pose);
      }
      if (lgv.filter === 'mangler' && ok) return false;
      if (lgv.filter === 'afkrydset' && !ok) return false;
      if (lgv.farve && lgFarve(d) !== lgv.farve) return false;
      return !q || soegNorm(d.nr + d.del + d.note).indexOf(q) >= 0;
    });
  }
  // v47: figurens dele ligger bag figuren i "Sortér dele". En del hører til figuren, når navnet slutter på figurens nummer: "… (cty0859)".
  function lgFigurFor(d, alle) {
    if (d.type === 'Minifigur') return null;
    var m = / \(([^()\s]+)\)$/.exec(String(d.del || ''));
    return m ? alle.find(function (f) { return f.type === 'Minifigur' && f.nr === m[1]; }) || null : null;
  }
  function lgFigurDele(f, alle) { return f.type === 'Minifigur' ? alle.filter(function (d) { return lgFigurFor(d, alle) === f; }) : []; }
  function lgHel(d) { return !!d.ok && d.fundet !== null && d.fundet !== undefined && d.fundet >= d.skal; }
  // Lukket figur: delene skjules (søgning på selve delen finder den stadig). Åben figur: alle dens dele lige under den.
  function lgFold(liste, alle) {
    var q = soegNorm($('lg-q').value), ud = [];
    liste.forEach(function (d) {
      var f = lgFigurFor(d, alle);
      if (f && liste.indexOf(f) >= 0) {
        if (lgv.aabne[lgNoegle(f)]) return;
        if (!q || soegNorm(d.nr + d.del.slice(0, d.del.lastIndexOf(' (')) + d.note).indexOf(q) < 0) return;
      }
      ud.push(d);
      if (lgv.aabne[lgNoegle(d)]) ud = ud.concat(lgFigurDele(d, alle));
    });
    return ud;
  }
  // En del er ændret: alle dele fundet med ✓ → figuren får ✓. Var delen fundet og er det ikke mere → figurens ✓ fjernes igen.
  function lgFigurEfter(d) {
    var alle = lgDele(), k = lgNoegle(d), nu = alle.find(function (x) { return lgNoegle(x) === k; }), f = nu && lgFigurFor(nu, alle);
    if (!f) return;
    if (lgFigurDele(f, alle).every(lgHel)) { if (!lgHel(f)) lgAendr(f, { fundet: f.skal, ok: true }, 200); }
    else if (lgHel(d) && !lgHel(nu) && f.ok) lgAendr(f, { fundet: null, ok: false }, 200);
  }
  function lgTegnStatus() {
    var dele = lgDele(), saet = findSaet(lgv.sku) || Data.lager().find(function (x) { return x.sku === lgv.sku; }) || {};
    $('lg-info').textContent = 'Køb ' + lgv.dato + ' · ' + lgv.sku + (saet.navn ? ' ' + saet.navn : '') + (saet.sorteret ? ' · sorteret ✓' : '') + (Data.status().lgFejl ? ' · ' + Data.status().lgFejl : '');
    var ok = dele.filter(function (d) { return d.ok; }).length, q = soegNorm($('lg-q').value), ops = lgOps(), pm = lgErPoser();
    var iPose = 0; if (ops && lgv.pose) lgPoserAlle().forEach(function (x) { if (x.pose === lgv.pose) iPose += x.antal; });
    var plan = ops ? lgPlan() : [], slags = 0;
    if (plan.length && !lgv.hoved) dele.forEach(function (d) { if (lgPlanTal(plan, d, lgv.pose)) slags++; });
    $('lg-status').textContent = !dele.length || (pm && !ops) ? '' : plan.length
      ? (lgv.hoved ? ok + ' af ' + dele.length + ' slags dele talt færdig' : lgPoseNavn(lgv.pose) + ': ' + slags + ' slags dele' + (q ? '' : ' · kun delene til denne pose vises')) + (q ? ' · ' + lgFiltrer(dele).length + ' træf i hele sættet' : '')
      : pm
      ? ok + ' af ' + dele.length + ' dele lagt i poser · ' + lgPoseNavn(lgv.pose) + ': ' + iPose + ' stk.' + (q ? ' · ' + lgFiltrer(dele).length + ' træf' : '')
      : ok + ' af ' + dele.length + ' afkrydset' + (q ? ' · ' + lgFold(lgFiltrer(dele), dele).length + ' træf' : '');
    var venter = Object.keys(lgv.pend).length || Object.keys(lgv.ppend).length || Data.poster().some(function (p) { return /^lg(Gem|GemAlle|Pose|PoseOpsaet)$/.test(p.type) && p.data.sku === lgv.sku && p.status !== 'fejl'; });
    document.querySelectorAll('[data-lgtilbage]').forEach(function (b) { b.textContent = '← Tilbage til klargøring – ' + lgv.sku; });
    $('lg-titel').textContent = pm ? 'Pak i poser' : 'Sortér dele';
    $('lg-filter-ok').textContent = plan.length && lgv.hoved ? 'Talt færdig' : pm ? (plan.length ? 'Lagt i posen' : 'Lagt i poser') : 'Afkrydset';
    var rest = dele.length - ok;
    $('lg-alle').hidden = pm || !(dele.length && rest > 0);
    $('lg-alle').textContent = 'Alt i orden – kryds resten af (' + rest + ')';
    $('lg-faerdig').hidden = pm ? !(dele.length && ops) : !(dele.length && ok === dele.length);
    $('lg-faerdig').disabled = !!venter;
    $('lg-faerdig').textContent = venter ? 'Gemmer … (vent et øjeblik)' : pm ? 'Færdig – tjek mod listen' : 'Færdig – overfør til klargøring';
  }
  // v43: pose-panelet – opsætning første gang, ellers knapper for poserne (sidste pose først, Thomas arbejder baglæns)
  function lgTegnPoser(dele) {
    var pm = lgErPoser(), ops = lgOps(), vis = pm && dele.length > 0;
    $('lgp').hidden = !vis;
    var visOps = vis && (!ops || lgv.retOps);
    $('lgp-opsaet').hidden = !visOps; $('lgp-vaelg').hidden = !vis || visOps;
    $('lgp-annuller').hidden = !ops;
    var plan = vis ? lgPlan() : [], mp = plan.length > 0, pAntal = 0;
    plan.forEach(function (x) { if (x.pose !== 'Diverse') pAntal = Math.max(pAntal, lgPoseHoej(x.pose)); });
    $('lgp-start').textContent = !ops ? 'Start pakning' : mp ? 'Gem' : 'Gem antal poser';
    $('lgp-spm').textContent = mp ? 'Sættet har ' + pAntal + ' poser (talt op efter manualen).' + (Object.keys(lgGrupper(plan)).length ? ' Poser, der åbnes sammen i manualen, er lagt sammen, så du pakker ' + lgPoseNavne(pAntal, plan).length + '.' : '') + ' Er det løse dele eller bygget?' : 'Hvor mange poser har sættet?';
    $('lgp-maade').hidden = !mp; $('lgp-antalrk').hidden = mp; $('lgp-opsaet-hjaelp').hidden = mp;
    document.querySelectorAll('[data-lgpmaade]').forEach(function (b) { var til = b.getAttribute('data-lgpmaade') === lgv.maade; b.classList.toggle('til', til); b.setAttribute('aria-pressed', til ? 'true' : 'false'); });
    $('lgp-ret').textContent = mp ? 'Løse dele / bygget' : 'Ret antal poser';
    $('lgp-faner').hidden = !mp || visOps; $('lgp-hoved').hidden = !mp || visOps || !lgv.hoved;
    document.querySelectorAll('[data-lgpvis]').forEach(function (b) { var til = (b.getAttribute('data-lgpvis') === 'hoved') === lgv.hoved; b.classList.toggle('til', til); b.setAttribute('aria-pressed', til ? 'true' : 'false'); });
    if (!vis || visOps || !ops) return;
    var navne = lgPoseNavne(ops.antal, plan);
    if (!(mp && ops.loes)) navne.reverse();
    if (ops.diverse) navne.push('Diverse');
    if (navne.indexOf(lgv.pose) < 0) lgv.pose = navne[0];
    var stk = {}; lgPoserAlle().forEach(function (x) { stk[x.pose] = (stk[x.pose] || 0) + x.antal; });
    // v44: "8 af 296" pr. pose, og ✓ når posen passer præcist med manualen
    var skal = {}, passer = {};
    if (mp) navne.forEach(function (n) {
      skal[n] = 0; passer[n] = true;
      dele.forEach(function (d) { var s = lgPlanTal(plan, d, n); skal[n] += s; if (lgHer(d, n) !== s) passer[n] = false; });
      if (!skal[n]) passer[n] = false;
    });
    if (mp && lgv.hoved) lgTegnHoved(dele, navne, stk, skal, passer);
    $('lgp-vaelg').hidden = mp && lgv.hoved;
    var c = $('lgp-bar'), rul = c.scrollLeft; c.innerHTML = '';
    c.classList.toggle('mange', navne.length > 12);   // v45: mange poser = én række, der rulles til siden
    navne.forEach(function (n) {
      var b = document.createElement('button'); b.type = 'button';
      b.innerHTML = esc(n === 'Diverse' ? 'Div.' : n) + '<small>' + (stk[n] || 0) + (mp ? ' af ' + skal[n] + (passer[n] ? ' ✓' : '') : ' stk.') + '</small>';
      b.className = (n === lgv.pose ? 'til' : '') + (mp && passer[n] ? ' faerdig' : '');
      b.setAttribute('aria-pressed', n === lgv.pose ? 'true' : 'false');
      b.setAttribute('aria-label', lgPoseNavn(n) + ', ' + (stk[n] || 0) + (mp ? ' af ' + skal[n] : '') + ' stk.');
      b.addEventListener('click', function () { lgv.pose = n; lgTegn(); });
      c.appendChild(b);
    });
    if (!ops.diverse) {
      var d = document.createElement('button'); d.type = 'button'; d.className = 'ny'; d.textContent = '+ Diverse-pose';
      d.addEventListener('click', async function () {
        if (!confirm('Tilføj en Diverse-pose til ' + lgv.sku + '?')) return;
        await Data.tilfoej('lgPoseOpsaet', { dato: lgv.dato, sku: lgv.sku, antal: ops.antal, diverse: true }, { sku: lgv.sku });
        lgv.pose = 'Diverse'; lgTegn();
      });
      c.appendChild(d);
    }
    if (navne.length > 12) {   // behold rulningen, og sørg for at den valgte pose kan ses
      c.scrollLeft = rul;
      var valgt = c.querySelector('.til');
      if (valgt && (valgt.offsetLeft < c.scrollLeft || valgt.offsetLeft + valgt.offsetWidth > c.scrollLeft + c.clientWidth)) c.scrollLeft = valgt.offsetLeft - (c.clientWidth - valgt.offsetWidth) / 2;
    }
    $('lgp-vis').textContent = 'Vis indholdet af ' + lgPoseNavn(lgv.pose).toLowerCase();
  }
  // v44: Hovedlisten – hele sættet, tæller af sig selv med (summen af poserne)
  function lgTegnHoved(dele, navne, stk, skal, passer) {
    var ialt = 0, talt = 0, udenTal = 0, udenSkal = 0;
    dele.forEach(function (d) {
      ialt += d.skal; talt += d.fundet || 0;
      if (lgErMaerkat(d)) { udenSkal += d.skal; udenTal += lgHer(d, 'Monteret'); }
    });
    var el = $('lgp-hoved');
    el.innerHTML = '<b></b><div class="lgp-streg"><i></i></div><div class="lille"></div>';
    el.querySelector('b').textContent = 'Hele sættet: ' + talt.toLocaleString('da-DK') + ' af ' + ialt.toLocaleString('da-DK') + ' dele talt';
    el.querySelector('i').style.width = (ialt ? Math.min(100, talt / ialt * 100) : 0) + '%';
    var t = navne.map(function (n) { return lgPoseNavn(n) + ': ' + (stk[n] || 0) + ' af ' + skal[n] + (passer[n] ? ' ✓' : ''); });
    if (udenSkal) t.push('Mærkater: ' + udenTal + ' af ' + udenSkal + (udenTal === udenSkal ? ' ✓' : ''));
    el.querySelector('.lille').innerHTML = t.map(function (x) { return '<div>' + esc(x) + '</div>'; }).join('');
  }
  function lgHovedEl(d, q, oenskes, plan, ops) {
    var el = document.createElement('div'), t = [], navne = [];
    el.className = 'pm-del' + (d.ok ? ' done' : '') + (q ? ' soeg' : '');
    el.innerHTML = '<div class="info lg-info"><button type="button" class="lg-bill" aria-label="Vis stort billede"><img alt="" loading="lazy"></button><div><div class="nr"></div><div class="navn"></div><div class="lgp-fordeling"></div><div class="meta"></div></div></div><div class="lgp-maal"></div>';
    el.querySelector('.nr').innerHTML = esc(d.nr) + (d.type === 'Minifigur' ? '<span class="type">Minifigur</span>' : '');
    el.querySelector('.navn').textContent = d.del;
    lgBillede(el, d, oenskes);
    for (var i = 1; i <= ops.antal; i++) navne.push(String(i));
    navne.push('Diverse');
    navne.forEach(function (n) { var s = lgPlanTal(plan, d, n), h = lgHer(d, n); if (s || h) t.push(lgPoseNavn(n) + ': ' + h + ' af ' + s); });
    if (lgErMaerkat(d)) t.push(lgHer(d, 'Monteret') ? 'Monteret – sidder på klodserne' : 'Trykkes "Monteret" under ' + (ops.diverse ? 'Diverse-posen' : 'poserne'));
    el.querySelector('.lgp-fordeling').textContent = t.join(' · ');
    el.querySelector('.meta').textContent = d.note ? 'Note: ' + d.note : '';
    var m = el.querySelector('.lgp-maal');
    m.innerHTML = (d.fundet || 0) + ' af ' + d.skal + (d.ok ? ' ✓' : '') + '<small>i alt</small>';
    m.classList.toggle('ok', !!d.ok);
    return el;
  }
  function lgTegnSaet() {
    var lk = Data.lgKoeb(lgv.dato), c = $('lg-saet'); c.innerHTML = '';
    var vis = lk.saet.filter(function (x) { return x.startet || x.sku === lgv.sku; });
    if (!vis.some(function (x) { return x.sku === lgv.sku; })) { var s0 = findSaet(lgv.sku); if (s0) vis.push({ sku: s0.sku, setnr: s0.setnr, navn: s0.navn, sorteret: s0.sorteret }); }
    vis.forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button';
      b.innerHTML = '<b>' + esc(x.sku) + '</b><small>' + esc(x.navn || '') + '</small>';
      b.className = (x.sku === lgv.sku ? 'til ' : '') + (x.sorteret ? 'faerdig' : '');
      b.setAttribute('aria-pressed', x.sku === lgv.sku ? 'true' : 'false');
      b.addEventListener('click', async function () {
        if (x.sku === lgv.sku) return;
        lgSendAlt(); lgv.sku = x.sku; lgv.farve = ''; lgv.vilPoser = false; lgv.pose = ''; lgv.retOps = false; lgv.hoved = false; lgv.maade = ''; $('lg-q').value = ''; lgBesked(''); lgTegn(); window.scrollTo(0, 0);
        await lgSikrStartet();
      });
      c.appendChild(b);
    });
  }
  // Billeder af dele (v27): hentes fra mappen CTS/Lego/Sorteringslister/Billeder af dele via maskinrummet og gemmes på enheden.
  // Navn: <item no>-<BrickLink farve-id> (minifigurer: <nr>-MN). Farve-id'er: BrickLink Color Guide, kopieret af Thomas 18-11-2026 (Modulex udeladt).
  var BL_FARVER = {"White":1,"Very Light Gray":49,"Very Light Bluish Gray":99,"Light Gray":9,"Light Bluish Gray":86,"Dark Gray":10,"Dark Bluish Gray":85,"Black":11,"Dark Red":59,"Red":5,"Reddish Orange":167,"Dark Salmon":231,"Salmon":25,"Coral":220,"Light Salmon":26,"Sand Red":58,"Dark Brown":120,"Umber":168,"Brown":8,"Reddish Brown":88,"Light Brown":91,"Medium Brown":240,"Fabuland Brown":106,"Dark Tan":69,"Tan":2,"Light Nougat":90,"Medium Tan":241,"Nougat":28,"Medium Nougat":150,"Dark Nougat":225,"Sienna":169,"Fabuland Orange":160,"Earth Orange":29,"Dark Orange":68,"Rust":27,"Neon Orange":165,"Orange":4,"Medium Orange":31,"Light Orange":32,"Bright Light Orange":110,"Warm Yellowish Orange":172,"Very Light Orange":96,"Dark Yellow":161,"Ochre Yellow":173,"Yellow":3,"Light Yellow":33,"Bright Light Yellow":103,"Neon Yellow":236,"Lemon":171,"Neon Green":166,"Light Lime":35,"Yellowish Green":158,"Medium Lime":76,"Lime":34,"Fabuland Lime":248,"Olive Green":155,"Dark Olive Green":242,"Dark Green":80,"Green":6,"Bright Green":36,"Medium Green":37,"Light Green":38,"Sand Green":48,"Dark Turquoise":39,"Light Turquoise":40,"Aqua":41,"Light Aqua":152,"Dark Blue":63,"Blue":7,"Dark Azure":153,"Little Robots Blue":247,"Maersk Blue":72,"Medium Azure":156,"Sky Blue":87,"Medium Blue":42,"Bright Light Blue":105,"Light Blue":62,"Sand Blue":55,"Dark Royal Blue":109,"Violet":43,"Royal Blue":97,"Medium Violet":73,"Lilac":245,"Blue Violet":174,"Light Lilac":246,"Light Violet":44,"Dark Purple":89,"Purple":24,"Light Purple":93,"Magenta":71,"Medium Lavender":157,"Lavender":154,"Clikits Lavender":227,"Sand Purple":54,"Dark Pink":47,"Bright Pink":104,"Pink":23,"Rose Pink":56,"Warm Pink":175,"Medium Dark Pink":94,"Trans-Clear":12,"Trans-Brown":13,"Trans-Black":251,"Trans-Red":17,"Trans-Neon Orange":18,"Trans-Orange":98,"Trans-Light Orange":164,"Trans-Neon Yellow":121,"Trans-Yellow":19,"Trans-Neon Green":16,"Trans-Bright Green":108,"Trans-Light Green":221,"Trans-Light Bright Green":226,"Trans-Green":20,"Trans-Dark Blue":14,"Trans-Medium Blue":74,"Trans-Light Blue":15,"Trans-Aqua":113,"Trans-Light Purple":114,"Trans-Medium Purple":234,"Trans-Purple":51,"Trans-Dark Pink":50,"Trans-Pink":107,"Chrome Gold":21,"Chrome Silver":22,"Chrome Antique Brass":57,"Chrome Black":122,"Chrome Blue":52,"Chrome Green":64,"Chrome Pink":82,"Pearl White":83,"Pearl Very Light Gray":119,"Pearl Light Gray":66,"Flat Silver":95,"Bionicle Silver":239,"Pearl Dark Gray":77,"Pearl Black":244,"Pearl Light Gold":61,"Pearl Gold":115,"Reddish Gold":235,"Bionicle Gold":238,"Flat Dark Gold":81,"Reddish Copper":249,"Copper":84,"Bionicle Copper":237,"Pearl Brown":255,"Pearl Red":252,"Pearl Green":253,"Pearl Blue":254,"Pearl Sand Blue":78,"Pearl Sand Purple":243,"Satin Trans-Clear":228,"Satin Trans-Brown":229,"Satin Trans-Yellow":170,"Satin Trans-Bright Green":233,"Satin Trans-Light Blue":223,"Satin Trans-Dark Blue":232,"Satin Trans-Purple":230,"Satin Trans-Dark Pink":224,"Metallic Silver":67,"Metallic Green":70,"Metallic Gold":65,"Metallic Copper":250,"Milky White":60,"Glow In Dark White":159,"Glow In Dark Opaque":46,"Glow In Dark Trans":118,"Glitter Trans-Clear":101,"Glitter Trans-Orange":222,"Glitter Trans-Neon Green":163,"Glitter Trans-Light Blue":162,"Glitter Trans-Purple":102,"Glitter Trans-Dark Pink":100,"Speckle Silver":111,"Speckle Gold":151,"Speckle Copper":116};
  var BL_NAVNE = Object.keys(BL_FARVER).sort(function (a, b) { return b.length - a.length; });
  function lgBilledNavn(d) {
    var nr = String(d.nr || '').replace(/\(inv\)$/i, '').trim();
    if (!nr) return '';
    if (d.type === 'Minifigur') return nr + '-MN';
    var del = String(d.del || ''), id = 0;
    for (var i = 0; i < BL_NAVNE.length; i++) if (del.indexOf(BL_NAVNE[i] + ' ') === 0) { id = BL_FARVER[BL_NAVNE[i]]; break; }
    return nr + '-' + id;
  }
  function lgVisStort(url, tekst) {
    var o = document.createElement('div');
    o.className = 'lg-stort';
    o.setAttribute('role', 'dialog');
    o.innerHTML = '<img alt=""><p></p><button type="button" class="knap">Luk</button>';
    o.querySelector('img').src = url;
    o.querySelector('p').textContent = tekst;
    o.addEventListener('click', function () { o.remove(); });
    document.body.appendChild(o);
  }
  // v39: farve pr. del (BrickLink-navnet starter med farven); minifigurer og dele uden farve for sig
  function lgFarve(d) {
    if (d.type === 'Minifigur') return 'Minifigurer';
    var del = String(d.del || '');
    for (var i = 0; i < BL_NAVNE.length; i++) if (del.indexOf(BL_NAVNE[i] + ' ') === 0) return BL_NAVNE[i];
    return 'Uden farve';
  }
  function lgTegnFarver(alle) {
    var antal = {}; alle.forEach(function (d) { var f = lgFarve(d); antal[f] = (antal[f] || 0) + 1; });
    var sidst = { 'Uden farve': 1, 'Minifigurer': 2 };
    var farver = Object.keys(antal).sort(function (a, b) { return (sidst[a] || 0) - (sidst[b] || 0) || a.localeCompare(b); });
    if (lgv.farve && !antal[lgv.farve]) lgv.farve = '';
    var sel = $('lg-farve');
    sel.innerHTML = '<option value="">Alle farver (' + alle.length + ')</option>' + farver.map(function (f) { return '<option value="' + esc(f) + '">' + esc(f) + ' (' + antal[f] + ')</option>'; }).join('');
    sel.value = lgv.farve || '';
    sel.classList.toggle('til', !!lgv.farve);
  }
  function lgTegn() {
    lgTegnSaet();
    lgTegnPoser(lgDele());
    lgTegnStatus();
    var alle = lgDele(), fp = lgOps() && !lgv.hoved ? lgPlan() : [];
    lgTegnFarver(fp.length && !soegNorm($('lg-q').value) ? alle.filter(function (d) { return lgIPose(d, fp); }) : alle);
    var liste = lgFiltrer(alle), q = soegNorm($('lg-q').value), c = $('lg-liste'), pm = lgErPoser();
    c.innerHTML = '';
    if (pm && (!lgOps() || lgv.retOps)) return;
    if (!liste.length) { c.innerHTML = alle.length ? '<p class="hjaelp">Ingen dele passer.</p>' : ''; return; }
    var oenskes = [];
    // Pak i poser: dele der er helt fordelt flyttes nederst (rækkefølgen ellers som listen)
    var plan = pm ? lgPlan() : [], mp = plan.length > 0, ops = lgOps();
    function faerdig(d) { return mp && !lgv.hoved && !lgErMaerkat(d) ? lgHer(d, lgv.pose) >= lgPlanTal(plan, d, lgv.pose) : d.ok; }
    if (pm) liste = liste.filter(function (d) { return !faerdig(d); }).concat(liste.filter(faerdig));
    else liste = lgFold(liste, alle);
    // Søgning: dele til den valgte pose først
    if (mp && !lgv.hoved && q) liste = liste.filter(function (d) { return lgPlanTal(plan, d, lgv.pose); }).concat(liste.filter(function (d) { return !lgPlanTal(plan, d, lgv.pose); }));
    liste.forEach(function (d) {
      if (mp && lgv.hoved) { c.appendChild(lgHovedEl(d, q, oenskes, plan, ops)); return; }
      if (pm) { c.appendChild(lgPoseEl(d, q, oenskes, plan, ops)); return; }
      var el = document.createElement('div'), mangler = d.fundet === null || d.fundet === undefined ? null : d.skal - d.fundet;
      var figDele = lgFigurDele(d, alle), mor = lgFigurFor(d, alle);
      // Mangler figuren noget, er det delene, der tæller som "Missing" – en afkrydset figur gemmes derfor aldrig med for lavt antal
      function gem(felter, ms) {
        if (figDele.length) {
          var ok = felter.ok === undefined ? d.ok : felter.ok, n = felter.fundet === undefined ? d.fundet : felter.fundet;
          if (ok && n !== null && n !== undefined && n < d.skal) felter.fundet = null;
        }
        lgAendr(d, felter, ms); lgFigurEfter(d);
      }
      el.className = 'pm-del' + (d.ok ? ' done' : '') + (q ? ' soeg' : '') + (mor && lgv.aabne[lgNoegle(mor)] && liste.indexOf(mor) >= 0 ? ' lg-figdel' : '');
      el.innerHTML = '<div class="info lg-info"><button type="button" class="lg-bill" aria-label="Vis stort billede"><img alt="" loading="lazy"></button><div><div class="nr"></div><div class="navn"></div><div class="meta"></div></div></div>' +
        '<div class="pm-taeller"><button type="button" aria-label="En mindre">−</button><input type="number" inputmode="numeric" min="0" aria-label="Fundet"><button type="button" aria-label="En mere">+</button><span class="af"></span><button type="button" class="lg-fuld" aria-label="Alle fundet – kryds af">Alle</button></div>' +
        '<button type="button" class="pm-chk" aria-label="Færdig">✓</button>' +
        '<div class="pm-noterad"><input class="note" type="text" placeholder="Note …" aria-label="Note">' +
        '<label class="pm-foto" aria-label="Tag foto af delen">' + KAMERA_SVG + '<span class="pm-antal" hidden></span><input type="file" accept="image/*" capture="environment" hidden></label></div>';
      el.querySelector('.nr').innerHTML = esc(d.nr) + (d.type === 'Minifigur' ? '<span class="type">Minifigur</span>' : '');
      el.querySelector('.navn').textContent = d.del;
      var bn = lgBilledNavn(d), bu = bn ? Data.lgBillede(bn) : '', bk = el.querySelector('.lg-bill'), bi = bk.querySelector('img');
      if (bn && !bu) oenskes.push(bn);
      if (bu) { bi.addEventListener('error', function () { bk.classList.add('tom'); }); bi.src = bu; bk.addEventListener('click', function () { if (!bk.classList.contains('tom')) lgVisStort(bu, d.nr + ' · ' + d.del); }); }
      else bk.classList.add('tom');
      el.querySelector('.meta').innerHTML = 'skal være ' + d.skal + (mangler > 0 ? ' · <span class="miss">mangler ' + mangler + '</span>' : '') + (d.gemmer || d.ventende ? ' · gemmer …' : '');
      var noteFelt = el.querySelector('.note'), tal = el.querySelector('.pm-taeller input'), knp = el.querySelectorAll('.pm-taeller button'), chk = el.querySelector('.pm-chk');
      noteFelt.value = d.note || '';
      noteFelt.addEventListener('focus', function () { lgv.redigerer = true; });
      noteFelt.addEventListener('blur', function () { lgv.redigerer = false; lgSend(d); lgTegn(); });
      noteFelt.addEventListener('input', function () { lgAendr(d, { note: noteFelt.value }, 900); });
      tal.value = d.fundet === null || d.fundet === undefined ? '' : d.fundet;
      el.querySelector('.af').textContent = '/ ' + d.skal;
      chk.setAttribute('aria-pressed', d.ok ? 'true' : 'false');
      if (!d.ok && d.fundet === d.skal) chk.classList.add('klar');
      if (mangler > 0) lgLagerKnap(el, d, mangler);
      knp[0].addEventListener('click', function () { gem({ fundet: Math.max(0, (d.fundet || 0) - 1) }); lgTegn(); });
      knp[1].addEventListener('click', function () { gem({ fundet: (d.fundet || 0) + 1 }); lgTegn(); });
      tal.addEventListener('focus', function () { lgv.redigerer = true; });
      tal.addEventListener('blur', function () { lgv.redigerer = false; lgTegn(); });
      tal.addEventListener('input', function () { var t = tal.value.trim(); gem({ fundet: t === '' ? null : Math.max(0, Math.floor(Number(t)) || 0) }); });
      // "Alle" (v28): antal = Skal være og ✓ i ét tryk
      el.querySelector('.lg-fuld').addEventListener('click', function () {
        var kort = figDele.filter(function (x) { return x.ok && !lgHel(x) && x.fundet !== null && x.fundet !== undefined; });
        if (kort.length && !confirm((kort.length === 1 ? 'En af figurens dele er' : kort.length + ' af figurens dele er') + ' krydset af som manglende:\n' + kort.map(function (x) { return x.del; }).join('\n') + '\n\nSkal alle figurens dele sættes til fundet?')) return;
        figDele.forEach(function (x) { if (!lgHel(x)) lgAendr(x, { fundet: x.skal, ok: true }, 200); });
        gem({ fundet: d.skal, ok: true }, 200);
        lgv.redigerer = false; lgEfterOk();
      });
      chk.addEventListener('click', function () {
        var ok = !d.ok;
        gem({ ok: ok }, 200);
        if (ok) { lgv.redigerer = false; lgEfterOk(); }
        else lgTegn();
      });
      var fk = el.querySelector('.pm-foto'), fi = fk.querySelector('input'), fa = fk.querySelector('.pm-antal');
      var df = Data.lgDelFotos(d), n = df.iDrive + df.venter;
      if (n) { fa.hidden = false; fa.textContent = n; fk.classList.toggle('venter', df.venter > 0); }
      fi.addEventListener('change', async function () {
        var filer = Array.prototype.slice.call(this.files || []); this.value = '';
        if (beskaerer) return;
        beskaerer = true;
        try {
          for (var i = 0; i < filer.length; i++) {
            try { await beskaerOgSend(await Foto.filTilRaa(filer[i]), d.sku + '|' + d.nr + '|' + d.del, 'lgUploadFoto', { sku: d.sku, nr: d.nr, del: d.del, dato: lgv.dato }); }
            catch (e) { toast('Foto: ' + e.message); }
          }
        } finally { beskaerer = false; lgTegn(); }
      });
      if (figDele.length) {
        var fold = document.createElement('button'), aaben = !!lgv.aabne[lgNoegle(d)];
        var fundne = figDele.filter(function (x) { return (x.fundet || 0) >= x.skal; }).length, mgl = figDele.filter(function (x) { return x.ok && x.fundet !== null && x.fundet !== undefined && x.fundet < x.skal; }).length;
        fold.type = 'button'; fold.className = 'lg-fold'; fold.setAttribute('aria-expanded', aaben ? 'true' : 'false');
        fold.innerHTML = '<span>' + (aaben ? 'Skjul dele' : 'Vis dele') + ' (' + figDele.length + ') · ' + fundne + ' fundet' + (mgl ? ' · <b class="miss">' + mgl + ' mangler</b>' : '') + '</span><i aria-hidden="true">' + (aaben ? '▴' : '▾') + '</i>';
        fold.addEventListener('click', function () { var y = window.scrollY; if (aaben) delete lgv.aabne[lgNoegle(d)]; else lgv.aabne[lgNoegle(d)] = true; lgTegn(); window.scrollTo(0, y); });
        el.appendChild(fold);
      }
      c.appendChild(el);
    });
    if (oenskes.length) Data.lgHentBilleder(oenskes);
  }
  // v46: "Du har 3 på lager" ved en del, der mangler → Brug fra lager (lager −, Fundet +). Flere linjer på lager: bedste stand først.
  function lgLagerKnap(el, d, mangler) {
    var varer = Data.ldTil(d), har = varer.reduce(function (a, x) { return a + x.antal; }, 0);
    if (!har) return;
    var n = Math.min(har, mangler), rk = document.createElement('div');
    rk.className = 'ld-brug'; rk.innerHTML = '<span></span><button type="button" class="knap"></button>';
    rk.querySelector('span').textContent = 'Du har ' + har + ' på lager';
    var b = rk.querySelector('button'); b.textContent = 'Brug ' + n + ' fra lager';
    b.addEventListener('click', async function () {
      b.disabled = true;
      lgSend(d);   // et nyt antal, der ikke er sendt endnu, skal med først
      var rest = n;
      for (var i = 0; i < varer.length && rest > 0; i++) {
        var v = varer[i], tag = Math.min(rest, v.antal); rest -= tag;
        await Data.tilfoej('ldBrug', { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), dato: lgv.dato, r: d.r, sku: d.sku, nr: d.nr, del: d.del, antal: tag,
          vare: { koeb: v.koeb, nr: v.nr, farve: v.farve, type: v.type, stand: v.stand } }, { sku: d.sku, nr: d.nr });
      }
      var saet = findSaet(d.sku) || Data.lager().find(function (x) { return x.sku === d.sku; }) || {};
      toast(n + ' stk. flyttet fra lageret til ' + d.sku + (saet.sorteret ? '. Sættet er allerede overført – ret selv "Missing" i Noter.' : ''));
      lgTegn();
    });
    el.appendChild(rk);
  }
  // v43: én del i "Pak i poser": antal i den valgte pose (−/+/tal), "Alle" = resten i posen, mærkatark: "Monteret"
  function lgBillede(el, d, oenskes) {
    var bn = lgBilledNavn(d), bu = bn ? Data.lgBillede(bn) : '', bk = el.querySelector('.lg-bill'), bi = bk.querySelector('img');
    if (bn && !bu) oenskes.push(bn);
    if (bu) { bi.addEventListener('error', function () { bk.classList.add('tom'); }); bi.src = bu; bk.addEventListener('click', function () { if (!bk.classList.contains('tom')) lgVisStort(bu, d.nr + ' · ' + d.del); }); }
    else bk.classList.add('tom');
  }
  function lgPoseEl(d, q, oenskes, plan, ops) {
    var pose = lgv.pose, mine = d.poser || [], her = 0, sum = d.fundet || 0;
    mine.forEach(function (x) { if (x.pose === pose) her += x.antal; });
    var rest = d.skal - sum, maks = her + rest, mont = mine.some(function (x) { return x.pose === 'Monteret'; });
    var el = document.createElement('div');
    el.className = 'pm-del' + (d.ok ? ' done' : '') + (q ? ' soeg' : '');
    el.innerHTML = '<div class="info lg-info"><button type="button" class="lg-bill" aria-label="Vis stort billede"><img alt="" loading="lazy"></button><div><div class="nr"></div><div class="navn"></div><div class="meta"></div><div class="lgp-fordeling"></div></div></div>' +
      '<div class="pm-taeller"><button type="button" aria-label="En mindre i posen">−</button><input type="number" inputmode="numeric" min="0" aria-label="Antal i posen"><button type="button" aria-label="En mere i posen">+</button><span class="lgp-i"></span><button type="button" class="lg-fuld" aria-label="Læg resten i posen">Alle</button></div>' +
      '<div class="pm-noterad"><input class="note" type="text" placeholder="Note …" aria-label="Note">' +
      '<label class="pm-foto" aria-label="Tag foto af delen">' + KAMERA_SVG + '<span class="pm-antal" hidden></span><input type="file" accept="image/*" capture="environment" hidden></label></div>';
    el.querySelector('.nr').innerHTML = esc(d.nr) + (d.type === 'Minifigur' ? '<span class="type">Minifigur</span>' : '');
    el.querySelector('.navn').textContent = d.del;
    lgBillede(el, d, oenskes);
    el.querySelector('.meta').innerHTML = 'skal være ' + d.skal + ' · lagt i poser ' + sum + (rest > 0 ? ' · <span class="miss">mangler ' + rest + '</span>' : ' ✓') + (d.gemmer || d.ventende ? ' · gemmer …' : '');
    el.querySelector('.lgp-fordeling').textContent = mine.map(function (x) { return lgPoseNavn(x.pose) + ': ' + x.antal; }).join(' · ');
    // v44: med posetal fra manualen vises "3 af 5 i pose 4", og "Alle 5" lægger netop det antal i posen
    var mp = plan.length > 0 && !lgErMaerkat(d), skalHer = mp ? lgPlanTal(plan, d, pose) : 0, fyld = mp ? Math.min(skalHer, maks) : maks;
    if (mp) {
      var over = her - skalHer, hvor = lgPoseNavn(pose).replace('Pose', 'pose').replace('Diverse-posen', 'Diverse');
      el.className = 'pm-del' + (skalHer && her === skalHer ? ' done' : '') + (q ? ' soeg' : '');
      el.querySelector('.meta').innerHTML = 'hele sættet: ' + sum + ' af ' + d.skal + (over > 0 ? ' · <span class="miss">' + over + ' for mange efter manualen</span>' : '') +
        (over < 0 && !rest ? ' · <span class="miss">resten ligger i andre poser</span>' : '') + (d.gemmer || d.ventende ? ' · gemmer …' : '');
      var navneP = lgPoseNavne(ops.antal, plan).concat('Diverse');
      el.querySelector('.lgp-fordeling').textContent = 'Manualen: ' + navneP.filter(function (n) { return lgPlanTal(plan, d, n); }).map(function (n) { return lgPoseNavn(n).toLowerCase() + ': ' + lgPlanTal(plan, d, n); }).join(' · ');
      var maal = document.createElement('div');
      maal.className = 'lgp-maal' + (over > 0 ? ' over' : skalHer && her === skalHer ? ' ok' : '');
      maal.innerHTML = her + ' af ' + skalHer + (skalHer && her === skalHer ? ' ✓' : '') + '<small>i ' + esc(hvor) + '</small>';
      el.insertBefore(maal, el.children[1]);
      el.querySelector('.lg-fuld').textContent = 'Alle ' + skalHer;
    }
    var tal = el.querySelector('.pm-taeller input'), knp = el.querySelectorAll('.pm-taeller button');
    tal.value = her; tal.max = maks;
    el.querySelector('.lgp-i').textContent = 'i ' + lgPoseNavn(pose).replace('Pose', 'pose').replace('Diverse-posen', 'diverse');
    knp[0].disabled = her <= 0; knp[1].disabled = rest <= 0;
    el.querySelector('.lg-fuld').disabled = mp ? her >= fyld : rest <= 0;
    if (mp) el.querySelector('.lgp-i').textContent = '';
    function saet(n, efter) {
      n = Math.max(0, Math.min(maks, Math.floor(Number(n)) || 0));
      if (n === her) return;
      lgPoseAendr(d, pose, n);
      if (mp) {
        if (n > skalHer && n > her) toast('Manualen siger ' + skalHer + ' i ' + lgPoseNavn(pose).toLowerCase() + ' – du har lagt ' + n + ' i.');
        if (efter && n === skalHer && n > her) { lgv.redigerer = false; lgEfterOk(); return; }
      } else if (efter && n === maks && rest > 0 && n + (sum - her) === d.skal) { lgv.redigerer = false; lgEfterOk(); return; }
      var y = window.scrollY; lgTegn(); window.scrollTo(0, y);
    }
    knp[0].addEventListener('click', function () { saet(her - 1); });
    knp[1].addEventListener('click', function () { saet(her + 1, true); });
    el.querySelector('.lg-fuld').addEventListener('click', function () { saet(fyld, true); });
    tal.addEventListener('focus', function () { lgv.redigerer = true; });
    tal.addEventListener('change', function () {
      lgv.redigerer = false;
      var t = Math.floor(Number(tal.value)) || 0;
      if (t > maks) toast('Der er kun ' + maks + ' af delen til ' + lgPoseNavn(pose).toLowerCase() + ' (skal være ' + d.skal + ').');
      saet(t);
    });
    tal.addEventListener('blur', function () { lgv.redigerer = false; });
    // Mærkatark: sidder på klodserne → "Monteret" i stedet for en pose
    if (lgErMaerkat(d)) {
      var mb = document.createElement('button'); mb.type = 'button'; mb.className = 'lg-mont'; mb.textContent = 'Monteret';
      mb.setAttribute('aria-pressed', mont ? 'true' : 'false');
      mb.addEventListener('click', function () {
        if (mont) lgPoseAendr(d, 'Monteret', 0);
        else if (d.skal - sum > 0) lgPoseAendr(d, 'Monteret', d.skal - sum + mine.filter(function (x) { return x.pose === 'Monteret'; }).reduce(function (a, x) { return a + x.antal; }, 0));
        lgEfterOk();
      });
      var tl = el.querySelector('.pm-taeller'); tl.innerHTML = ''; tl.appendChild(mb);
      var hj = document.createElement('span'); hj.className = 'lgp-i'; hj.textContent = mont ? 'sidder på klodserne' : 'tryk, når mærkaterne sidder på klodserne'; tl.appendChild(hj);
    }
    var noteFelt = el.querySelector('.note');
    noteFelt.value = d.note || '';
    noteFelt.addEventListener('focus', function () { lgv.redigerer = true; });
    noteFelt.addEventListener('blur', function () { lgv.redigerer = false; lgSend(d); lgTegn(); });
    noteFelt.addEventListener('input', function () { lgAendr(d, { note: noteFelt.value }, 900); });
    var fk = el.querySelector('.pm-foto'), fi = fk.querySelector('input'), fa = fk.querySelector('.pm-antal');
    var df = Data.lgDelFotos(d), n = df.iDrive + df.venter;
    if (n) { fa.hidden = false; fa.textContent = n; fk.classList.toggle('venter', df.venter > 0); }
    fi.addEventListener('change', async function () {
      var filer = Array.prototype.slice.call(this.files || []); this.value = '';
      if (beskaerer) return;
      beskaerer = true;
      try {
        for (var i = 0; i < filer.length; i++) {
          try { await beskaerOgSend(await Foto.filTilRaa(filer[i]), d.sku + '|' + d.nr + '|' + d.del, 'lgUploadFoto', { sku: d.sku, nr: d.nr, del: d.del, dato: lgv.dato }); }
          catch (e) { toast('Foto: ' + e.message); }
        }
      } finally { beskaerer = false; lgTegn(); }
    });
    return el;
  }
  // Opsætning: antal poser (+ diverse). Første gang nulstilles en tidligere optælling af sættet (noter bevares).
  $('lgp-start').addEventListener('click', async function () {
    var antal = Math.floor(Number($('lgp-antal').value)), div = $('lgp-div').checked, ops = lgOps(), plan = lgPlan(), loes = lgv.maade === 'loes';
    if (plan.length) {
      if (!lgv.maade) { toast('Vælg først: løse dele eller bygget.'); return; }
      antal = ops ? ops.antal : 1; div = ops ? !!ops.diverse : false;
      plan.forEach(function (x) { if (x.pose === 'Diverse') div = true; else antal = Math.max(antal, lgPoseHoej(x.pose)); });
    }
    if (!(antal >= 1 && antal <= 60)) { toast('Skriv et antal poser fra 1 til 60.'); return; }
    if (ops) {
      var brugt = lgPoserAlle().filter(function (x) { return x.antal > 0; });
      var for_ = brugt.find(function (x) { return lgPoseHoej(x.pose) > antal; });
      if (for_) { toast('Pose ' + for_.pose + ' har allerede dele – tøm den først.'); return; }
      if (!div && brugt.some(function (x) { return x.pose === 'Diverse'; })) { toast('Diverse-posen har allerede dele – tøm den først.'); return; }
    } else {
      var talt = lgDele().filter(function (d) { return d.fundet !== null && d.fundet !== undefined && d.fundet !== ''; }).length;
      if (talt && !confirm(lgv.sku + ' er allerede delvist talt i "Sortér dele" (' + talt + ' dele).\n\nNår du starter pakning, nulstilles den optælling. Listen og dine noter bevares.')) return;
    }
    lgSendAlt();
    await Data.tilfoej('lgPoseOpsaet', Object.assign({ dato: lgv.dato, sku: lgv.sku, antal: antal, diverse: div }, plan.length ? { loes: loes } : {}), { sku: lgv.sku });
    lgv.retOps = false; var navne = lgPoseNavne(antal, plan); lgv.pose = plan.length && loes ? navne[0] : navne[navne.length - 1];
    lgTegn(); window.scrollTo(0, 0);
  });
  $('lgp-ret').addEventListener('click', function () {
    var ops = lgOps(); if (!ops) return;
    $('lgp-antal').value = ops.antal; $('lgp-div').checked = !!ops.diverse; lgv.maade = ops.loes ? 'loes' : 'bygget'; lgv.retOps = true; lgTegn();
  });
  document.querySelectorAll('[data-lgpmaade]').forEach(function (b) { b.addEventListener('click', function () { lgv.maade = b.getAttribute('data-lgpmaade'); lgTegn(); }); });
  document.querySelectorAll('[data-lgpvis]').forEach(function (b) { b.addEventListener('click', function () { lgv.hoved = b.getAttribute('data-lgpvis') === 'hoved'; lgTegn(); window.scrollTo(0, 0); }); });
  $('lgp-annuller').addEventListener('click', function () { lgv.retOps = false; lgTegn(); });
  // Vis indholdet af den valgte pose (fra telefonens kopi – virker uden net)
  $('lgp-vis').addEventListener('click', function () {
    var poser = lgPoserAlle().filter(function (x) { return x.pose === lgv.pose && x.antal > 0; }), stk = 0, dele = lgDele();
    poser.forEach(function (x) { stk += x.antal; });
    $('lgpv-titel').textContent = lgPoseNavn(lgv.pose) + ' – ' + lgv.sku;
    $('lgpv-hvad').textContent = poser.length ? poser.length + ' slags dele · ' + stk + ' stk.' : 'Posen er tom.';
    var ul = $('lgpv-liste'); ul.innerHTML = '';
    poser.sort(function (a, b) { var da = dele.findIndex(function (d) { return lgSamme(d, a); }), db = dele.findIndex(function (d) { return lgSamme(d, b); }); return da - db; });
    poser.forEach(function (x) {
      var li = document.createElement('li');
      li.innerHTML = '<b></b><span><span class="nr"></span> <span class="t"></span></span>';
      li.querySelector('b').textContent = x.antal + ' ×'; li.querySelector('.nr').textContent = x.nr; li.querySelector('.t').textContent = x.del;
      ul.appendChild(li);
    });
    $('lgpv').hidden = false;
  });
  $('lgpv-luk').addEventListener('click', function () { $('lgpv').hidden = true; });
  $('lg-q').addEventListener('input', function () { lgTegn(); window.scrollTo(0, 0); });
  // v38: efter ✓/Alle – "Hop til toppen" (som før: søgning ryddes, markør i søgefeltet) eller "Bliv her" (søgning og placering bevares)
  function lgHop() { return localStorage.getItem('cts.lgHop') !== '0'; }
  function lgVisHop() { document.querySelectorAll('[data-lghop]').forEach(function (b) { var til = (b.getAttribute('data-lghop') === '1') === lgHop(); b.classList.toggle('til', til); b.setAttribute('aria-pressed', til ? 'true' : 'false'); }); }
  document.querySelectorAll('[data-lghop]').forEach(function (b) {
    b.addEventListener('click', function () { localStorage.setItem('cts.lgHop', b.getAttribute('data-lghop')); lgVisHop(); });
  });
  lgVisHop();
  function lgEfterOk() {
    if (lgHop()) { $('lg-q').value = ''; lgTegn(); window.scrollTo(0, 0); $('lg-q').focus(); return; }
    var y = window.scrollY; lgTegn(); window.scrollTo(0, y);
  }
  $('lg-farve').addEventListener('change', function () { lgv.farve = this.value; lgTegn(); window.scrollTo(0, 0); });
  $('lg-ryd').addEventListener('click', function () { $('lg-q').value = ''; lgTegn(); $('lg-q').focus(); });
  document.querySelectorAll('[data-lgfilter]').forEach(function (b) {
    b.addEventListener('click', function () {
      lgv.filter = b.getAttribute('data-lgfilter');
      document.querySelectorAll('[data-lgfilter]').forEach(function (x) { x.classList.toggle('til', x === b); });
      lgTegn();
    });
  });
  // "Alt i orden – kryds resten af" (v28 + maskinrum 2.5.3): alle dele, der ikke er krydset af, får fuldt antal og ✓ i én omgang.
  // Afkrydsede dele og noter røres ikke.
  $('lg-alle').addEventListener('click', async function () {
    var dele = lgDele(), rest = dele.filter(function (d) { return !d.ok; }).length;
    if (!rest) return;
    var saet = findSaet(lgv.sku) || {};
    if (!confirm('Alt i orden i ' + lgv.sku + (saet.navn ? ' ' + saet.navn : '') + '?\n\nDe ' + rest + ' dele, der ikke er krydset af, får fuldt antal og kryds. Dele du allerede har krydset af, og dine noter, bliver ikke rørt.')) return;
    lgSendAlt();
    await Data.tilfoej('lgGemAlle', { dato: lgv.dato, sku: lgv.sku }, { sku: lgv.sku });
    $('lg-q').value = ''; lgTegn(); window.scrollTo(0, 0);
  });
  // Færdig → vis hvad der skrives i Indkøb (Sorteret, Komplet, Noter) → Overfør (udbakke)
  $('lg-faerdig').addEventListener('click', async function () {
    lgSendAlt();
    if (lgErPoser()) return lgPoseFaerdig();
    $('lgf-fejl').hidden = true; $('lgf-tekst').textContent = 'Henter …'; $('lgf-hvad').textContent = ''; $('lgf-ok').disabled = true; $('lgf').hidden = false;
    try {
      var v = await Api.kald('lgFaerdig', { sku: lgv.sku, vis: true }, 2);
      $('lgf-hvad').textContent = lgv.sku + ': Sorteret ✓' + (v.komplet ? ' · Komplet ✓' : ' · ikke komplet (' + v.mangler + ' del(e) mangler)') + (v.tekst ? ' · tilføjes til Noter:' : ' · intet at tilføje til Noter.');
      $('lgf-tekst').textContent = v.tekst || '';
      $('lgf-tekst').hidden = !v.tekst;
      $('lgf-ok').disabled = false;
    } catch (e) { $('lgf-tekst').textContent = ''; $('lgf-fejl').textContent = e.message + (e.fraServer ? '' : ' (kræver net)'); $('lgf-fejl').hidden = false; }
  });
  $('lgf-annuller').addEventListener('click', function () { $('lgf').hidden = true; });
  // v43: Pak i poser – Færdig: hvad er ikke lagt i nogen pose + indhold pr. pose → Overfør (Sorteret/Komplet/Noter som ved sortering)
  async function lgPoseFaerdig() {
    $('lgpf-fejl').hidden = true; $('lgpf-hvad').textContent = 'Henter …'; $('lgpf-ikke').innerHTML = ''; $('lgpf-poser').innerHTML = '';
    $('lgpf-tekst').hidden = true; $('lgpf-noter-titel').hidden = true; $('lgpf-ok').disabled = true; $('lgpf').hidden = false;
    try {
      var v = await Api.kald('lgPoseFaerdig', { sku: lgv.sku, vis: true }, 2);
      $('lgpf-hvad').textContent = lgv.sku + ': ' + (v.komplet ? 'alle dele er lagt i poser ✓ → Sorteret ✓ · Komplet ✓' : v.mangler + ' slags dele er ikke lagt i nogen pose → Sorteret ✓ · ikke komplet');
      var ik = $('lgpf-ikke');
      if (v.ikkeLagt.length) {
        ik.innerHTML = '<h3 class="miss">Ikke lagt i nogen pose (' + v.ikkeLagt.length + ')</h3><ul class="lgp-indhold"></ul>';
        v.ikkeLagt.forEach(function (x) { var li = document.createElement('li'); li.innerHTML = '<b></b><span><span class="nr"></span> <span class="t"></span></span>'; li.querySelector('b').textContent = x.mangler + ' ×'; li.querySelector('.nr').textContent = x.nr; li.querySelector('.t').textContent = x.del; ik.querySelector('ul').appendChild(li); });
      }
      var pc = $('lgpf-poser');
      pc.innerHTML = '<h3>Indhold pr. pose</h3>';
      v.poser.forEach(function (p) {
        var det = document.createElement('details'), sm = document.createElement('summary'), ul = document.createElement('ul');
        sm.textContent = lgPoseNavn(p.pose) + ' – ' + p.dele.length + ' slags · ' + p.stk + ' stk.'; ul.className = 'lgp-indhold';
        p.dele.forEach(function (x) { var li = document.createElement('li'); li.innerHTML = '<b></b><span><span class="nr"></span> <span class="t"></span></span>'; li.querySelector('b').textContent = x.antal + ' ×'; li.querySelector('.nr').textContent = x.nr; li.querySelector('.t').textContent = x.del; ul.appendChild(li); });
        det.appendChild(sm); det.appendChild(ul); pc.appendChild(det);
      });
      if (!v.poser.length) pc.innerHTML += '<p class="hjaelp">Ingen poser har dele endnu.</p>';
      $('lgpf-tekst').textContent = v.tekst; $('lgpf-tekst').hidden = false; $('lgpf-noter-titel').hidden = false;
      $('lgpf-ok').disabled = false;
    } catch (e) { $('lgpf-hvad').textContent = ''; $('lgpf-fejl').textContent = e.message + (e.fraServer ? '' : ' (kræver net)'); $('lgpf-fejl').hidden = false; }
  }
  $('lgpf-annuller').addEventListener('click', function () { $('lgpf').hidden = true; });
  $('lgpf-ok').addEventListener('click', async function () {
    $('lgpf').hidden = true;
    await Data.tilfoej('lgPoseFaerdig', { sku: lgv.sku, dato: lgv.dato }, { sku: lgv.sku });
    toast('Overfører til klargøring …');
  });
  $('lgf-ok').addEventListener('click', async function () {
    $('lgf').hidden = true;
    await Data.tilfoej('lgFaerdig', { sku: lgv.sku }, { sku: lgv.sku });
    toast('Overfører til klargøring …');
  });

  // ================= Løse dele (v46) =================
  // Lager over løse dele og figurer. Søgefeltet finder både det, der er på lager, og nye dele i kataloget.
  var FARVE_DK = { 'White': 'hvid', 'Black': 'sort', 'Red': 'rød', 'Blue': 'blå', 'Yellow': 'gul', 'Green': 'grøn', 'Tan': 'sandfarvet', 'Brown': 'gl. brun', 'Reddish Brown': 'brun', 'Orange': 'orange',
    'Light Gray': 'gl. lysegrå', 'Dark Gray': 'gl. mørkegrå', 'Light Bluish Gray': 'lysegrå', 'Dark Bluish Gray': 'mørkegrå', 'Dark Red': 'mørkerød', 'Dark Blue': 'mørkeblå', 'Dark Green': 'mørkegrøn', 'Dark Tan': 'mørk sand',
    'Lime': 'lime', 'Pink': 'lyserød', 'Dark Pink': 'mørk lyserød', 'Purple': 'lilla', 'Trans-Clear': 'klar', 'Trans-Red': 'klar rød', 'Trans-Dark Blue': 'klar blå', 'Trans-Light Blue': 'klar lyseblå', 'Trans-Yellow': 'klar gul', 'Trans-Green': 'klar grøn', 'Trans-Orange': 'klar orange', 'Trans-Black': 'røgfarvet' };
  var ldv = { filter: 'alle', maks: 60, pend: {}, timere: {}, redigerer: false, vist: {}, klar: false };
  var LD_CDN = 'https://cdn.rebrickable.com/media/', LD_FELT = { koeb: 1, nr: 1, navn: 1, farve: 1, type: 1, stand: 1, farveId: 1, billede: 1 };
  function ldFarveTekst(f) { return f + (FARVE_DK[f] ? ' (' + FARVE_DK[f] + ')' : ''); }
  function ldIdent(x) { var o = {}; Object.keys(LD_FELT).forEach(function (k) { o[k] = x[k]; }); return o; }
  function ldListe() {
    return Data.ldDele().map(function (x) { var p = ldv.pend[Data.ldNoegle(x)]; return p ? Object.assign(x, p.felter, { ventende: true }) : x; });
  }
  function ldAendr(x, felter, ms) {
    var k = Data.ldNoegle(x), p = ldv.pend[k] = ldv.pend[k] || { ident: ldIdent(x), felter: {} };
    Object.assign(p.felter, felter);
    if (felter.antal !== undefined) ldv.vist[k] = true;   // sat til 0: bliver stående, til siden åbnes igen
    clearTimeout(ldv.timere[k]);
    ldv.timere[k] = setTimeout(function () { ldSend(k); }, ms || 700);
  }
  function ldSend(k) {
    var p = ldv.pend[k]; clearTimeout(ldv.timere[k]); delete ldv.timere[k];
    if (!p) return Promise.resolve();
    delete ldv.pend[k];
    return Data.tilfoej('ldGem', Object.assign({}, p.ident, p.felter), { nr: p.ident.nr });
  }
  function ldSendAlt() { return Promise.all(Object.keys(ldv.pend).map(ldSend)); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) ldSendAlt(); });
  function ldNorm(t) { return String(t).toLowerCase().replace(/(\d)\s*x\s*(?=\d)/g, '$1x'); }
  function visLd() {
    if (!ldv.klar) {
      ldv.klar = true;
      $('ld-farve').innerHTML = '<option value="">Alle farver</option><optgroup label="Mest brugte">' + Object.keys(FARVE_DK).map(function (f) { return '<option value="' + esc(f) + '">' + esc(ldFarveTekst(f)) + '</option>'; }).join('') +
        '</optgroup><optgroup label="Andre">' + Object.keys(BL_FARVER).filter(function (f) { return !FARVE_DK[f]; }).sort().map(function (f) { return '<option value="' + esc(f) + '">' + esc(f) + '</option>'; }).join('') + '</optgroup>';
    }
    ldv.vist = {}; ldv.maks = 60;
    ldTegn(); Data.ldHent();
    Data.katalogHent().catch(function () { if (aktiv === 'ld') ldTegn(); });
  }
  function ldTegnKoeb() {
    var sel = $('ld-koeb'), v = sel.value || localStorage.getItem('cts.ldKoeb') || '', datoer = Data.koebsdatoer(), html = '<option value="alle">Alle køb</option>' +
      datoer.map(function (d) { return '<option value="' + esc(d) + '">Køb ' + esc(d) + (d === '250000' ? ' (eget LEGO)' : '') + '</option>'; }).join('');
    if (sel.innerHTML !== html) sel.innerHTML = html;
    sel.value = v === 'alle' || datoer.indexOf(v) >= 0 ? v : 'alle';
  }
  function ldBillede(el, urler, tekst) {
    var bk = el.querySelector('.lg-bill'), bi = bk.querySelector('img'), i = 0;
    urler = urler.filter(Boolean);
    function naeste() { if (i >= urler.length) { bk.classList.add('tom'); bi.removeAttribute('src'); return; } bi.src = urler[i++]; }
    bi.addEventListener('error', naeste);
    bk.addEventListener('click', function () { if (!bk.classList.contains('tom')) lgVisStort(bi.src, tekst); });
    naeste();
    return function () { var s = bi.getAttribute('src') || ''; return s.indexOf(LD_CDN) === 0 ? s.slice(LD_CDN.length) : ''; };
  }
  function ldTegn() {
    ldTegnKoeb();
    var q = $('ld-q').value.trim(), farve = $('ld-farve').value, koeb = $('ld-koeb').value, alle = ldListe(), ord = ldNorm(q).split(/\s+/).filter(Boolean);
    var iKoeb = alle.filter(function (x) { return koeb === 'alle' || x.koeb === koeb; });
    var stk = 0, fig = 0, slags = 0; iKoeb.forEach(function (x) { if (x.antal > 0) { slags++; if (x.type === 'Minifigur') fig += x.antal; else stk += x.antal; } });
    $('ld-sum').innerHTML = '<span><b>' + stk.toLocaleString('da-DK') + '</b> dele</span><span><b>' + fig.toLocaleString('da-DK') + '</b> figurer</span><span><b>' + slags.toLocaleString('da-DK') + '</b> slags</span>';
    var ialt = {}; alle.forEach(function (x) { var k = x.type + '|' + x.nr + '|' + x.farve; ialt[k] = (ialt[k] || 0) + x.antal; });
    var liste = iKoeb.filter(function (x) {
      if (!(x.antal > 0) && !ldv.vist[Data.ldNoegle(x)]) return false;
      if (ldv.filter === 'dele' && x.type === 'Minifigur' || ldv.filter === 'figurer' && x.type !== 'Minifigur') return false;
      if (farve && x.type !== 'Minifigur' && x.farve !== farve) return false;
      var t = ldNorm([x.nr, x.navn, x.farve, FARVE_DK[x.farve] || '', x.placering, x.note].join(' '));
      return ord.every(function (o) { return t.indexOf(o) >= 0; });
    }).sort(function (a, b) { return a.farve.localeCompare(b.farve) || a.navn.localeCompare(b.navn, 'en', { numeric: true }) || b.stand - a.stand; });
    var fejl = Data.status().ldFejl, bs = $('ld-besked'); bs.hidden = !fejl; bs.textContent = fejl || '';
    $('ld-titel').textContent = 'På lager' + (q || farve ? ' (' + liste.length + ')' : '');
    var c = $('ld-liste'), oenskes = []; c.innerHTML = '';
    if (!liste.length) c.innerHTML = '<p class="hjaelp">' + (q || farve ? 'Ikke på lager.' : 'Ingen løse dele endnu. Søg efter en del, fx "plate 1x6".') + '</p>';
    liste.slice(0, ldv.maks).forEach(function (x) { c.appendChild(ldEl(x, ialt[x.type + '|' + x.nr + '|' + x.farve], oenskes)); });
    $('ld-flere').hidden = liste.length <= ldv.maks; $('ld-flere').textContent = 'Vis flere (' + (liste.length - ldv.maks) + ')';
    if (oenskes.length) Data.lgHentBilleder(oenskes);
    ldTegnNye(q, farve, koeb);
  }
  function ldEl(x, ialt, oenskes) {
    var el = document.createElement('div'); el.className = 'pm-del';
    el.innerHTML = '<div class="info lg-info"><button type="button" class="lg-bill" aria-label="Vis stort billede"><img alt="" loading="lazy"></button><div><div class="nr"></div><div class="navn"></div><div class="meta"></div></div></div>' +
      '<div class="pm-taeller"><button type="button" aria-label="En mindre">−</button><input type="number" inputmode="numeric" min="0" aria-label="Antal"><button type="button" aria-label="En mere">+</button>' +
      '<label class="ld-stand">Stand <select aria-label="Stand"></select></label></div>' +
      '<div class="pm-noterad"><input class="note ld-plads" type="text" placeholder="Placering" aria-label="Placering"><input class="note ld-note" type="text" placeholder="Note …" aria-label="Note"></div>';
    el.querySelector('.nr').innerHTML = esc(x.nr) + (x.type === 'Minifigur' ? '<span class="type">Minifigur</span>' : '');
    el.querySelector('.navn').textContent = (x.farve ? ldFarveTekst(x.farve) + ' · ' : '') + x.navn;
    el.querySelector('.meta').textContent = 'Køb ' + x.koeb + (ialt !== x.antal ? ' · i alt ' + ialt + ' på lager' : '') + (x.ventende ? ' · gemmer …' : '');
    var bn = x.nr + '-' + (x.type === 'Minifigur' ? 'MN' : x.farveId === '' || x.farveId === undefined ? 0 : x.farveId), bu = Data.lgBillede(bn);
    if (!bu) oenskes.push(bn);
    ldBillede(el, [bu, x.billede ? (/^https:/.test(x.billede) ? '' : LD_CDN) + x.billede : ''], x.nr + ' · ' + (x.farve ? x.farve + ' ' : '') + x.navn);
    var knp = el.querySelectorAll('.pm-taeller button'), tal = el.querySelector('.pm-taeller input'), st = el.querySelector('select');
    tal.value = x.antal;
    knp[0].disabled = x.antal <= 0;
    knp[0].addEventListener('click', function () { ldAendr(x, { antal: Math.max(0, x.antal - 1) }); ldTegn(); });
    knp[1].addEventListener('click', function () { ldAendr(x, { antal: x.antal + 1 }); ldTegn(); });
    tal.addEventListener('input', function () { if (tal.value.trim() !== '') ldAendr(x, { antal: Math.max(0, Math.floor(Number(tal.value)) || 0) }); });
    var s = ''; for (var i = 10; i >= 1; i--) s += '<option value="' + i + '">' + i + '</option>';
    st.innerHTML = s; st.value = String(x.stand);
    st.addEventListener('change', async function () {
      var ny = Number(st.value), id = ldIdent(x);
      ldv.redigerer = false;
      await ldSend(Data.ldNoegle(x));   // antal/noter først – nøglen skifter med standen
      await Data.tilfoej('ldGem', Object.assign(id, { nyStand: ny }), { nr: x.nr });
    });
    [['.ld-plads', 'placering'], ['.ld-note', 'note']].forEach(function (f) {
      var i = el.querySelector(f[0]); i.value = x[f[1]] || '';
      i.addEventListener('input', function () { var o = {}; o[f[1]] = i.value; ldAendr(x, o, 900); });
    });
    [tal, st].concat(Array.prototype.slice.call(el.querySelectorAll('.note'))).forEach(function (i) {
      i.addEventListener('focus', function () { ldv.redigerer = true; });
      i.addEventListener('blur', function () { ldv.redigerer = false; ldSend(Data.ldNoegle(x)); setTimeout(function () { if (aktiv === 'ld' && !ldv.redigerer) ldTegn(); }, 150); });
    });
    return el;
  }
  // Nye dele fra kataloget: farve vælges øverst, antal skrives, "Læg på lager"
  function ldTegnNye(q, farve, koeb) {
    var c = $('ld-nye'), h = $('ld-nye-titel'); c.innerHTML = ''; h.hidden = q.length < 2;
    if (q.length < 2) return;
    if (!Data.katalogKlar()) { c.innerHTML = '<p class="hjaelp">' + (navigator.onLine === false ? 'Delkataloget hentes første gang, der er net.' : 'Henter delkataloget (kun første gang) …') + '</p>'; return; }
    var fund = Data.katalogSoeg(q, ldv.filter === 'dele' ? 'Del' : ldv.filter === 'figurer' ? 'Minifigur' : '', 20);
    if (!fund.length) { c.innerHTML = '<p class="hjaelp">Ingen dele i kataloget passer. Prøv på engelsk (plate, brick, tile, slope) eller med delnummeret.</p>'; return; }
    fund.forEach(function (k) {
      var el = document.createElement('div'), fig = k.type === 'Minifigur', rb = farve ? Data.rbFarve(BL_FARVER[farve]) : null; el.className = 'pm-del ld-ny';
      el.innerHTML = '<div class="info lg-info"><button type="button" class="lg-bill" aria-label="Vis stort billede"><img alt="" loading="lazy"></button><div><div class="nr"></div><div class="navn"></div><div class="meta"></div></div></div>' +
        '<div class="pm-taeller"><input type="number" inputmode="numeric" min="1" value="1" aria-label="Antal"><button type="button" class="knap knap-primaer ld-laeg">Læg på lager</button></div>';
      el.querySelector('.nr').innerHTML = esc(k.nr) + (fig ? '<span class="type">Minifigur</span>' : '');
      el.querySelector('.navn').textContent = k.navn;
      el.querySelector('.meta').textContent = fig ? '' : farve ? ldFarveTekst(farve) : 'Vælg farve øverst (billedet kan vise en anden farve)';
      var url = ldBillede(el, [!fig && rb !== null ? LD_CDN + 'parts/ldraw/' + rb + '/' + encodeURIComponent(k.rb) + '.png' : '', k.bill ? LD_CDN + k.bill : ''], k.nr + ' · ' + k.navn);
      var tal = el.querySelector('input');
      tal.addEventListener('focus', function () { ldv.redigerer = true; tal.select(); });
      tal.addEventListener('blur', function () { ldv.redigerer = false; });
      el.querySelector('.ld-laeg').addEventListener('click', async function () {
        var n = Math.floor(Number(tal.value));
        if (!(n >= 1)) { toast('Skriv et antal.'); return; }
        if (koeb === 'alle') { toast('Vælg først, hvilket køb delen kommer fra.'); $('ld-koeb').focus(); return; }
        if (!fig && !farve) { toast('Vælg først en farve.'); $('ld-farve').focus(); return; }
        var ny = { koeb: koeb, nr: k.nr, navn: k.navn, farve: fig ? '' : farve, type: k.type, stand: 8, farveId: fig ? '' : BL_FARVER[farve], billede: url() };
        ldv.redigerer = false;
        var noegle = Data.ldNoegle(ny), gl = ldListe().find(function (x) { return Data.ldNoegle(x) === noegle; }), sum = (gl ? gl.antal : 0) + n;
        clearTimeout(ldv.timere[noegle]); delete ldv.timere[noegle];
        var p = ldv.pend[noegle]; delete ldv.pend[noegle];
        await Data.tilfoej('ldGem', Object.assign(ny, p ? p.felter : {}, { antal: sum }), { nr: k.nr });
        toast(n + ' × ' + (fig ? '' : ldFarveTekst(farve) + ' ') + k.navn + ' lagt på lager (nu ' + sum + ')');
        $('ld-q').focus(); $('ld-q').select();
      });
      c.appendChild(el);
    });
  }
  var ldSoegTimer = null;
  $('ld-q').addEventListener('input', function () { clearTimeout(ldSoegTimer); ldSoegTimer = setTimeout(function () { ldv.maks = 60; ldTegn(); }, 200); });
  $('ld-ryd').addEventListener('click', function () { $('ld-q').value = ''; ldTegn(); $('ld-q').focus(); });
  $('ld-farve').addEventListener('change', function () { ldv.maks = 60; ldTegn(); });
  $('ld-koeb').addEventListener('change', function () { localStorage.setItem('cts.ldKoeb', this.value); ldv.maks = 60; ldTegn(); });
  $('ld-flere').addEventListener('click', function () { ldv.maks += 60; ldTegn(); });
  document.querySelectorAll('[data-ldfilter]').forEach(function (b) {
    b.addEventListener('click', function () {
      ldv.filter = b.getAttribute('data-ldfilter');
      document.querySelectorAll('[data-ldfilter]').forEach(function (x) { x.classList.toggle('til', x === b); });
      ldTegn();
    });
  });

  // ================= Udbakke =================
  var TYPENAVN = { tilfoejDb: 'Nyt sæt i DB', opretBatch: 'Nyt køb', nytKoeb: 'Nyt LEGO – køb', nytFoto: 'Nyt LEGO – foto', gemKlargoering: 'Klargøring', uploadFoto: 'Foto', registrerSalg: 'Salg', saetListet: 'Listet',
    retroOpretKoeb: 'Retro: nyt køb', retroGemTing: 'Retro: klargøring', retroUploadFoto: 'Retro: foto',
    pmGem: 'Playmobil', pmNytSaet: 'Playmobil: nyt sæt', pmUploadFoto: 'Playmobil: foto',
    lgGem: 'Lego-sortering', lgGemAlle: 'Lego: alt i orden', lgFaerdig: 'Lego: sorteret', lgUploadFoto: 'Lego: foto af del',
    ldGem: 'Løse dele', ldBrug: 'Løse dele: brugt i sæt',
    lgPose: 'Lego: pose', lgPoseOpsaet: 'Lego: antal poser', lgPoseFaerdig: 'Lego: pakket i poser' };
  function tegnUdbakke() {
    var c = $('u-liste'); c.innerHTML = '';
    var p = Data.poster();
    var nk = p.filter(function (x) { return x.status === 'kladde'; }).length, nv = p.length - nk;
    $('u-antal').textContent = (nv ? nv + ' venter' + (Data.status().online ? '' : ' · offline') : 'Alt er sendt ✓') + (nk ? ' · ' + nk + ' foto' + (nk > 1 ? 's' : '') + ' ikke sendt' : '');
    p.forEach(function (x) {
      var d = document.createElement('div'); d.className = 'post';
      var hvad = x.type === 'opretBatch' ? 'Batch ' + x.data.dato + ' · ' + x.data.saet.length + ' sæt · ' + B.kr(x.data.pris) + ' kr'
        : x.type === 'nytKoeb' ? x.data.butik + ' · ' + x.data.dato + ' · ' + x.data.linjer.length + ' linjer'
        : x.type === 'registrerSalg' ? x.data.koeber + ' · ' + x.data.varer.map(function (v) { return v.sku; }).join(', ')
        : x.type === 'tilfoejDb' ? x.data.setnr + ' ' + x.data.navn
        : x.type === 'pmGem' ? x.data.saet + ' · ' + (x.data.nr || 'note')
        : x.type === 'lgGem' || x.type === 'lgUploadFoto' ? x.data.sku + ' · ' + x.data.nr
        : x.type === 'ldGem' ? x.data.nr + ' ' + (x.data.farve || '') + (x.data.antal !== undefined ? ' · ' + x.data.antal + ' stk.' : '')
        : x.type === 'ldBrug' ? x.data.sku + ' · ' + x.data.nr + ' · ' + x.data.antal + ' stk.'
        : x.type === 'lgGemAlle' ? x.data.sku + ' · resten krydset af'
        : x.type === 'lgPose' ? x.data.sku + ' · ' + x.data.nr + ' · ' + lgPoseNavn(x.data.pose).toLowerCase() + ': ' + x.data.antal
        : x.type === 'lgPoseOpsaet' ? x.data.sku + ' · ' + x.data.antal + ' poser' + (x.data.diverse ? ' + diverse' : '')
        : x.type === 'lgPoseFaerdig' ? x.data.sku
        : x.type === 'pmNytSaet' ? x.data.navn
        : x.type === 'pmUploadFoto' ? 'Sæt ' + x.data.saet
        : x.type === 'retroOpretKoeb' ? 'Køb ' + x.meta.dato + ' · ' + R.udvid(x.data.ting).length + ' ting · ' + B.kr(x.data.pris) + ' kr' + (x.data.tilfoej ? ' (tilføjet)' : '')
        : x.data.sku;
      d.innerHTML = '<div class="post-top"><span class="navn">' + TYPENAVN[x.type] + '</span><span class="mono">' + esc(hvad) + '</span></div>' +
        '<div class="lille">' + (x.status === 'fejl' ? '<span class="ikke-off">Fejlede:</span> ' + esc(x.fejl) : x.status === 'sender' ? 'Sender …' : x.status === 'kladde' ? 'Ikke sendt – tryk "Send alle" ved sættet' : 'Venter på net') + '</div>';
      if (x.status === 'fejl') {
        var k = document.createElement('div'); k.className = 'knapper';
        var b1 = document.createElement('button'); b1.className = 'knap'; b1.textContent = 'Prøv igen'; b1.addEventListener('click', function () { Data.proevIgen(x.seq); });
        var b2 = document.createElement('button'); b2.className = 'knap'; b2.textContent = 'Slet';
        b2.addEventListener('click', function () { if (confirm('Slette denne post? Den bliver ikke sendt til Sheets.')) Data.slet(x.seq); });
        k.appendChild(b1); k.appendChild(b2); d.appendChild(k);
      }
      c.appendChild(d);
    });
  }
  $('u-send').addEventListener('click', function () { Data.koer(); toast('Prøver at sende …'); });

  // ================= Start =================
  if (Api.erMock()) { var bn = $('testbanner'); bn.hidden = false; bn.textContent = 'TESTTILSTAND – simuleret forbindelse, intet gemmes i Sheets'; }
  Data.paa(function () {
    visStatus();
    if (aktiv === 'lager') tegnLager();
    if (aktiv === 'koeb3') opdaterK3();
    if (aktiv === 'nytlager') visNytLager();
    if (aktiv === 'nytfoto') tegnFotoListe($('nf-fotos'), nf.lagernr, 'nytFoto');
    if (aktiv === 'udbakke') tegnUdbakke();
    if (aktiv === 'rk1') rk1Opdater();
    if (aktiv === 'rk2') opdaterRk2();
    if (aktiv === 'lgs') lgOpdater();
    if (aktiv === 'ld' && !ldv.redigerer) ldTegn();
    if (aktiv === 'koeb3') k3SorterInfo();
    tegnFotoMenu();
  });
  Data.paaHaendelse(function (type, info) {
    if (type === 'nytGemt') toast('Nyt LEGO gemt i Sheets ✓');
    if (type === 'batchGemt') toast(info.afvig ? 'Batch ' + info.dato + ' gemt – men Sheets regnede anderledes for ' + info.afvig + ' sæt. Tjek arket.' : 'Batch ' + info.dato + ' gemt i Sheets ✓');
    if (type === 'lgFaerdig') { toast('Overført ✓ ' + info.sku + ' er sorteret' + (info.komplet ? ' og komplet' : ' (ikke komplet – se Noter)')); if (aktiv === 'koeb3') vaelgSaet(k3.sku); if (lgv.dato) Data.lgHent(lgv.dato); }
    if (type === 'retroKoebGemt') toast('Retro-køb ' + info.dato + ' gemt i Sheets ✓');
    if (type === 'altSendt') toast('Alt er sendt til Sheets ✓');
    if (type === 'salgGemt') toast('Salg gemt i Sheets ✓ ' + info.antal + ' vare(r)' + (info.fortjeneste !== null && info.fortjeneste !== undefined ? ' · fortjeneste ' + B.kr(info.fortjeneste) + ' kr' : ''));
    if (type === 'fejl') toast('Kunne ikke sendes: ' + info.fejl);
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () { /* ignorer */ });
  Data.start();
  gaa('hjem');
  window.CTS = { gaa: gaa, aabnKlargoering: function (d, s) { aabnKlargoering(d, s, 'forside'); } }; // til test
})();
