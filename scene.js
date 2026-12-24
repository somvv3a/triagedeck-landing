/* TriageDeck landing — one continuous scroll-driven camera.
   Lenis for the inertia, Motion for the scroll-linked movement. */

(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = window.matchMedia('(max-width: 880px)').matches;
  const M = window.Motion;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  if (reduce) {
    document.documentElement.classList.add('rm');
    return;
  }

  /* ── smooth scrolling ─────────────────────────────────────── */
  if (window.Lenis) {
    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.15,
      anchors: true,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
    });
    window.__lenis = lenis;
  }

  if (!M) return;
  const { animate, scroll, stagger } = M;
  const EASE = [0.22, 0.61, 0.36, 1];

  /* Desktop beats are pinned: six evenly spaced keyframes line up with the
     sticky window of a 155vh beat, so the content is fully up exactly while
     the stage is held and gone before the next room arrives.
     On a phone the beats flow normally, so content just fades up and stays. */
  const OFF = narrow ? ['start end', 'center center'] : ['start end', 'end start'];
  const op = narrow ? [0, 1] : [0, 0, 1, 1, 0, 0];
  const rise = (a) => (narrow ? [a[1], 0] : a);
  const climb = (a) => (narrow ? [a[0], a[2], a[2], a[2], a[4], a[5]] : a);

  const link = (el, keyframes, target, offset = OFF, opts = {}) => {
    if (!el || !target) return;
    scroll(animate(el, keyframes, { easing: 'linear', ...opts }), { target, offset });
  };

  /* ── hero: load reveal, then the camera pulls in ───────────── */

  const hero = $('#top');
  const heroCopy = $('.hero-copy');
  const deck = $('.deck-wrap');

  animate($$('[data-hero-el]'), { opacity: [0, 1], y: [22, 0] }, {
    delay: stagger(0.07, { startDelay: 0.12 }),
    duration: 0.95,
    easing: EASE
  });

  if (hero) {
    link(heroCopy, { opacity: [1, 1, 0], y: [0, 0, -80] }, hero, ['start start', 'end start']);
    link(deck, { y: [0, 0, -30], scale: [1, 1.04, 1.16], opacity: [1, 1, 0.15] }, hero, ['start start', 'end start']);
    $$('.chip').forEach((chip, i) => {
      const dir = i % 2 ? -1 : 1;
      link(chip, { y: [0, dir * -46], opacity: [1, 0] }, hero, ['start start', 'end start']);
    });
    const cue = $('.cue');
    if (cue) link(cue, { opacity: [1, 0] }, hero, ['start start', 'start center']);
  }

  /* pointer parallax on the deck (CSS custom props, no JS per frame) */
  const heroStage = hero && $('.stage', hero);
  if (heroStage && deck) {
    const target = $('.deck', heroStage);
    heroStage.addEventListener('pointermove', (e) => {
      const r = heroStage.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      target.style.setProperty('--ry', (dx * 9).toFixed(2) + 'deg');
      target.style.setProperty('--rx', (dy * -6).toFixed(2) + 'deg');
    });
    heroStage.addEventListener('pointerleave', () => {
      target.style.setProperty('--ry', '0deg');
      target.style.setProperty('--rx', '0deg');
    });
  }

  /* ── 01 flood ─────────────────────────────────────────────── */

  const flood = $('#flood');
  if (flood) {
    $$('[data-wall]').forEach((wall) => {
      const dir = Number(wall.dataset.wall) || 1;
      const track = $('.wall-track', wall);
      link(track, { y: [dir * 90, dir * -90] }, flood);
    });
    link($('[data-copy]', flood), { opacity: op, y: rise([70, 50, 0, 0, -50, -70]) }, flood);
  }

  /* ── 02 triage ────────────────────────────────────────────── */

  const triage = $('#triage');
  if (triage) {
    link($('[data-copy]', triage), { opacity: op, y: rise([70, 50, 0, 0, -50, -70]) }, triage);
    link($('[data-drawer]', triage), {
      opacity: op,
      y: climb([120, 80, 0, 0, -50, -70]),
      scale: narrow ? [0.94, 1] : [0.9, 0.92, 1, 1, 1.03, 1.05]
    }, triage);
    link($('.score-badge', triage), {
      opacity: op,
      y: climb([150, 110, 0, 0, -60, -90]),
      rotate: narrow ? [-10, 0] : [-14, -12, 0, 0, 4, 6]
    }, triage);
    $$('.f-bar i', triage).forEach((bar) => {
      const w = Number(bar.dataset.w) || 1;
      link(bar, { scaleX: narrow ? [0, w] : [0, w, w, 0] }, triage);
    });
  }

  /* ── 03 verdict ───────────────────────────────────────────── */

  const verdict = $('#verdict');
  if (verdict) {
    link($('.verdict-head', verdict), { opacity: op, y: rise([70, 50, 0, 0, -50, -70]) }, verdict);
    link($('.band-strip', verdict), { opacity: op, y: climb([100, 70, 0, 0, -40, -60]) }, verdict);
    link($('.attack-card', verdict), {
      opacity: op,
      y: climb([110, 80, 0, 0, -50, -70]),
      rotate: narrow ? [-3, 0] : [-4, -3, 0, 0, 2, 3]
    }, verdict);
  }

  /* ── 04 handover ──────────────────────────────────────────── */

  const handover = $('#handover');
  if (handover) {
    link($('[data-copy]', handover), { opacity: op, y: rise([70, 50, 0, 0, -50, -70]) }, handover);
    link($('[data-brief]', handover), {
      opacity: op,
      y: climb([110, 80, 0, 0, -50, -70]),
      scale: narrow ? [0.95, 1] : [0.93, 0.95, 1, 1, 1.02, 1.03]
    }, handover);
    $$('.brief-lines li', handover).forEach((li, i) => {
      link(li, { opacity: op, y: climb([70 + i * 16, 50, 0, 0, -40, -50]) }, handover);
    });
  }

  /* ── 05 close ─────────────────────────────────────────────── */

  const close = $('#close');
  if (close) {
    link($('[data-copy]', close), { opacity: [0, 1], y: [60, 0] }, close, ['start end', 'center center']);
    link($('[data-close-screen]', close), { y: [90, -30], opacity: [0, 1] }, close, ['start end', 'end end']);
    $$('.feature', close).forEach((f, i) => {
      link(f, { opacity: [0, 1], y: [40 + i * 12, 0] }, close, ['start end', 'center center']);
    });
  }
})();
