/* קרקס בראבו, site6: page-local code. The engine (scrollcraft.js) is untouched;
   everything bespoke here reads act progress from the engine's api. */
(() => {
 'use strict';
 const D = document, H = D.documentElement;
 const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const WA = '972546303388';
 const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const num = s => `<span class="num">${s}</span>`;
 const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
 const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };

 /* ---------- productions (same data as v5.2), newest first ---------- */
 const S = {hanukkah:'Hanukkah', pesach:'Passover', sukkot:'Sukkot', summer:'Summer'};
 const P = [
  ['2026_hanukkah_circus-of-dreams','2026','hanukkah','','Circus of Dreams','This year\'s show.','#2A1546'],
  ['2025_hanukkah_lost-forest-adventures','2025','hanukkah','','Lost Forest Adventures','Lily discovers a forest where all four seasons happen at once, and meets a mysterious forest guardian and a friendly dinosaur.','#16260F'],
  ['2024_hanukkah_around-the-world-suitcase','2024','hanukkah','','Around the World (new design)','The same journey as in 2023, with a new design.','#12203A'],
  ['2024_pesach_crazy-night-museum','2024','pesach','','Crazy Night at the Museum','Staged from 2021 to 2024.','#33200F'],
  ['2023_hanukkah_around-the-world','2023','hanukkah','','Around the World','A journey between countries, staged until 2025.','#10263A'],
  ['2023_pesach_jungle-games','2023','pesach','','Jungle Games','Staged at Passover and Sukkot 2023.','#2E2410'],
  ['2022_hanukkah_mysterious-forest','2022','hanukkah','','Mystery of the Hidden Forest','','#24300F'],
  ['2021_hanukkah_circus-time','2021','hanukkah','','Circus Time and Crazy Night at the Museum','Two shows ran at Hanukkah 2021: "Circus Time" and "Crazy Night at the Museum".','#341214'],
  ['2021_sukkot_bravo-is-back','2021','sukkot','','Circus Bravo Is Back','','#341610'],
  ['2019_hanukkah_heroes-circus','2019','hanukkah','','Circus of Heroes','','#341214'],
  ['2018_sukkot_circus-on-the-edge','2018','sukkot','Passover and Sukkot','Circus on the Edge','Directed by Bernard Hazan.','#102E34'],
  ['2017_hanukkah_whole-world-circus-banner','2017','hanukkah','','The Whole World Is a Circus','','#26300F'],
  ['2017_hanukkah_circus-squared','2017','hanukkah','','Circus Squared','','#341610'],
  ['2016_summer_dinosaur-circus','2016','summer','','Dinosaur Circus','A journey around the world, with dinosaurs.','#10263A'],
  ['2016_pesach_mongolian-ethiopian','2016','pesach','','The Mongolians and the Black Pearls','On the poster: The Mongolian Khans & The Black Pearls.','#341610'],
  ['2015_sukkot_euphoria','2015','sukkot','','Euphoria','Staged at Sukkot and Hanukkah 2015.','#341214'],
  ['2015_pesach_bravo-circus-banner','2015','pesach','','Circus Bravo – International Program','A tour from Givat Brenner to Be\'er Sheva.','#34101E'],
  ['2014_hanukkah_bravo-circus','2014','hanukkah','','Circus Bravo','The first season, and already with a story: the journey of Emily, the wonder girl.','#341214']
 ];
 const seas = p => p[3] || S[p[2]] || '';
 const when = p => `${seas(p)} ${p[1]}`.trim();
 const nums = t => esc(t).replace(/\d[\d,–]*\d|\d/g, m => num(m)).replace(/(^|>)([^<]+)/g, (m, g, t) => g + t.replace(/[A-Za-z][A-Za-z &;]*[A-Za-z]/g, x => `<bdi dir="ltr">${x}</bdi>`));
 const card = (p, i, opts = {}) => `<button type="button" class="pcard${opts.feat ? ' feat' : ''}" style="--prod:${p[6]}" data-i="${i}">
  <span class="pcard__art"><img src="assets/p/thumb/${p[0]}.webp" alt="" width="600" height="849" loading="lazy" decoding="async"></span>
  <span class="pcard__meta"><span class="house">By Bravo</span><span class="pcard__nm"><bdi>${esc(p[4])}</bdi></span><span class="pcard__se">${seas(p)} ${num(p[1])}</span>${opts.line && p[5] ? `<span class="pline">${nums(p[5])}</span>` : ''}${opts.feat ? `<span class="extra">Where a dream goes beyond imagination<small>Current production · hosted by Ahinoam Porat</small></span>` : ''}</span><span class="vh"> (enlarge poster)</span>
 </button>`;
 const PICK = [0,1,3,5,6,7,12,13];
 const railEnd = D.querySelector('.rail__end');
 railEnd.insertAdjacentHTML('beforebegin', PICK.map(i => card(P[i], i)).join(''));
 D.getElementById('wgrid').innerHTML = P.map((p, i) => card(p, i, {feat: i === 0, line: true})).join('');

 /* ---------- lightbox (posters) ---------- */
 const lb = D.getElementById('lb'), lbImg = D.getElementById('lb-img'), lbCap = D.getElementById('lb-cap'), lbCount = D.getElementById('lb-count');
 let cur = 0, opener = null;
 const show = i => {
  cur = (i + P.length) % P.length; const p = P[cur];
  lbImg.style.opacity = 0;
  const im = new Image(); im.src = `assets/p/${p[0]}.webp`;
  const put = () => { lbImg.src = im.src; lbImg.alt = `Poster: ${p[4]}, ${when(p)}`; lbImg.style.opacity = 1; };
  im.complete ? put() : (im.onload = put, im.onerror = put);
  lbCap.innerHTML = `<bdi>${esc(p[4])}</bdi> · ${seas(p)} ${num(p[1])}<small>${p[5] ? nums(p[5]) : 'By Bravo'}</small>`;
  lbCount.innerHTML = `${num(cur + 1)} of ${num(P.length)}`;
 };
 D.addEventListener('click', e => {
  const b = e.target.closest('.pcard'); if (!b) return;
  opener = b; show(+b.dataset.i);
  lb.showModal ? lb.showModal() : lb.setAttribute('open', '');
 });
 D.getElementById('lb-x').onclick = () => lb.close();
 D.getElementById('lb-prev').onclick = () => show(cur - 1);
 D.getElementById('lb-next').onclick = () => show(cur + 1);
 lb.addEventListener('close', () => { opener && opener.focus({preventScroll: true}); });
 lb.addEventListener('click', e => { if (e.target === lb || e.target.id === 'lb-stage') lb.close(); });
 lb.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); }
 });
 let tx = null;
 lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, {passive: true});
 lb.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) show(dx > 0 ? cur + 1 : cur - 1); tx = null; });

 /* ---------- form → WhatsApp (same message as v5.2) ---------- */
 const f = D.getElementById('book');
 f.addEventListener('submit', e => {
  e.preventDefault();
  const v = n => ((f.elements[n] && f.elements[n].value) || '').trim();
  const need = ['name','org','phone'].filter(n => n === 'phone' ? v('phone').replace(/\D/g, '').length < 9 : !v(n));
  ['name','org','phone'].forEach(n => { const inp = f.elements[n], bad = need.includes(n); inp.setAttribute('aria-invalid', bad ? 'true' : 'false'); D.getElementById(inp.id + '-e').hidden = !bad; });
  const sum = D.getElementById('f-sum');
  if (sum) sum.textContent = need.length ? (need.length === 1 ? 'One required field is missing or invalid.' : `${need.length} required fields are missing or invalid.`) : '';
  if (need.length) { f.elements[need[0]].focus(); return; }
  const season = (f.querySelector('input[name=season]:checked') || {}).value || '';
  const lines = [
   'I came from the culture coordinators conference (English site).',
   'Hi Israel, I would like to schedule a Circus Bravo show.',
   'Name: ' + v('name'), 'Municipality / town / community center: ' + v('org'), 'Phone: ' + v('phone'),
   v('hall') ? 'Hall: ' + v('hall') : '', v('date') ? 'Approximate date: ' + v('date') : '',
   v('email') ? 'Email: ' + v('email') : '', 'Season: ' + season
  ].filter(Boolean).join('\n');
  const url = `https://wa.me/${WA}?text=` + encodeURIComponent(lines);
  f.dataset.waUrl = url;
  // no 'noopener' feature: with it window.open always returns null, and the fallback
  // below then navigated this tab away as well. The opener is cut by hand instead.
  const w = window.open(url, '_blank');
  if (w) { try { w.opener = null; } catch (_) {} } else if (!window.__noNav) location.href = url;
  f.querySelector('.fdone').hidden = false;
 });

 /* ---------- phone composition, decided before the engine mounts ----------
    The engine reads each act's device and span once, at mount. On a phone:
    shorter pins (the gate stays the longest), the rail becomes a native swipe
    and the quotes become plain stacked cards, so nothing hijacks the thumb. */
 const PHONE_MQ = matchMedia('(max-width: 899px)');
 const PHONE = PHONE_MQ.matches;
 if (PHONE) {
  D.getElementById('top').setAttribute('data-sc-span', '1.5');
  D.getElementById('gate').setAttribute('data-sc-span', '2.4');
  // the second hero line holds through the slide-out instead of leaving an empty screen
  D.querySelector('#top .hero__two').setAttribute('data-sc-cue', '0.5 1 0.12 0');
  const wob = D.getElementById('wob'), rail = D.getElementById('rail'), mir = wob.querySelector('.wob__mirror');
  wob.setAttribute('data-sc-act', 'flow'); wob.removeAttribute('data-sc-span');
  rail.removeAttribute('data-sc-pan');
  rail.setAttribute('role', 'group'); rail.setAttribute('aria-label', 'Selected productions, swipe sideways');
  const lead = rail.querySelector('.rail__lead'), end = rail.querySelector('.rail__end');
  lead.className = 'wob__lead'; lead.insertAdjacentHTML('beforeend', '<p class="wob__hint" aria-hidden="true">Swipe for more productions →</p>');
  end.className = 'wob__end';
  mir.before(lead); mir.after(end);
  const press = D.getElementById('press');
  press.setAttribute('data-sc-act', 'flow'); press.removeAttribute('data-sc-span');
  press.querySelectorAll('[data-sc-cue],[data-sc-kinetic],[data-open]').forEach(el => { el.removeAttribute('data-sc-cue'); el.removeAttribute('data-sc-kinetic'); el.removeAttribute('data-open'); });
 }
 // crossing the phone/desktop line (tablet rotation) rebuilds the page in the other composition
 PHONE_MQ.addEventListener && PHONE_MQ.addEventListener('change', () => location.reload());

 /* ---------- engine ---------- */
 const sc = window.ScrollCraft.mount(D.body);
 const actOf = el => sc.acts.find(a => a.el === el);
 const heroAct = actOf(D.getElementById('top'));
 const gateAct = actOf(D.getElementById('gate'));

 /* ---------- programme menu ---------- */
 const prog = D.getElementById('prog');
 const menuBtn = D.getElementById('menu-open');
 menuBtn.addEventListener('click', () => { prog.showModal(); menuBtn.setAttribute('aria-expanded', 'true'); });
 D.getElementById('menu-close').addEventListener('click', () => prog.close());
 prog.addEventListener('close', () => menuBtn.setAttribute('aria-expanded', 'false'));
 prog.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a) return;
  const h = a.getAttribute('href'); if (!h || h[0] !== '#') { prog.close(); return; }
  e.preventDefault(); prog.close();
  requestAnimationFrame(() => { if (location.hash === h) route(); else location.hash = h; });
 });

 /* ---------- bar ---------- */
 const bar = D.getElementById('bar');
 let page = null;
 const barTick = () => bar.classList.toggle('solid', !(page && page.id === 'home' && scrollY < 40));
 addEventListener('scroll', barTick, {passive: true});

 /* ---------- routing: #world is its own page, everything else is home ---------- */
 const pages = [...D.querySelectorAll('[data-page]')];
 const route = () => {
  if (lb.open) lb.close();
  let id = decodeURIComponent(location.hash.slice(1)) || 'home';
  if (id === 'posters') id = 'world';
  let el = D.getElementById(id);
  if (!el || !el.closest('[data-page]')) el = D.getElementById('home');
  const pg = el.closest('[data-page]'), changed = pg !== page;
  pages.forEach(p => p.hidden = p !== pg);
  page = pg; D.title = pg.dataset.title;
  if (changed) sc.layout();
  if (el === pg) { scrollTo(0, 0); if (changed && pg.id === 'world') { const h = pg.querySelector('h1'); h && h.focus({preventScroll: true}); } }
  else requestAnimationFrame(() => {
   el.scrollIntoView({block: 'start'}); sc.read();
   // keyboard and screen-reader users land where the link pointed, not back on the menu button
   if (!el.matches('a[href],button,input,summary,[tabindex]')) { el.setAttribute('tabindex', '-1'); el.setAttribute('data-route-focus', ''); }
   el.focus({preventScroll: true});
  });
  barTick();
 };
 D.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); route(); } });
 addEventListener('hashchange', route);
 route();

 /* ---------- keyboard on pinned acts: park the act where the focused cue is open ---------- */
 D.addEventListener('focusin', e => {
  const cue = e.target.closest && e.target.closest('[data-open]'); if (!cue) return;
  const a = sc.acts.find(x => x.el.contains(cue)); if (!a || !a.pinned) return;
  const travel = Math.max(a.height - innerHeight, 1);
  // after the engine's own focusin centring and the browser's own scroll-into-view (which can
  // carry a phone past the end of the pin): park the act where this cue is open
  setTimeout(() => {
   const inPin = scrollY >= a.top - 1 && scrollY <= a.top + travel + 1;
   if (inPin && parseFloat(getComputedStyle(cue).opacity) > 0.85) return;
   scrollTo({top: a.top + travel * parseFloat(cue.dataset.open), behavior: 'instant'});
  }, 0);
 });

 /* ============ HERO: four planes at four rates ============ */
 const portal = D.getElementById('portal'), photo = D.getElementById('hero-photo'), dc = D.getElementById('dc'), dcImg = dc.querySelector('img');
 const DCN = 31, dcFrames = [];
 const loadDc = () => { if (dcFrames.length) return; for (let i = 0; i < DCN; i++) { const im = new Image(); im.decoding = 'async'; im.src = `assets/dc/dc${String(i).padStart(2, '0')}.webp`; dcFrames.push(im); } };
 // phones never fetch the dreamcatcher: not the poster frame, not the 31-frame spin
 if (!PHONE) {
  if (RM) dcImg.src = `assets/dc/dc${DCN - 1}.webp`;
  else { dcImg.src = dcImg.dataset.src; if (document.readyState === 'complete') loadDc(); else addEventListener('load', loadDc); }
 }
 let heroLast = -1;
 const heroTick = () => {
  if (RM || !heroAct) return;
  if (PHONE) {
   // two planes on a phone: the arch lifts a little, the photo inside pushes in
   const p = heroAct.p; if (Math.abs(p - heroLast) < 0.0005) return; heroLast = p;
   const e = smooth(p);
   portal.style.transform = `translate3d(0,${(-4 * e).toFixed(2)}svh,0) scale(${(1 + 0.06 * e).toFixed(4)})`;
   photo.style.transform = `scale(${(1.02 + 0.1 * e).toFixed(4)})`;
   return;
  }
  const p = heroAct.p; if (Math.abs(p - heroLast) < 0.0005) return; heroLast = p;
  const e = smooth(p);
  // near plane (brass arch + window) lifts and grows, the photo inside pushes in more slowly
  portal.style.transform = `translate3d(0,${(-7 * e).toFixed(2)}svh,0) scale(${(1 + 0.1 * e).toFixed(4)})`;
  photo.style.transform = `scale(${(1.02 + 0.16 * e).toFixed(4)})`;
  // the dreamcatcher is closest: it falls toward the viewer and spins to face-on
  dc.style.transform = `translate3d(${(-6 * e).toFixed(2)}vw,${(22 * e).toFixed(2)}svh,0) scale(${(0.9 + 0.55 * e).toFixed(4)}) rotate(${(-8 + 8 * e).toFixed(2)}deg)`;
  const fi = Math.min(DCN - 1, Math.round(clamp01(p / 0.85) * (DCN - 1)));
  const fr = dcFrames[fi]; if (fr && fr.complete && fr.naturalWidth && dcImg.src !== fr.src) dcImg.src = fr.src;
 };

 /* ============ GATE: the signature move ============ */
 const gStage = D.getElementById('gate-stage'), gBox = D.getElementById('gate-box'), leafL = D.getElementById('leaf-l'), leafR = D.getElementById('leaf-r');
 const gShow = D.getElementById('gate-show'), vid = D.getElementById('gate-video'), gScrim = D.getElementById('gate-scrim'), gCtl = D.getElementById('gate-ctl');
 const SEAM = 0.575, AR = 1400 / 2489;
 const gateLayout = () => {
  const vw = innerWidth, vh = gStage.clientHeight || innerHeight;
  let gw, gh;
  if (vw / vh < 0.8) { gw = Math.max(vw * 1.04, vh * AR); gh = gw / AR; }    // phone: cover
  else { gw = Math.max(vh * AR, Math.min(vw * 0.46, vh * 0.86)); gh = gw / AR; } // wide: a tall portrait stage, cropped top and bottom
  gStage.style.setProperty('--gw', gw.toFixed(1) + 'px');
  gStage.style.setProperty('--gh', gh.toFixed(1) + 'px');
  gStage.style.setProperty('--gx', (vw / 2 - SEAM * gw).toFixed(1) + 'px');
  gBox.style.top = ((vh - gh) / 2).toFixed(1) + 'px';
 };
 gateLayout(); addEventListener('resize', gateLayout);
 let userPaused = false, gLast = -1;
 const setPlaying = on => {
  if (RM) return;
  if (on && !userPaused) {
   if (!vid.src) { vid.src = vid.dataset.src; }
   if (vid.paused) { const r = vid.play(); r && r.then(() => gShow.classList.add('playing')).catch(() => {}); }
  } else if (!vid.paused) vid.pause();
 };
 vid.addEventListener('playing', () => gShow.classList.add('playing'));
 gCtl.addEventListener('click', () => {
  if (vid.paused) { userPaused = false; setPlaying(true); gCtl.textContent = '❚❚'; gCtl.setAttribute('aria-label', 'Pause video'); }
  else { userPaused = true; vid.pause(); gCtl.textContent = '▶'; gCtl.setAttribute('aria-label', 'Play video'); }
 });
 const gateTick = () => {
  if (!gateAct) return;
  const p = gateAct.p, live = gateAct.live;
  if (Math.abs(p - gLast) < 0.0005 && live === gateTick.live) return; gLast = p; gateTick.live = live;
  // 0 to 0.16: authored silence, the closed gate drifts closer. 0.16 to 0.62: it opens.
  const open = smooth((p - 0.16) / 0.46);
  if (RM) {
   leafL.style.opacity = leafR.style.opacity = (1 - open).toFixed(3);
  } else {
   const ang = 104 * open;
   leafL.style.transform = `rotateY(${(ang).toFixed(2)}deg)`;
   leafR.style.transform = `rotateY(${(-ang).toFixed(2)}deg)`;
   gBox.style.transform = `scale(${(1 + 0.05 * smooth(p / 0.16) + 0.03 * open).toFixed(4)})`;
  }
  const shade = (0.62 * open).toFixed(3), edge = Math.min(1, open * 3).toFixed(3);
  [leafL, leafR].forEach(l => { l.style.setProperty('--shade', shade); l.style.setProperty('--edge', edge); });
  gScrim.style.opacity = smooth((p - 0.5) / 0.15).toFixed(3);
  const showOn = live && open > 0.02;
  setPlaying(showOn);
  gCtl.classList.toggle('on', open > 0.6 && live && !RM);
  gStage.setAttribute('data-sc-verify-state', `${Math.round(open * 100)}`);
  if (open >= 1 && p > 0.66) gStage.setAttribute('data-sc-verify-hold', 'true'); else gStage.removeAttribute('data-sc-verify-hold');
 };
 // the hero publishes its painted state for the harness too
 const heroStage = D.querySelector('#top [data-sc-stage]');

 const loop = () => {
  heroTick(); gateTick();
  if (heroAct) heroStage.setAttribute('data-sc-verify-state', String(Math.round(heroAct.p * 60)));
  requestAnimationFrame(loop);
 };
 requestAnimationFrame(loop);
 D.addEventListener('visibilitychange', () => { if (D.hidden && !vid.paused) vid.pause(); });
 /* ---------- links that open a new tab say so to screen readers ---------- */
 D.querySelectorAll('a[target=_blank]').forEach(a => {
  a.relList.add('noopener'); a.relList.add('noreferrer');
  if (/new tab/.test(a.textContent + (a.getAttribute('aria-label') || ''))) return;
  if (a.hasAttribute('aria-label')) a.setAttribute('aria-label', a.getAttribute('aria-label') + ' (opens in a new tab)');
  else a.insertAdjacentHTML('beforeend', '<span class="vh"> (opens in a new tab)</span>');
 });

 /* ---------- keyboard on the pan rail (desktop): scroll until the focused card is on screen ---------- */
 const wobAct = actOf(D.getElementById('wob'));
 if (wobAct && wobAct.pinned) D.getElementById('rail').addEventListener('focusin', e => {
  const el = e.target;
  setTimeout(() => {
   const fits = () => { const r = el.getBoundingClientRect(); return r.left >= 8 && r.right <= innerWidth - 8 && r.top >= 0 && r.bottom <= innerHeight; };
   if (fits()) return;
   const travel = Math.max(wobAct.height - innerHeight, 1), y0 = scrollY;
   for (let i = 0; i <= 50; i++) {
    scrollTo({top: wobAct.top + travel * i / 50, behavior: 'instant'}); sc.read();
    if (fits()) return;
   }
   scrollTo({top: y0, behavior: 'instant'}); sc.read();
  }, 0);
 });
})();
