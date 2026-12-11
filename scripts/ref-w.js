/* Lotus, the white edition. The opening, the page dissolves, the scroll-tied zooms and curtains, the collection
   panels, the selected-pieces gallery, the piece pages with their close-up viewer, the four Cs and the
   consultation form. Every effect moves only transform, opacity or clip-path, inside requestAnimationFrame. */
(function () {
  'use strict';
  var root = document.documentElement, WA = '918444833573';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = window.matchMedia('(min-width: 900px)');
  var V = (document.querySelector('link[href*="w.css"]').getAttribute('href').match(/v=(\d+)/) || [])[1] || '1';
  function waLink(t) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t); }
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }

  /* ---------- headlines: each word rises from behind its own mask, line by line ---------- */
  $$('.split').forEach(function (h) {
    var words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map(function (w) { return '<span class="wd" aria-hidden="true"><span>' + w + '</span></span>'; }).join(' ');
    var ws = $$('.wd', h), top0 = null, line = 0, prev = null;
    ws.forEach(function (w, i) {
      var t = w.offsetTop; if (prev !== null && t > prev + 2) line++; prev = t;
      w.firstChild.style.transitionDelay = (line * .11 + i * .018).toFixed(3) + 's';
    });
  });

  /* ---------- the opening: the demo dialog once per visit; then the curtain shows the house mark and lifts ---------- */
  var home = !!$('.hero'), titled = false;
  try { titled = !!sessionStorage.getItem('lotus-title'); } catch (e) {}
  function lift() {
    requestAnimationFrame(function () {
      root.classList.add('ct-title');
      var hold = reduce ? 0 : (home && !titled ? 1500 : 380);     // the full title once per visit, a short beat after that
      try { sessionStorage.setItem('lotus-title', '1'); } catch (e) {}
      setTimeout(function () { root.classList.add('shown'); setTimeout(function () { root.classList.add('settled'); }, 3400); frame(); }, hold);
    });
  }
  var intro = $('.intro');
  function firstImage(cb) {
    var im = $('.hero-media img, .ch-media img, .pp-shot img, .cn-media img, .fm-pillow, .vp-pillow');
    if (!im || im.complete) return cb(1);
    var done = false, fin = function () { if (!done) { done = true; cb(1); } };
    im.addEventListener('load', fin); im.addEventListener('error', fin); setTimeout(fin, 3500);
  }
  if (root.classList.contains('intro-open') && intro) {
    var bar = $('.intro-load i'), go = $('.intro-go');
    var pr = .04, tick = setInterval(function () { pr = Math.min(.9, pr + .06); bar.style.transform = 'scaleX(' + pr + ')'; }, 180);
    firstImage(function () { clearInterval(tick); bar.style.transform = 'scaleX(1)'; });
    var closed = false;
    function close() {
      if (closed) return; closed = true;
      try { sessionStorage.setItem('lotus-intro', '1'); } catch (e) {}
      intro.classList.add('leaving');
      setTimeout(function () { root.classList.toggle('intro-open', false); root.classList.add('intro-seen'); lift(); }, 650);
    }
    go.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('intro-open')) close(); });
    setTimeout(function () { go.focus(); }, 300);
  } else firstImage(lift);

  /* ---------- leaving a page: the curtain rises from below, then the next page opens behind it ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || reduce || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    var u = new URL(a.href, location.href);
    var home = window.LOTUS_BASE || '/w';                                    // /w, or /v for the velvet edition on phones
    if (u.origin !== location.origin || u.pathname.indexOf(home) !== 0 || (u.pathname === location.pathname && u.hash)) return;
    e.preventDefault();
    root.classList.add('ct-below'); void root.offsetHeight; root.classList.add('leaving');
    setTimeout(function () { location.href = a.href; }, 640);
  });
  addEventListener('pageshow', function (e) { if (e.persisted) { root.classList.toggle('leaving', false); root.classList.toggle('ct-below', false); root.classList.add('shown', 'ct-title'); } });

  /* ---------- header: compacts and draws its line once the page moves; transparent over the home film ---------- */
  var hd = $('.hd'), hero = $('.hero');
  function head() {
    var y = scrollY;
    hd.classList.toggle('line', y > 4);
    hd.classList.toggle('compact', y > 40);
    root.classList.toggle('home-top', !!hero && y < hero.offsetHeight - 90);
  }

  /* ---------- the glass bar ----------
     The slab is clear glass, flat on top, its edge rounded down like a quarter circle. A ray from the eye that meets
     the rounded edge is bent inward (Snell's law, glass index 1.5), so each point of the rim shows the page from a
     little further in: that shift, worked out once for the slab's size, is drawn into a displacement map for the
     SVG filter. Red, green and blue are shifted by slightly different amounts, as glass disperses light. */
  var slab = $('.hd-glass'), lgMaps = $$('.lg-map');
  if (slab && lgMaps.length && /Chrome\/\d+/.test(navigator.userAgent) && !/Firefox\//.test(navigator.userAgent)) {
    root.classList.add('lg-refract');
    var slabT = 0;
    function slabMap() {
      var W = Math.round(slab.offsetWidth), H = Math.round(slab.offsetHeight);
      if (!W || !H || (W === slab._w && H === slab._h)) return;
      slab._w = W; slab._h = H;
      var R = Math.min(H / 2, parseFloat(getComputedStyle(slab).borderTopLeftRadius) || H / 2), B = Math.min(R, 15), TH = 30, N = 400;
      function f(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; var u = 1 - t; return Math.sqrt(1 - u * u); }   // the rounded edge: a quarter circle
      var prof = new Float32Array(N + 1), maxD = 0, i, e = .5 / N;
      for (i = 0; i <= N; i++) {
        var t = i / N, sl = TH * (f(t + e) - f(t - e)) / (2 * e) / B, th = Math.atan(sl), tr = Math.asin(Math.sin(th) / 1.5);
        prof[i] = TH * f(t) * Math.tan(th - tr); if (prof[i] > maxD) maxD = prof[i];
      }
      var S = maxD * 2.05, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var cx = cv.getContext('2d'), im = cx.createImageData(W, H), d = im.data, hw = W / 2, hh2 = H / 2;
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
        var px = x + .5 - hw, py = y + .5 - hh2, qx = Math.abs(px) - (hw - R), qy = Math.abs(py) - (hh2 - R);
        var ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, ed = R - Math.sqrt(ox * ox + oy * oy) - Math.min(Math.max(qx, qy), 0);
        var o = (y * W + x) * 4, rr = 128, gg = 128;
        if (ed < B) {
          var nx, ny;
          if (qx > 0 && qy > 0) { var l = Math.sqrt(qx * qx + qy * qy) || 1; nx = qx / l * (px < 0 ? -1 : 1); ny = qy / l * (py < 0 ? -1 : 1); }
          else if (qx > qy) { nx = px < 0 ? -1 : 1; ny = 0; } else { nx = 0; ny = py < 0 ? -1 : 1; }
          var D = prof[Math.round(Math.max(0, ed) / B * N)] / S * 255;
          rr = 128 - nx * D; gg = 128 - ny * D;
        }
        d[o] = rr; d[o + 1] = gg; d[o + 2] = 128; d[o + 3] = 255;
      }
      cx.putImageData(im, 0, 0);
      var url = cv.toDataURL('image/png');
      lgMaps.forEach(function (m) { m.setAttribute('width', W); m.setAttribute('height', H); m.setAttribute('href', url); });
      $$('[data-lg]').forEach(function (fe) { fe.setAttribute('scale', (S * parseFloat(fe.getAttribute('data-lg'))).toFixed(2)); });
    }
    slabMap();
    addEventListener('resize', function () { clearTimeout(slabT); slabT = setTimeout(slabMap, 120); });
  }
  /* clear over pictures, frosted over words: what lies behind the middle of the bar is checked as the page moves */
  if (slab) {
    var fT = 0;
    function textAt(el) { for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return true; return false; }
    function frostCheck() {
      fT = 0;
      var r = slab.getBoundingClientRect(), y = r.top + r.height / 2, hit = false;
      for (var i = 1; i < 12 && !hit; i++) {
        var els = document.elementsFromPoint(r.left + r.width * i / 12, y);
        for (var j = 0; j < els.length; j++) {
          var el = els[j];
          if (el.closest('.hd, .curtain, .intro')) continue;
          if (el.tagName === 'IMG' || el.tagName === 'svg' || el.closest('picture')) break;
          if (textAt(el)) { hit = true; break; }
        }
      }
      slab.classList.toggle('frost', hit);
    }
    function frostSoon() { if (!fT) fT = setTimeout(function () { requestAnimationFrame(frostCheck); }, 70); }
    addEventListener('scroll', frostSoon, { passive: true });
    addEventListener('resize', frostSoon);
    addEventListener('load', frostSoon);
    frostSoon();
  }
  /* a soft light glides over the slab: it follows the cursor on a computer, the tilt of a phone, and the scroll */
  if (slab && !reduce) {
    var gTilt = null, gPtr = null, gq = false;
    function glint() {
      gq = false;
      var x = gPtr !== null ? gPtr : gTilt !== null ? gTilt : .5 + .32 * Math.sin(scrollY / 520);
      var v = Math.round(Math.max(.04, Math.min(.96, x)) * 100);                     // whole steps: a still phone repaints nothing
      if (v !== slab._gx) { slab._gx = v; slab.style.setProperty('--gx', v + '%'); }
    }
    function gGo() { if (!gq) { gq = true; requestAnimationFrame(glint); } }
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) document.addEventListener('pointermove', function (e) { gPtr = e.clientX / innerWidth; gGo(); }, { passive: true });
    addEventListener('deviceorientation', function (e) { if (e.gamma === null) return; gTilt = .5 + Math.max(-.46, Math.min(.46, e.gamma / 50)); gGo(); }, { passive: true });
    addEventListener('scroll', gGo, { passive: true });
    glint();
  }

  /* ---------- the collection panels under the bar (computers) ---------- */
  if (window.matchMedia('(min-width: 1180px) and (hover: hover)').matches) {
    var panels = {}; $$('.mg').forEach(function (m) { panels[m.dataset.for] = m; });
    var openP = null, link = null, tOpen = 0, tClose = 0;
    function fill(m) { $$('img[data-src]', m).forEach(function (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); }); }
    function open(a) {
      var m = panels[a.getAttribute('href')]; if (!m) return close();
      clearTimeout(tClose); if (m === openP) return;
      if (openP) openP.classList.remove('open'); if (link) link.classList.remove('hot');
      fill(m); m.classList.add('open'); a.classList.add('hot'); openP = m; link = a; root.classList.add('mega-open'); hd.classList.add('open');
    }
    function close() { if (!openP) return; openP.classList.remove('open'); if (link) link.classList.remove('hot'); openP = link = null; root.classList.remove('mega-open'); hd.classList.remove('open'); }
    function later() { clearTimeout(tOpen); clearTimeout(tClose); tClose = setTimeout(close, 240); }
    $$('.hd-l a').forEach(function (a) {
      a.addEventListener('mouseenter', function () { clearTimeout(tOpen); clearTimeout(tClose); tOpen = setTimeout(function () { open(a); }, openP ? 0 : 110); });
      a.addEventListener('focus', function () { open(a); });
    });
    hd.addEventListener('mouseleave', later);
    $$('.hd-r a, .hd-r button, .hd-brand').forEach(function (el) { el.addEventListener('mouseenter', later); });
    $$('.mg').forEach(function (m) { m.addEventListener('mouseenter', function () { clearTimeout(tClose); }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    addEventListener('scroll', function () { if (openP) close(); }, { passive: true });
  }

  /* ---------- phone menu ---------- */
  var mb = $('.hd-menu'), menu = $('#menu');
  if (mb && menu) mb.addEventListener('click', function () {
    var o = menu.hidden; menu.hidden = !o; mb.setAttribute('aria-expanded', String(o)); root.classList.toggle('menu-open', o); hd.classList.toggle('open', o);
  });

  /* ---------- fitting: every picture as large as its frame allows, with the whole piece inside ----------
     WBOX gives, for each picture, its shape and the box its piece occupies. The piece must sit inside the frame,
     clear of the top bar and of any words laid over the picture, with a margin for the slow drift (data-fit).
     Within that, the picture covers the frame where it can; where it cannot, its eased paper edge meets the page. */
  var BOX = window.WBOX || {}, phoneQ = window.matchMedia('(max-width: 899px)'), fits = $$('[data-fit]');
  function clampTo(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function fitAll() {
    var ph = phoneQ.matches, hh = (hd && hd.offsetHeight) || 64;
    fits.forEach(function (f) {
      var im = $('img', f); if (!im) return;
      var b = BOX[(ph && im.dataset.kp) || im.dataset.k], W = f.clientWidth, H = f.clientHeight;
      if (!b || !W || !H) return;
      var m = parseFloat(f.dataset.fit) || 0, t = 0, bo = 0, tx;
      if (f.classList.contains('hero-media')) {
        if (ph) { t = hh + 8; bo = H * .17; }                            // clear of the glass bar; the picture fades into the page at its foot
        else { t = hh + 10; tx = $('.hero-text'); if (tx) bo = H - tx.offsetTop + 14; }
      } else if (f.classList.contains('ch-media')) t = hh + 8;                 // the picture runs up behind the glass bar
      else if (f.classList.contains('push-media')) {
        t = hh + 8; tx = $('.push-text', f.parentNode); if (tx) bo = H - tx.offsetTop + 12;
      }
      var a = b[0], mx = m * W, my = m * H, SH = Math.max(60, H - t - bo - 2 * my);
      var D = Math.min(Math.max(W / a, H), (W - 2 * mx) / (a * (b[3] - b[1])), SH / (b[4] - b[2])), Dw = a * D;
      var x = W / 2 - (b[1] + b[3]) / 2 * Dw, y = t + my + SH / 2 - (b[2] + b[4]) / 2 * D;
      if (Dw >= W) x = clampTo(x, W - Dw, 0);
      if (D >= H) y = clampTo(y, H - D, 0);
      x = clampTo(x, mx - b[1] * Dw, W - mx - b[3] * Dw);
      y = clampTo(y, t + my - b[2] * D, H - bo - my - b[4] * D);
      var st = im.style;
      st.left = x.toFixed(1) + 'px'; st.top = y.toFixed(1) + 'px'; st.width = Dw.toFixed(1) + 'px'; st.height = D.toFixed(1) + 'px';
      if (f.classList.contains('push-media')) f.style.transformOrigin = (x + (b[1] + b[3]) / 2 * Dw).toFixed(1) + 'px ' + (y + (b[2] + b[4]) / 2 * D).toFixed(1) + 'px';
    });
  }
  fitAll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  if (phoneQ.addEventListener) phoneQ.addEventListener('change', fitAll);

  /* ---------- the statement: one span per word, lit by the scroll ---------- */
  $$('.fill').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(function (w) { return '<span class="fw" aria-hidden="true">' + w + '</span>'; }).join(' ');
  });
  /* cards and lines rise once, in a short cascade along each row */
  function cascade() {
    $$('.grid').forEach(function (g) {
      var top = null, i = 0;
      $$('.pc', g).forEach(function (c) { var t = c.offsetTop; if (top === null || t > top + 4) { top = t; i = 0; } c.style.setProperty('--i', i++); });
    });
  }
  cascade();
  var rio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  $$('.rise').forEach(function (el) { rio.observe(el); });

  /* ---------- the film: every scroll-tied effect, run in one frame loop for what is on screen ---------- */
  var fx = $$('[data-zoom], [data-wipe], .fill, .pin, .push, .par'), live = new Set(), queued = false, heroText = $('.hero-text');
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) live.add(e.target); else live.delete(e.target); }); frame(); }, { rootMargin: '15% 0px' });
  fx.forEach(function (el) { io.observe(el); });
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  var pin = $('.pin'), row = pin && $('.sel-row', pin), cards = row ? $$('.pc', row) : [], maxX = 0, selN = $('.sel-n'), selBar = $('.sel-bar');
  function measure() {
    if (!pin || reduce) return;
    row.style.setProperty('--x', '0px');
    maxX = Math.max(0, row.scrollWidth - innerWidth);
    pin.style.setProperty('--pin-h', (innerHeight + maxX * 1.15) + 'px');
  }
  function frame() { if (!queued) { queued = true; requestAnimationFrame(run); } }
  function run() {
    queued = false; head();
    if (reduce) return;
    var vh = innerHeight, vw = innerWidth;
    live.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (el.hasAttribute('data-zoom')) {
        var p = el.closest('.hero, .ch') ? 1 - clamp(-r.top / (r.height || vh)) * .6 : clamp((vh - r.top) / (vh + r.height * .5));
        el.style.setProperty('--p', p.toFixed(4));
      }
      if (el.hasAttribute('data-wipe')) el.style.setProperty('--w', (1 - ease(clamp((vh - r.top) / (vh * .8)))).toFixed(4));
      if (el.classList.contains('fill')) {
        var ws = el._w || (el._w = $$('.fw', el)), n = ws.length, f = clamp((vh * .82 - r.top) / (r.height + vh * .3)) * (n + 3);
        for (var i = 0; i < n; i++) { var o = .13 + .87 * clamp((f - i) / 3); if (ws[i]._o !== o) { ws[i]._o = o; ws[i].style.opacity = o.toFixed(3); } }
      }
      if (el === pin && maxX) {
        var t = clamp(-r.top / (r.height - vh));
        row.style.setProperty('--x', (-t * maxX).toFixed(1) + 'px');
        if (selBar) selBar.style.setProperty('--t', t.toFixed(4));
        if (selN) selN.textContent = Math.min(cards.length, 1 + Math.round(t * (cards.length - 1)));
        cards.forEach(function (c) { var b = c.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - vw / 2) / vw; c.style.setProperty('--s', (1 - .08 * clamp(d * 1.4)).toFixed(4)); });
      }
      if (el.classList.contains('push')) {
        var tp = clamp(-r.top / (r.height - vh));
        el.style.setProperty('--ps', (.76 + .24 * ease(clamp(tp / .7))).toFixed(4));       // pushes in until the pair is whole and as large as it can be
        el.style.setProperty('--po', clamp((tp - .42) / .22).toFixed(3));
      }
      if (el.classList.contains('par')) {
        var pp = clamp((vh - r.top) / (vh + r.height));
        el.style.setProperty('--py', ((pp - .5) * r.height * .07).toFixed(1) + 'px');      // within the room left by the fitting
      }
    });
    if (heroText && wide.matches) { var y = Math.min(scrollY, vh); heroText.style.transform = 'translate3d(0,' + (-y * .22).toFixed(1) + 'px,0)'; heroText.style.opacity = Math.max(0, 1 - y / (vh * .6)).toFixed(3); }
  }
  addEventListener('scroll', frame, { passive: true });
  addEventListener('resize', function () { fitAll(); measure(); cascade(); frame(); });
  addEventListener('load', function () { fitAll(); measure(); frame(); });
  measure(); run();

  /* ---------- product cards turn a little toward the cursor (computers) ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    document.addEventListener('pointermove', function (e) {
      var a = e.target.closest && e.target.closest('.pc-img'); if (!a) return;
      var b = a.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      a.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg'); a.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
    }, { passive: true });
    document.addEventListener('pointerout', function (e) { var a = e.target.closest && e.target.closest('.pc-img'); if (a && !a.contains(e.relatedTarget)) { a.style.setProperty('--ry', '0deg'); a.style.setProperty('--rx', '0deg'); } });
  }

  /* ---------- WhatsApp links and the consultation form ---------- */
  $$('[data-wa]').forEach(function (a) { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  var form = $('#consult-form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form), name = (d.get('name') || '').trim(), err = $('#form-error');
    if (!name) { err.hidden = false; form.name.focus(); return; }
    err.hidden = true;
    window.open(waLink('Hello, I would like to book a private consultation.\nName: ' + name + '\nInterested in: ' + d.get('interest') + '\nMeeting: ' + d.get('mode') + (d.get('day') ? '\nPreferred day: ' + d.get('day') : '')), '_blank', 'noopener');
  });

  /* ---------- the four Cs ---------- */
  var picks = $$('.cert-pick'), figs = $$('.cert-fig .cf');
  function pick(c) {
    picks.forEach(function (b) { var on = b.dataset.c === c; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
    figs.forEach(function (g) { g.classList.toggle('on', g.dataset.c === c); });
  }
  picks.forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.c); }); b.addEventListener('mouseenter', function () { if (wide.matches) pick(b.dataset.c); }); });
  if (picks.length && /^#(cut|colour|clarity|carat)$/.test(location.hash)) pick(location.hash.slice(1));

  /* ---------- the piece page ---------- */
  var P = window.LOTUS_PIECES || [];
  function srcset(name) { return '/assets/w/' + name + '-800.webp?v=' + V + ' 800w, /assets/w/' + name + '-1400.webp?v=' + V + ' 1400w'; }
  function card(q) {
    return '<li class="pc"><a href="/w/piece/' + q.k + '"><span class="pc-img"><img class="pc-a" src="/assets/w/' + q.k + '-hero-800.webp?v=' + V + '" srcset="' + srcset(q.k + '-hero') + '" sizes="(min-width: 900px) 23vw, 46vw" alt="' + q.name + '" loading="lazy" decoding="async">' +
      '<img class="pc-b" src="/assets/w/' + q.k + '-side-800.webp?v=' + V + '" srcset="' + srcset(q.k + '-side') + '" sizes="(min-width: 900px) 23vw, 46vw" alt="" loading="lazy" decoding="async"></span>' +
      '<span class="pc-t">' + q.name + '</span><span class="pc-s">' + q.kind + '</span></a></li>';
  }
  var ppName = $('#pp-name');
  if (ppName) {
    var m = location.pathname.match(/piece\/(\d\d)/), key = m ? m[1] : '01';
    var p = P.filter(function (x) { return x.k === key; })[0] || P[0];
    var COL = { ring: ['/w/rings', 'Rings', 'More rings'], band: ['/w/bands', 'Bands', 'More bands'], earring: ['/w/earrings', 'Earrings', 'More pieces'] }[p.type];
    document.title = p.name + ' | Lotus';
    ppName.textContent = p.name; $('#pp-kind').textContent = p.kind; $('#pp-note').textContent = p.note; $('#pp-crumb').textContent = p.name;
    var col = $('#pp-col'); col.href = COL[0]; col.textContent = COL[1];
    var cur = $('.hd-l a[href="' + COL[0] + '"]'); if (cur) cur.setAttribute('aria-current', 'page');
    $('#pp-wa').href = waLink('Hello, I would like to know more about the ' + p.name + ' (piece ' + p.k + ').');
    [['#pp-a', 'hero', p.name], ['#pp-b', 'side', p.name + ', from the side']].forEach(function (s) {
      var im = $(s[0]); im.alt = s[2]; im.sizes = '(min-width: 900px) 56vw, 100vw'; im.srcset = srcset(p.k + '-' + s[1]); im.src = '/assets/w/' + p.k + '-' + s[1] + '-800.webp?v=' + V;
      var on = function () { im.classList.add('in'); };
      if (im.complete && im.naturalWidth) requestAnimationFrame(on); else im.addEventListener('load', on);
    });
    $('#pp-more').innerHTML = P.filter(function (q) { return q.k !== p.k && q.type === p.type; }).concat(P.filter(function (q) { return q.type !== p.type; })).slice(0, 4).map(card).join('');
    $('.more h2').textContent = COL[2];
    $$('.pp-info > *').forEach(function (el, i) { el.classList.add('rise'); el.style.setProperty('--i', i); rio.observe(el); });
    $$('#pp-more .pc').forEach(function (el) { rio.observe(el); }); cascade();
    /* phones: the pictures swipe; the dots follow */
    var gal = $('#pp-gal'), dots = $$('.pp-dots i');
    gal.addEventListener('scroll', function () { var i = Math.round(gal.scrollLeft / gal.clientWidth); dots.forEach(function (d, j) { d.classList.toggle('on', j === i); }); }, { passive: true });
    /* the close-up: a large picture that follows the cursor or a finger */
    var zoom = $('#zoom'), zi = $('#zoom-img'), zx = .5, zy = .5, tx = .5, ty = .5, zr = 0;
    function zpos() { zx += (tx - zx) * .12; zy += (ty - zy) * .12;
      var w = zi.offsetWidth, h = zi.offsetHeight, ox = Math.max(0, w - innerWidth), oy = Math.max(0, h - innerHeight);
      zi.style.transform = 'translate(' + (-w / 2 + ox * (.5 - zx)).toFixed(1) + 'px,' + (-h / 2 + oy * (.5 - zy)).toFixed(1) + 'px)';
      if (!zoom.hidden && (Math.abs(tx - zx) > .001 || Math.abs(ty - zy) > .001)) zr = requestAnimationFrame(zpos); else zr = 0; }
    function zgo() { if (!zr) zr = requestAnimationFrame(zpos); }
    $$('.pp-shot').forEach(function (b) {
      b.addEventListener('click', function () {
        zi.src = '/assets/w/' + p.k + '-' + b.dataset.view + '-1400.webp?v=' + V; zi.alt = p.name;
        zoom.hidden = false; root.style.overflow = 'hidden'; zx = zy = tx = ty = .5; zgo();
      });
    });
    function zclose() { zoom.hidden = true; root.style.overflow = ''; }
    zoom.addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth; ty = e.clientY / innerHeight; zgo(); });
    zoom.addEventListener('click', function (e) { if (e.pointerType === 'mouse' || e.target.closest('.zoom-x') || !e.pointerType) zclose(); });
    $('.zoom-x').addEventListener('click', zclose);
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !zoom.hidden) zclose(); });
  }
})();
