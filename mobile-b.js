/* mobile-b.js · phones, the lower half of the page
   - FAQ: one answer open at a time, and the opened question stays in view.
   - Form: the booking dock steps aside while the keyboard is up.
   Nothing here runs above 899px, and nothing touches the WhatsApp message. */
(() => {
 'use strict';
 const D = document;
 const MQ = matchMedia('(max-width: 899px)');
 if (!MQ.matches) return;

 /* ---------- FAQ accordion ---------- */
 const faq = D.querySelector('#faq .faq');
 if (faq) {
  const items = [...faq.querySelectorAll('details')];
  items.forEach(d => d.addEventListener('toggle', () => {
   if (!d.open) return;
   items.forEach(o => { if (o !== d && o.open) o.open = false; });
   // the answer above may have just collapsed: keep the tapped question under the thumb
   requestAnimationFrame(() => {
    const s = d.querySelector('summary').getBoundingClientRect();
    const barH = (D.getElementById('bar') || { offsetHeight: 58 }).offsetHeight;
    if (s.top < barH + 8 || s.top > innerHeight * 0.75) {
     scrollBy({ top: s.top - barH - 16, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
   });
  }));
 }

 /* "what I present" is said once on a phone: the dark card in #offer keeps it,
    the identical first FAQ item steps aside (desktop keeps both) */
 const present = D.getElementById('present');
 if (faq && present) {
  const first = faq.querySelector('details');
  if (first && first.querySelector('summary').textContent.trim() === present.querySelector('h3').textContent.trim()) first.classList.add('mb-dup');
 }

 /* ---------- the booking dock ---------- */
 let dock = D.getElementById('dock');
 if (!dock) {
  dock = D.createElement('a');
  dock.className = 'dock'; dock.id = 'dock'; dock.href = '#contact'; dock.textContent = 'לשריון תאריך';
  (D.getElementById('home') || D.body).appendChild(dock); // inside the main landmark
 }
 const home = D.getElementById('home'), hero = D.getElementById('top'), gate = D.getElementById('gate'), contact = D.getElementById('contact');
 const prog = D.getElementById('prog'), lb = D.getElementById('lb');
 // page buttons that already say "book": the dock steps aside when one reaches the thumb zone
 const peers = [...D.querySelectorAll('#home .btn')].filter(b => !b.closest('.hero,.gate,.close'));
 let dockOn = null, queued = false;
 const dockTick = () => {
  queued = false;
  let on = false;
  if (home && !home.hidden && !(prog && prog.open) && !(lb && lb.open) && !D.body.classList.contains('mb-typing')) {
   const vh = innerHeight;
   const heroB = hero ? hero.getBoundingClientRect().bottom : 0;
   const g = gate ? gate.getBoundingClientRect() : { top: 1e9, bottom: -1e9 };
   const c = contact ? contact.getBoundingClientRect().top : 1e9;
   on = heroB < vh * 0.5 && !(g.top < vh * 0.6 && g.bottom > vh * 0.4) && c > vh * 1.05;
   if (on) for (const b of peers) { const r = b.getBoundingClientRect(); if (r.height && r.bottom > vh - 150 && r.top < vh) { on = false; break; } }
  }
  if (on !== dockOn) { dockOn = on; dock.classList.toggle('on', on); dock.toggleAttribute('inert', !on); }
 };
 const queue = () => { if (!queued) { queued = true; requestAnimationFrame(dockTick); } };
 addEventListener('scroll', queue, { passive: true });
 addEventListener('resize', queue);
 addEventListener('hashchange', () => setTimeout(queue, 60));
 if (prog) { prog.addEventListener('close', queue); D.getElementById('menu-open')?.addEventListener('click', () => setTimeout(queue, 0)); }
 if (lb) lb.addEventListener('close', queue);
 new MutationObserver(queue).observe(home || D.body, { attributes: true, attributeFilter: ['hidden'] });
 dockTick();

 /* ---------- the dock hides while a field has focus (keyboard up) ---------- */
 const book = D.getElementById('book');
 if (book) {
  book.addEventListener('focusin', e => { if (e.target.matches('input')) { D.body.classList.add('mb-typing'); queue(); } });
  book.addEventListener('focusout', () => setTimeout(() => {
   if (!book.contains(D.activeElement)) { D.body.classList.remove('mb-typing'); queue(); }
  }, 50));
 }
})();
