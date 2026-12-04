/* =====================================================================
   BERNY MARÍN · script.js
   - Un único número de WhatsApp (constante de abajo).
   - html.js  → revelados (con respaldo CSS y por geometría).
   - html.live → efectos pinned/sticky de scroll (se omiten con prefers-reduced-motion).
   - Un único requestAnimationFrame (frame) escribe variables CSS en scroll/resize.
   ===================================================================== */

const WHATSAPP_NUMERO = "5514212991"; // 10 dígitos, sin +52. Vacío = se ocultan los CTA de WhatsApp.

(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const root = document.documentElement;
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(pointer: fine)').matches;
  const mqDesk = window.matchMedia('(min-width: 900px)');
  const LIVE = !RM;
  if (LIVE) root.classList.add('live');

  /* ---------- WhatsApp ---------- */
  function urlWA(texto) {
    return `https://wa.me/52${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
  }
  function abrirWA(texto) {
    if (!WHATSAPP_NUMERO) return;
    window.open(urlWA(texto), '_blank', 'noopener');
  }
  if (!WHATSAPP_NUMERO) {
    root.classList.add('sin-wa');
  } else {
    $$('[data-wa]').forEach(a => {
      a.href = urlWA(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------- Cargador (≤ 2.2 s) ---------- */
  const loader = $('#loader');
  function liberar() {
    if (loader && loader.parentNode) loader.remove();
    root.classList.remove('cargando');
  }
  function abrirLoader() {
    if (!loader || loader.dataset.done) return;
    loader.dataset.done = '1';
    loader.classList.add('open');
    setTimeout(liberar, 650);
  }
  if (loader) {
    if (RM) {
      setTimeout(liberar, 300);
    } else {
      const num = $('#ld-num');
      const t0 = performance.now();
      const DUR = 1300;
      const paso = now => {
        const k = clamp((now - t0) / DUR);
        if (num) num.textContent = Math.round((1 - Math.pow(1 - k, 2)) * 100);
        if (k < 1) requestAnimationFrame(paso);
        else {
          loader.classList.add('pulso');
          setTimeout(abrirLoader, 150);
        }
      };
      requestAnimationFrame(paso);
      setTimeout(liberar, 2200); // tope duro
    }
  }

  /* ---------- Revelados con respaldo por geometría ---------- */
  const revs = $$('.reveal, .rv-lines');
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    revs.forEach(el => io.observe(el));
  } else {
    revs.forEach(el => el.classList.add('in'));
  }
  function revelarGeo() {
    revs.forEach(el => {
      if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight * .95) el.classList.add('in');
    });
  }
  setTimeout(revelarGeo, 2000);
  setTimeout(revelarGeo, 3500);

  /* ---------- Progreso de un contenedor sticky (0–1) ---------- */
  function progreso(el) {
    const r = el.getBoundingClientRect();
    const total = el.offsetHeight - innerHeight;
    return total > 0 ? clamp(-r.top / total) : 0;
  }

  /* ---------- Header, barra de progreso, menú ---------- */
  const hdr = $('#hdr');
  const barra = $('#progreso');
  const menuBtn = $('#menu-btn');
  const menu = $('#menu');
  let lastY = scrollY;
  function menuToggle(abrir) {
    const on = typeof abrir === 'boolean' ? abrir : !root.classList.contains('menu');
    root.classList.toggle('menu', on);
    if (menuBtn) { menuBtn.setAttribute('aria-expanded', String(on)); menuBtn.setAttribute('aria-label', on ? 'Cerrar menú' : 'Abrir menú'); }
    if (menu) menu.setAttribute('aria-hidden', String(!on));
    if (on && hdr) hdr.classList.remove('oculto');
  }
  if (menuBtn) menuBtn.addEventListener('click', () => menuToggle());
  $$('a', menu || document.createElement('div')).forEach(a => a.addEventListener('click', () => menuToggle(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') menuToggle(false); });
  addEventListener('resize', () => { if (innerWidth >= 960) menuToggle(false); });

  function actualizarHeader() {
    const y = scrollY;
    if (hdr && !root.classList.contains('menu')) {
      if (y > lastY + 4 && y > 220) hdr.classList.add('oculto');
      else if (y < lastY - 4 || y < 220) hdr.classList.remove('oculto');
    }
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? clamp(y / max) : 0;
    if (barra) barra.style.transform = `scaleX(${p})`;
    const tc = $('#totop-c');
    if (tc) tc.style.strokeDashoffset = String(145 * (1 - p));
  }

  /* ---------- Botones: punto de hover, ripple, imán ---------- */
  $$('.btn').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--bx', (e.clientX - r.left) + 'px');
      b.style.setProperty('--by', (e.clientY - r.top) + 'px');
    });
    b.addEventListener('click', e => {
      const r = b.getBoundingClientRect();
      const s = Math.max(r.width, r.height) * 2;
      const d = document.createElement('span');
      d.className = 'rip';
      d.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
      b.appendChild(d);
      setTimeout(() => d.remove(), 700);
    });
  });
  if (FINE && !RM) {
    $$('.btn-mag').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) * .22, -8, 8);
        const dy = clamp((e.clientY - (r.top + r.height / 2)) * .22, -8, 8);
        b.style.transform = `translate(${dx}px,${dy}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    /* halo de cursor con lerp */
    const halo = $('.halo');
    if (halo) {
      let tx = innerWidth / 2, ty = innerHeight / 2, cx = tx, cy = ty;
      addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
      const lerpHalo = () => {
        cx += (tx - cx) * .12; cy += (ty - cy) * .12;
        halo.style.transform = `translate3d(${cx}px,${cy}px,0)`;
        requestAnimationFrame(lerpHalo);
      };
      lerpHalo();
    }
    /* tilt + brillo en tarjetas del bento y del catálogo */
    $$('.tilt').forEach(t => {
      t.addEventListener('pointermove', e => {
        const r = t.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
        t.style.setProperty('--ry', ((nx - .5) * 12).toFixed(2) + 'deg');
        t.style.setProperty('--rx', ((.5 - ny) * 12).toFixed(2) + 'deg');
        t.style.setProperty('--mx', (nx * 100) + '%');
        t.style.setProperty('--my', (ny * 100) + '%');
      });
      t.addEventListener('pointerleave', () => { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); });
    });
    $$('.card').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        c.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });
  }

  /* ---------- HERO: canvas de nodos ---------- */
  (function nodos() {
    const cv = $('#nodos');
    if (!cv || RM) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0, pts = [], visible = true;
    const mouse = { x: -999, y: -999 };
    function resize() {
      const r = cv.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = W < 700 ? 55 : 110;
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
    }
    resize();
    addEventListener('resize', resize);
    addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) loop(); }).observe(cv);
    }
    let running = false;
    function loop() {
      if (running) return;
      running = true;
      const tick = () => {
        if (!visible || document.hidden) { running = false; if (!document.hidden && visible) loop(); return; }
        ctx.clearRect(0, 0, W, H);
        for (const p of pts) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
          const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
          if (d < 110 && d > 0) { p.x += dx / d * 1.6; p.y += dy / d * 1.6; }
        }
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i];
          ctx.fillStyle = 'rgba(27,58,83,.35)';
          ctx.beginPath(); ctx.arc(a.x, a.y, 1.8, 0, 6.283); ctx.fill();
          for (let j = i + 1; j < pts.length; j++) {
            const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < 120) {
              ctx.strokeStyle = `rgba(27,58,83,${(1 - d / 120) * .22})`;
              ctx.lineWidth = 1;
              ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            }
          }
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    loop();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
  })();

  /* ---------- HERO: tilt de la silla con mouse / giroscopio ---------- */
  (function tiltSilla() {
    const t = $('#hv-tilt');
    if (!t || RM) return;
    const set = (nx, ny) => {
      t.style.setProperty('--ry', (nx * 7).toFixed(2) + 'deg');
      t.style.setProperty('--rx', (-ny * 7).toFixed(2) + 'deg');
    };
    addEventListener('pointermove', e => set((e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2), { passive: true });
    addEventListener('deviceorientation', e => {
      if (e.gamma == null) return;
      set(clamp(e.gamma / 30, -1, 1), clamp(((e.beta || 45) - 45) / 30, -1, 1));
    }, { passive: true });
  })();

  /* ---------- Manifiesto ---------- */
  const mani = $('#manifiesto');
  const palabras = $$('.w', mani || document.createElement('div'));
  function frameMani() {
    if (!mani || !LIVE) return;
    const p = clamp(progreso(mani) * 1.15);
    const n = palabras.length;
    palabras.forEach((w, i) => {
      const o = .14 + .86 * clamp(p * n - i + 1);
      w.style.setProperty('--o', o.toFixed(3));
    });
  }

  /* ---------- Anatomía (pinned) ---------- */
  const ana = $('#anatomia');
  const anaSvg = ana ? $('.ana-svg', ana) : null;
  const partes = ana ? $$('.part', ana) : [];
  const cotas = ana ? $$('.cota', ana) : [];
  const stages = ana ? $$('.stage', ana) : [];
  const rail = ana ? $$('.rail li', ana) : [];
  const anaN = $('#ana-n');
  const MAPA = [['p-respaldo'], ['p-lumbar'], ['p-asiento'], ['p-brazos', 'p-piston'], ['p-base']];
  let anaIdx = -2, anaFlash = false;
  function frameAna() {
    if (!ana || !LIVE) return;
    const p = progreso(ana);
    const sep = p < .1 ? ease(p / .1) : p > .9 ? ease((1 - p) / .1) : 1;
    ana.style.setProperty('--sep', sep.toFixed(3));
    const idx = (p >= .1 && p <= .9) ? Math.min(4, Math.floor((p - .1) / .16)) : -1;
    const ti = idx < 0 ? (p < .1 ? 0 : 4) : idx;
    const clave = idx * 10 + ti;
    if (clave !== anaIdx) {
      anaIdx = clave;
      partes.forEach(pt => {
        const act = idx >= 0 && MAPA[idx].includes(pt.id);
        pt.classList.toggle('act', act);
        pt.classList.toggle('dim', idx >= 0 && !act);
      });
      cotas.forEach((c, i) => c.classList.toggle('on', i === idx));
      stages.forEach((s, i) => s.classList.toggle('on', i === ti));
      rail.forEach((r, i) => r.classList.toggle('on', i === ti));
      if (anaN) anaN.textContent = '0' + (ti + 1);
    }
    const f = p > .93;
    if (f !== anaFlash && anaSvg) {
      anaFlash = f;
      anaSvg.classList.toggle('flash', f);
    }
  }

  /* ---------- Catálogo ---------- */
  const catPin = $('#catalogo');
  const catScroller = $('#cat-scroller');
  const catTrack = $('#cat-track');
  const catFill = $('#cat-fill');
  const catN = $('#cat-n');
  const cards = $$('.card:not(.card-end)').length + 1; // 8 líneas + cierre
  function setCat(p, idx) {
    if (catFill) catFill.style.transform = `scaleX(${p})`;
    if (catN) catN.textContent = String(clamp(idx + 1, 1, 8)).padStart(2, '0') + ' / 08';
  }
  function frameCat() {
    if (!catPin || !catTrack) return;
    if (LIVE && mqDesk.matches) {
      const p = progreso(catPin);
      const max = Math.max(0, catTrack.offsetWidth - innerWidth);
      catTrack.style.transform = `translate3d(${(-p * max).toFixed(1)}px,0,0)`;
      setCat(p, Math.round(p * 7));
    } else {
      catTrack.style.transform = '';
    }
  }
  if (catScroller) {
    catScroller.addEventListener('scroll', () => {
      if (LIVE && mqDesk.matches) return;
      const max = catScroller.scrollWidth - catScroller.clientWidth;
      const p = max > 0 ? catScroller.scrollLeft / max : 0;
      setCat(p, Math.round(p * (cards - 2)));
    }, { passive: true });
  }

  /* ---------- Espacios: la imagen que se abre ---------- */
  const esp = $('#espacios');
  const espFoto = $('#esp-foto');
  const espImg = $('#esp-img');
  function frameEsp() {
    if (!esp || !espFoto || !LIVE) return;
    const p = progreso(esp);
    const e = ease(clamp(p / .6));
    const vw = innerWidth, vh = innerHeight, mob = vw < 700;
    const w0 = mob ? vw * .84 : vw * .62, h0 = mob ? vh * .52 : vh * .46;
    const ix = (vw - w0) / 2 * (1 - e), iy = (vh - h0) / 2 * (1 - e);
    espFoto.style.clipPath = `inset(${iy.toFixed(1)}px ${ix.toFixed(1)}px ${iy.toFixed(1)}px ${ix.toFixed(1)}px round ${(28 * (1 - e)).toFixed(1)}px)`;
    if (espImg) espImg.style.transform = `scale(${(1.15 - .15 * e).toFixed(4)})`;
    esp.style.setProperty('--fl', (1 - clamp(p / .35)).toFixed(3));
    esp.style.setProperty('--pp', clamp(p / .6).toFixed(3));
    esp.style.setProperty('--t', clamp((p - .6) / .3).toFixed(3));
  }

  /* ---------- Proceso ---------- */
  const pasos = $('#pasos');
  const fgs = pasos ? $$('.pl-fg', pasos) : [];
  const pasoEls = pasos ? $$('.paso', pasos) : [];
  function frameProc() {
    if (!pasos || !LIVE) return;
    const r = pasos.getBoundingClientRect();
    const linea = innerHeight * .65;
    const p = clamp((linea - r.top) / r.height);
    fgs.forEach(f => { f.style.strokeDashoffset = String(1 - p); });
    pasoEls.forEach(el => {
      const n = $('.nodo', el).getBoundingClientRect();
      el.classList.toggle('lit', n.top + n.height / 2 < linea);
    });
  }

  /* ---------- Usos: tarjetas apiladas ---------- */
  const ucards = $$('.ucard');
  function frameUsos() {
    if (!ucards.length || !LIVE) return;
    ucards.forEach((c, i) => {
      const next = ucards[i + 1];
      let k = 0;
      if (next && getComputedStyle(c).position === 'sticky') {
        const top = parseFloat(getComputedStyle(c).top) || 0;
        k = clamp(1 - (next.getBoundingClientRect().top - top) / c.offsetHeight);
      }
      c.style.setProperty('--k', k.toFixed(3));
    });
  }

  /* ---------- Hero parallax, marquee según velocidad ---------- */
  const heroCopy = $('#hero-copy');
  const hvWrap = $('#hv-wrap');
  let lastSY = scrollY, vel = 0, velT = null;
  const mqTracks = $$('.mq-track');
  function frameHero() {
    if (!LIVE) return;
    const y = scrollY, vh = innerHeight;
    if (y < vh * 1.3) {
      if (hvWrap) { hvWrap.style.setProperty('--py', (-y * .12).toFixed(1) + 'px'); hvWrap.style.setProperty('--po', (1 - clamp(y / (vh * .95)) * .75).toFixed(3)); }
      if (heroCopy) heroCopy.style.setProperty('--ty', (-y * .06).toFixed(1) + 'px');
    }
    vel = vel * .8 + Math.abs(y - lastSY) * .2; lastSY = y;
    const rate = 1 + clamp(vel / 40) * 3;
    mqTracks.forEach(t => { if (t.getAnimations) t.getAnimations().forEach(a => { a.playbackRate = rate; }); });
    clearTimeout(velT);
    velT = setTimeout(() => { vel = 0; mqTracks.forEach(t => { if (t.getAnimations) t.getAnimations().forEach(a => { a.playbackRate = 1; }); }); }, 180);
  }

  /* ---------- Motor de scroll (un solo rAF) ---------- */
  let ticking = false;
  function frame() {
    ticking = false;
    actualizarHeader();
    revelarGeo();
    frameHero();
    frameMani();
    frameAna();
    frameCat();
    frameEsp();
    frameProc();
    frameUsos();
  }
  function pedirFrame() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }
  addEventListener('scroll', pedirFrame, { passive: true });
  addEventListener('resize', () => { pedirFrame(); posicionarSegs(); });
  addEventListener('load', () => { pedirFrame(); posicionarSegs(); });
  pedirFrame();

  const totop = $('#totop');
  if (totop) totop.addEventListener('click', () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));

  /* ---------- Bento: chat en bucle ---------- */
  (function chat() {
    const el = $('#chat');
    if (!el || !LIVE) return;
    const bs = $$('.b', el), typing = $('#typing');
    let vis = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(el);
    const esperaVis = async () => { while (!vis || document.hidden) await wait(400); };
    (async () => {
      while (true) {
        bs.forEach(b => b.classList.remove('show'));
        await wait(700);
        for (const b of bs) {
          await esperaVis();
          if (b.dataset.who === 'b' && typing) { typing.classList.add('show'); await wait(950); typing.classList.remove('show'); }
          else await wait(500);
          b.classList.add('show');
          await wait(1400);
        }
        await wait(3000);
      }
    })();
  })();

  /* ---------- Bento: reloj (hora de México) ---------- */
  (function reloj() {
    const hr = $('#h-hr'), mn = $('#h-mn'), sc = $('#h-sc'), est = $('#estado');
    if (!hr || !mn || !sc) return;
    let fmt;
    try {
      fmt = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Mexico_City', hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false });
    } catch (e) { return; }
    function tick() {
      const o = {};
      fmt.formatToParts(new Date()).forEach(p => { if (p.type !== 'literal') o[p.type] = parseInt(p.value, 10); });
      const h = (o.hour || 0) % 24, m = o.minute || 0, s = o.second || 0;
      hr.style.transform = `rotate(${((h % 12) + m / 60) * 30}deg)`;
      mn.style.transform = `rotate(${m * 6 + s / 10}deg)`;
      sc.style.transform = `rotate(${s * 6}deg)`;
      if (est) {
        const abierto = h >= 9 && h < 18;
        est.classList.toggle('on', abierto);
        est.textContent = abierto ? 'En línea ahora' : 'Te respondemos al abrir, a las 9:00';
      }
    }
    tick();
    setInterval(tick, 1000);
  })();

  /* ---------- FAQ (acordeón) ---------- */
  (function faq() {
    const qs = $$('.faq-q');
    qs.forEach((q, i) => {
      const a = document.getElementById(q.getAttribute('aria-controls'));
      const abrir = on => { q.setAttribute('aria-expanded', String(on)); if (a) a.classList.toggle('open', on); };
      abrir(LIVE ? i === 0 : true);
      q.addEventListener('click', () => abrir(q.getAttribute('aria-expanded') !== 'true'));
    });
  })();

  /* ---------- Configurador de silla ---------- */
  const COLORES = { 'Negro': '#22262B', 'Grafito': '#6B7480', 'Azul': '#2E5C9A', 'Verde olivo': '#7A8F4B', 'Terracota': '#C4553F' };
  const cfg = { tipo: 'operativa', resp: 'malla', color: 'Negro', brazos: 'con', base: 'nylon' };
  const LBL = {
    tipo: { operativa: 'Operativa', ejecutiva: 'Ejecutiva', visita: 'De visita' },
    resp: { malla: 'Malla', tapizado: 'Tapizado' },
    brazos: { con: 'Con brazos', sin: 'Sin brazos' },
    base: { nylon: 'Nylon negro', cromada: 'Cromada' }
  };
  const cfgSvg = $('#cfg-svg');
  const cfgCta = $('#cfg-cta');
  function posicionarSegs() {
    $$('.seg').forEach(seg => {
      const ind = $('.seg-ind', seg), act = $('[aria-checked="true"]', seg);
      if (!ind || !act) return;
      ind.style.width = act.offsetWidth + 'px';
      ind.style.transform = `translateX(${act.offsetLeft}px)`;
    });
  }
  function aplicarCfg(animar) {
    if (!cfgSvg) return;
    if (cfg.tipo === 'visita') cfg.base = 'nylon';
    cfgSvg.setAttribute('class', `cfg-chair t-${cfg.tipo} r-${cfg.resp} b-${cfg.brazos} base-${cfg.base}`);
    cfgSvg.style.setProperty('--c-silla', COLORES[cfg.color]);
    const stage = $('#cfg-stage');
    if (stage) stage.style.setProperty('--c-silla', COLORES[cfg.color]);
    $$('[data-grp]').forEach(g => {
      const k = g.dataset.grp;
      $$('[role="radio"]', g).forEach(b => {
        const val = b.dataset.val;
        b.setAttribute('aria-checked', String(val === cfg[k]));
        b.setAttribute('aria-disabled', String(k === 'base' && val === 'cromada' && cfg.tipo === 'visita'));
      });
    });
    const set = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
    set('s-tipo', LBL.tipo[cfg.tipo]); set('s-resp', LBL.resp[cfg.resp]); set('s-color', cfg.color);
    set('s-brazos', LBL.brazos[cfg.brazos]); set('s-base', LBL.base[cfg.base]);
    const msg = `Hola Berny, me gustaría cotizar esta silla: tipo ${LBL.tipo[cfg.tipo]}, respaldo ${LBL.resp[cfg.resp]}, color ${cfg.color}, ${cfg.brazos} brazos, base ${LBL.base[cfg.base]}. ¿Qué opciones tienes disponibles?`;
    if (cfgCta) { cfgCta.dataset.wa = msg; if (WHATSAPP_NUMERO) cfgCta.href = urlWA(msg); }
    posicionarSegs();
    if (animar && LIVE) { cfgSvg.classList.remove('pop'); void cfgSvg.getBoundingClientRect(); cfgSvg.classList.add('pop'); }
  }
  $$('[data-grp]').forEach(g => {
    $$('[role="radio"]', g).forEach(b => b.addEventListener('click', () => {
      if (b.getAttribute('aria-disabled') === 'true') return;
      cfg[g.dataset.grp] = b.dataset.val;
      aplicarCfg(true);
    }));
  });
  aplicarCfg(false);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(posicionarSegs);

  /* ---------- Formulario → WhatsApp ---------- */
  (function formulario() {
    const f = $('#form');
    if (!f) return;
    const btn = $('#f-btn');
    const campos = [
      { id: 'f-nombre', err: 'e-nombre', msg: 'Escribe tu nombre para que Berny sepa con quién habla.' },
      { id: 'f-prod', err: 'e-prod', msg: 'Elige qué estás buscando.' }
    ];
    campos.forEach(c => {
      const el = document.getElementById(c.id);
      el.addEventListener('input', () => { el.closest('.fld').classList.remove('bad'); document.getElementById(c.err).textContent = ''; });
    });
    f.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      campos.forEach(c => {
        const el = document.getElementById(c.id), er = document.getElementById(c.err);
        const vacio = !el.value.trim();
        el.closest('.fld').classList.toggle('bad', vacio);
        er.textContent = vacio ? c.msg : '';
        el.setAttribute('aria-invalid', String(vacio));
        if (vacio && ok) { el.focus(); }
        if (vacio) ok = false;
      });
      if (!ok) return;
      const nombre = $('#f-nombre').value.trim();
      const prod = $('#f-prod').value;
      const cant = $('#f-cant').value.trim();
      const extra = $('#f-msg').value.trim();
      const texto = `Hola Berny, soy ${nombre}. Estoy buscando: ${prod}.${cant ? ` Cantidad aprox.: ${cant}.` : ''}${extra ? ` ${extra}` : ''}`;
      abrirWA(texto);
      if (btn) { btn.classList.add('ok'); setTimeout(() => btn.classList.remove('ok'), 3200); }
    });
  })();

  /* ---------- Botón flotante: burbuja a los 5 s ---------- */
  const waf = $('#wa-float');
  if (waf && WHATSAPP_NUMERO) {
    setTimeout(() => waf.classList.add('show'), 5000);
    setTimeout(() => waf.classList.remove('show'), 7000);
  }
})();
