import { createScene, S } from './scene.js';
import { PRODUCTS, COLORWAYS, DEFAULT, HOT } from './products.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');
const { gsap } = window; gsap.registerPlugin(ScrollTrigger);

// Loader + scene
const loader = $('#loader'), done = () => loader.classList.add('off');
const sc = createScene($('#gl'), $('#pad'), p => $('#pct').textContent = Math.round(Math.min(p, 1) * 100) + '%', () => console.warn('shoe.glb missing: showing placeholder'));
if (!sc) document.body.classList.add('nogl');
const wait = setInterval(() => { if (!sc || sc.ready) { clearInterval(wait); applyAll(); done(); } }, 120);
setTimeout(done, 12000);

// Hero headline: staggered word reveal (full text kept in aria-label)
const h1 = $('#h1'); h1.innerHTML = h1.textContent.split(' ').map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
if (!reduce) gsap.from('#h1 .w span', { yPercent: 110, stagger: .12, duration: 1, ease: 'power4.out', delay: .6 });

// Customizer
const ROLES = ['upper', 'sole', 'laces', 'accent'], SW = ['#ff5a1f', '#d8ff3e', '#3b6cff', '#e8e2d6', '#2b2d33', '#111111', '#f2efe9', '#c4302b'];
let cfg = { ...COLORWAYS[DEFAULT] };
function applyAll() { ROLES.forEach(r => sc?.setColor(r, cfg[r])); document.documentElement.style.setProperty('--accent', cfg.accent); sync(); }
function sync() {
  $$('#ways button').forEach(b => b.setAttribute('aria-pressed', ROLES.every(r => COLORWAYS[b.dataset.k][r] === cfg[r])));
  $$('.sw').forEach(b => b.setAttribute('aria-pressed', cfg[b.dataset.r] === b.dataset.c));
  $$('.pick input').forEach(i => i.value = cfg[i.dataset.r]);
}
$('#ways').innerHTML = Object.entries(COLORWAYS).map(([k, c]) => `<button data-k="${k}">${c.n}</button>`).join('');
$('#pickers').innerHTML = ROLES.map(r => `<div class="pick"><label>${r}</label>${SW.map(c => `<button class="sw" data-r="${r}" data-c="${c}" style="background:${c}" aria-label="${r} ${c}"></button>`).join('')}<input type="color" data-r="${r}" aria-label="Custom ${r} color"></div>`).join('');
$('#ways').onclick = e => { const k = e.target.dataset.k; if (k) { cfg = { ...COLORWAYS[k] }; applyAll(); } };
$('#pickers').onclick = e => { const { r, c } = e.target.dataset; if (r && c) { cfg[r] = c; applyAll(); } };
$('#pickers').oninput = e => { const r = e.target.dataset.r; if (r) { cfg[r] = e.target.value; applyAll(); } };
$('#reset').onclick = () => { cfg = { ...COLORWAYS[DEFAULT] }; applyAll(); };
$('#cam').onclick = () => sc?.resetCam();

// Hotspots (projected from 3D anchors every frame while the viewer is active)
if (sc) {
  const pad = $('#pad'), hs = HOT.map((h, i) => { const b = document.createElement('button'); b.className = 'hs'; b.textContent = i + 1; b.setAttribute('aria-label', h.label); b.setAttribute('aria-pressed', 'false'); pad.append(b);
    b.onclick = () => { hs.forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); $('#info').innerHTML = `<b>${h.label}</b>${h.txt}`; sc.fly(h.c, h.t); }; return b; });
  sc.onFrame(() => { const r = pad.getBoundingClientRect(); HOT.forEach((h, i) => { const p = sc.project(h.a); hs[i].style.cssText = `left:${p.x - r.left}px;top:${p.y - r.top}px;display:${p.ok ? '' : 'none'}`; }); });
}

// Scroll story
if (sc && !reduce) {
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to(S, { rot: 1.6, cx: 0, tx: 0, cz: 3.1, ease: 'none' }, 0).to('.hero .ctas,.hero .sub', { opacity: 0 }, 0);
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.story', start: 'top top', end: 'bottom bottom', scrub: .6 } });
  tl.to(S, { rot: 3.2, cx: 0, cy: .2, cz: 3.4, tx: 0, ty: 0, duration: 1 }, 0)
    .to(S, { cx: .9, cy: .6, cz: 1.7, tx: .3, ty: .2, rot: 4.4, duration: .5 }, 1)
    .to(S, { cx: -.5, cy: -.3, cz: 1.6, tx: -.2, ty: -.4, rot: 5, duration: .5 }, 1.5)
    .to(S, { cx: 0, cy: .6, cz: 4.8, tx: 0, ty: 0, ex: 1, rot: 5.8, duration: 1, ease: 'power2.inOut' }, 2)
    .to(S, { cz: 3.6, ex: 0, rot: 6.6, duration: 1, ease: 'power2.inOut' }, 3)
    .to(S, { cz: 2.7, cy: .25, rot: 8.9, duration: 1 }, 4);
  $$('.cap').forEach((c, i) => { tl.fromTo(c, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .25 }, i); if (i < 4) tl.to(c, { opacity: 0, y: -30, duration: .25 }, i + .75); });
  ScrollTrigger.create({ trigger: '.viewer', start: 'top 55%', end: 'bottom 45%', onToggle: s => sc.viewer(s.isActive) });
} else if (sc) { Object.assign(S, { cz: 3.2, rot: 5 }); ScrollTrigger.create({ trigger: '.viewer', start: 'top 55%', end: 'bottom 45%', onToggle: s => sc.viewer(s.isActive) }); }

// Collection
const money = n => '$' + n;
const shoeSvg = c => `<svg viewBox="0 0 120 50" aria-hidden="true"><path d="M4 38C8 20 24 22 36 16L52 26C70 22 96 28 112 36V44H4Z" fill="${c.upper}"/><rect x="4" y="38" width="108" height="8" rx="3" fill="${c.sole}"/><path d="M36 16L52 26" stroke="${c.laces}" stroke-width="3"/></svg>`;
$('#track').innerHTML = PRODUCTS.map(p => `<article class="card" data-reveal data-id="${p.id}"><div class="prev">${shoeSvg(COLORWAYS[p.colors[0]])}</div><h3>${p.name}</h3><p class="muted">${p.desc}</p><div class="row"><b>${money(p.price)}</b><span>${p.colors.map(k => `<button class="sw" data-k="${k}" style="background:${COLORWAYS[k].upper}" aria-label="${COLORWAYS[k].n}"></button>`).join('')}</span></div><button class="btn" data-open>VIEW PRODUCT</button></article>`).join('');
$('#track').onclick = e => {
  const card = e.target.closest('.card'), p = PRODUCTS.find(x => x.id === card?.dataset.id); if (!p) return;
  if (e.target.dataset.k) { $('.prev', card).innerHTML = shoeSvg(COLORWAYS[e.target.dataset.k]); card.dataset.k = e.target.dataset.k; }
  if (e.target.matches('[data-open]')) openProduct(p, card.dataset.k || p.colors[0]);
};
const dlg = $('#dlg');
function openProduct(p, k) {
  $('#dbody').innerHTML = `<h3 class="big" style="font-size:2.4rem">${p.name}</h3><p class="muted">${p.desc} Demo product.</p><p><b>${money(p.price)}</b> · ${COLORWAYS[k].n}</p><p><label>Size <select id="size">${[40, 41, 42, 43, 44, 45].map(s => `<option>${s}</option>`).join('')}</select></label></p><p style="display:flex;gap:.6rem;flex-wrap:wrap"><button class="btn" id="add">ADD TO CART</button><button class="btn ghost" id="try">TRY IN 3D</button></p>`;
  $('#add').onclick = () => { $('#count').textContent = +$('#count').textContent + 1; toast(`${p.name} added to cart`); dlg.close(); };
  $('#try').onclick = () => { cfg = { ...COLORWAYS[k] }; applyAll(); dlg.close(); $('#customize').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
  dlg.showModal();
}
$('#cart').onclick = () => toast(`${$('#count').textContent} item(s) in your demo cart`);
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); setTimeout(() => el.classList.remove('on'), 2200); }

// Horizontal reel (vertical scroll drives x on desktop; native overflow scroll on mobile)
gsap.matchMedia().add('(min-width:801px) and (prefers-reduced-motion:no-preference)', () => {
  const track = $('#track'), dist = () => Math.max(0, track.scrollWidth - innerWidth + 2 * parseFloat(getComputedStyle($('.reel')).paddingLeft));
  gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.reel__stage', start: 'center center', end: () => '+=' + dist(), pin: '.reel', scrub: true, invalidateOnRefresh: true } });
});

// Technology SVG draw + reveals
const dp = $('#dp'), len = dp.getTotalLength();
if (!reduce) { dp.style.strokeDasharray = len; dp.style.strokeDashoffset = len; gsap.to(dp, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.diagram', start: 'top 80%', end: 'bottom 50%', scrub: true } }); }
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: .15 });
$$('[data-reveal]').forEach(n => io.observe(n));

// Micro-interactions: progress bar, menu, magnetic buttons, cursor
const bar = $('#progress'); addEventListener('scroll', () => bar.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight)})`, { passive: true });
$('.menu').onclick = e => { const o = $('#links').classList.toggle('open'); e.target.setAttribute('aria-expanded', o); };
$('#links').onclick = () => $('#links').classList.remove('open');
if (matchMedia('(pointer:fine)').matches && !reduce) {
  $$('[data-magnetic]').forEach(b => { b.onpointermove = e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .3 }); }; b.onpointerleave = () => gsap.to(b, { x: 0, y: 0, duration: .5, ease: 'elastic.out(1,.4)' }); });
  const cx = gsap.quickTo('#cursor', 'x', { duration: .2 }), cy = gsap.quickTo('#cursor', 'y', { duration: .2 });
  addEventListener('pointermove', e => { cx(e.clientX - 7); cy(e.clientY - 7); }, { passive: true });
}
