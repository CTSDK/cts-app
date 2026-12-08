// Fri beskæring af ét foto: træk i hjørner/kanter, træk inde i rammen for at flytte.
// Beskaer.aabn(kilde, valg) → Promise med {x, y, w, h, kilde} i kildens pixels, eller null ved "Tag om"/"Annullér".
// valg.rediger (v35): redigér et gemt foto – knappen "Drej" vises, rammen starter om hele billedet, og kilde kan være drejet.
// valg.serie (v42): {tekst, forrige, naeste} – redigér alle fotos efter hinanden; svaret har handling faerdig/forrige/naeste/slet.
// valg.ramme (v41): start med denne ramme {x,y,w,h} i kildens pixels (fx sidste beskæring af et foto, der ikke er sendt).
(function (rod) {
  'use strict';

  var MIN = 40; // mindste rammestørrelse på skærmen (px)
  var el, flade, lærred, ramme, kilde, skala, visB, visH, r, svarFn, traek, valg = {};

  function byg() {
    el = document.createElement('div');
    el.className = 'beskaer'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Beskær foto');
    el.innerHTML =
      '<div class="beskaer-top">Træk i hjørnerne for at beskære</div>' +
      '<div class="beskaer-flade"><canvas></canvas>' +
      '<div class="b-ramme">' +
      ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map(function (h) { return '<i data-h="' + h + '"></i>'; }).join('') +
      '</div></div>' +
      '<div class="beskaer-serie" hidden>' +
      '<button type="button" class="knap" data-b="forrige">◀ Forrige</button>' +
      '<button type="button" class="knap knap-slet" data-b="slet">Slet</button>' +
      '<button type="button" class="knap" data-b="naeste">Næste ▶</button></div>' +
      '<div class="beskaer-knapper">' +
      '<button type="button" class="knap" data-b="om">Tag om</button>' +
      '<button type="button" class="knap" data-b="drej" hidden>Drej ↻</button>' +
      '<button type="button" class="knap" data-b="hele">Hele billedet</button>' +
      '<button type="button" class="knap knap-gul" data-b="ok">Brug foto</button></div>';
    document.body.appendChild(el);
    flade = el.querySelector('.beskaer-flade');
    lærred = el.querySelector('canvas');
    ramme = el.querySelector('.b-ramme');

    flade.addEventListener('pointerdown', start);
    flade.addEventListener('pointermove', flyt);
    flade.addEventListener('pointerup', slut);
    flade.addEventListener('pointercancel', slut);
    el.querySelector('[data-b="om"]').addEventListener('click', function () { luk(null); });
    el.querySelector('[data-b="drej"]').addEventListener('click', drej);
    el.querySelector('[data-b="hele"]').addEventListener('click', function () { r = { x: 0, y: 0, w: visB, h: visH }; tegn(); });
    el.querySelector('[data-b="ok"]').addEventListener('click', function () { svar(valg.serie ? 'faerdig' : 'ok'); });
    el.querySelector('[data-b="forrige"]').addEventListener('click', function () { svar('forrige'); });
    el.querySelector('[data-b="naeste"]').addEventListener('click', function () { svar('naeste'); });
    el.querySelector('[data-b="slet"]').addEventListener('click', function () { luk({ handling: 'slet' }); });
    window.addEventListener('resize', function () { if (!el.hidden) layout(true); });
  }

  // Luk med rammen i kildens pixels. handling: ok / faerdig / forrige / naeste (serie, v42)
  function svar(handling) {
    if (!gyldig()) layout(false);
    if (!gyldig()) { luk({ x: 0, y: 0, w: kilde.width, h: kilde.height, kilde: kilde, handling: handling }); return; } // nødløsning: hele billedet
    luk({
      x: Math.round(r.x / skala), y: Math.round(r.y / skala),
      w: Math.round(r.w / skala), h: Math.round(r.h / skala), kilde: kilde, handling: handling
    });
  }

  function layout(behold) {
    var kb = kilde.width, kh = kilde.height;
    var maksB = flade.clientWidth, maksH = flade.clientHeight;
    // Fladen kan et øjeblik måle 0 × 0 (fx midt i en omtegning/drejning). Så ville rammen blive ugyldig (NaN) og fotoet tomt
    // – derfor beholdes de gamle mål, og der måles igen ved næste skærmopdatering.
    if (!kb || !kh || !maksB || !maksH) { if (!el.hidden) requestAnimationFrame(function () { if (!el.hidden) layout(behold); }); return; }
    var gl = behold && r ? { x: r.x / skala, y: r.y / skala, w: r.w / skala, h: r.h / skala } : null;
    skala = Math.min(maksB / kb, maksH / kh);
    visB = Math.round(kb * skala); visH = Math.round(kh * skala);
    lærred.width = visB; lærred.height = visH;
    lærred.style.width = visB + 'px'; lærred.style.height = visH + 'px';
    lærred.style.left = Math.round((maksB - visB) / 2) + 'px';
    lærred.style.top = Math.round((maksH - visH) / 2) + 'px';
    lærred.getContext('2d').drawImage(kilde, 0, 0, visB, visH);
    if (gl) r = { x: gl.x * skala, y: gl.y * skala, w: gl.w * skala, h: gl.h * skala };
    else if (valg.ramme) r = { x: valg.ramme.x * skala, y: valg.ramme.y * skala, w: valg.ramme.w * skala, h: valg.ramme.h * skala };
    else if (valg.rediger) r = { x: 0, y: 0, w: visB, h: visH };
    else { var m = Math.round(Math.min(visB, visH) * 0.06); r = { x: m, y: m, w: visB - 2 * m, h: visH - 2 * m }; }
    tegn();
  }

  // Rammen er brugbar: tal > 0 (ikke NaN), og skalaen kendes
  function gyldig() { return !!(r && skala > 0 && isFinite(skala) && r.w > 0 && r.h > 0 && isFinite(r.x) && isFinite(r.y)); }

  function tegn() {
    ramme.style.left = (parseFloat(lærred.style.left) + r.x) + 'px';
    ramme.style.top = (parseFloat(lærred.style.top) + r.y) + 'px';
    ramme.style.width = r.w + 'px';
    ramme.style.height = r.h + 'px';
  }

  function punkt(e) {
    var b = lærred.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top };
  }

  function start(e) {
    var h = e.target.getAttribute && e.target.getAttribute('data-h');
    var p = punkt(e);
    var inde = p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
    if (!h && !inde) return;
    e.preventDefault();
    flade.setPointerCapture(e.pointerId);
    traek = { h: h || 'flyt', p: p, r: { x: r.x, y: r.y, w: r.w, h: r.h }, id: e.pointerId };
  }

  function flyt(e) {
    if (!traek || e.pointerId !== traek.id) return;
    e.preventDefault();
    var p = punkt(e), dx = p.x - traek.p.x, dy = p.y - traek.p.y, o = traek.r, h = traek.h;
    var x1 = o.x, y1 = o.y, x2 = o.x + o.w, y2 = o.y + o.h;
    if (h === 'flyt') {
      var nx = Math.max(0, Math.min(visB - o.w, o.x + dx));
      var ny = Math.max(0, Math.min(visH - o.h, o.y + dy));
      r = { x: nx, y: ny, w: o.w, h: o.h }; tegn(); return;
    }
    if (h.indexOf('w') >= 0) x1 = Math.max(0, Math.min(x2 - MIN, o.x + dx));
    if (h.indexOf('e') >= 0) x2 = Math.min(visB, Math.max(x1 + MIN, o.x + o.w + dx));
    if (h.indexOf('n') >= 0) y1 = Math.max(0, Math.min(y2 - MIN, o.y + dy));
    if (h.indexOf('s') >= 0) y2 = Math.min(visH, Math.max(y1 + MIN, o.y + o.h + dy));
    r = { x: x1, y: y1, w: x2 - x1, h: y2 - y1 }; tegn();
  }

  function slut(e) { if (traek && e.pointerId === traek.id) traek = null; }

  function luk(v) {
    el.hidden = true;
    document.body.classList.remove('laast');
    var fn = svarFn; svarFn = null;
    if (fn) fn(v);
  }

  // Drej billedet 90° med uret (kun ved redigering); rammen nulstilles
  function drej() {
    var c = document.createElement('canvas');
    c.width = kilde.height; c.height = kilde.width;
    var x = c.getContext('2d');
    x.translate(c.width, 0); x.rotate(Math.PI / 2); x.drawImage(kilde, 0, 0);
    kilde = c; r = null; valg.ramme = null; layout(false);
  }

  function aabn(k, v) {
    if (!el) byg();
    kilde = k; r = null; valg = v || {};
    el.querySelector('[data-b="drej"]').hidden = !valg.rediger;
    el.querySelector('[data-b="om"]').textContent = valg.rediger ? 'Annullér' : 'Tag om';
    el.querySelector('[data-b="ok"]').textContent = valg.rediger ? 'Gem' : 'Brug foto';
    var serie = valg.serie;
    el.querySelector('.beskaer-knapper').classList.toggle('fire', !!valg.rediger && !serie);
    el.querySelector('.beskaer-top').textContent = serie ? serie.tekst : valg.rediger ? 'Beskær eller drej fotoet' : 'Træk i hjørnerne for at beskære';
    // Serie (v42): flere fotos efter hinanden – Forrige/Næste/Slet, "Færdig" i stedet for Gem, ingen Annullér
    el.querySelector('.beskaer-serie').hidden = !serie;
    el.querySelector('[data-b="om"]').hidden = !!serie;
    if (serie) {
      el.querySelector('[data-b="ok"]').textContent = 'Færdig';
      el.querySelector('[data-b="forrige"]').disabled = !serie.forrige;
      el.querySelector('[data-b="naeste"]').disabled = !serie.naeste;
    }
    el.hidden = false;
    document.body.classList.add('laast');
    return new Promise(function (ok) {
      svarFn = ok;
      requestAnimationFrame(function () { layout(false); });
    });
  }

  rod.Beskaer = { aabn: aabn, erAaben: function () { return !!(el && !el.hidden); } };
})(this);
