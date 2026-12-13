(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const WA = '27794378137', wa = t => `https://wa.me/${WA}?text=` + encodeURIComponent(t);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- vinyl cutter scroll bar + vinyl chips on tap ---------- */
const rail = $('#rail'), blade = $('#blade'), vinyl = $('#vinyl');
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? clamp(scrollY / max, 0, 1) : 0;
  const bh = blade.getBoundingClientRect().height || 46, y = p * (rail.clientHeight - bh);
  blade.style.transform = `translateY(${y}px)`; vinyl.style.height = (y + bh - 2) + 'px';
}
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
let down = null;
addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { passive: true });
addEventListener('pointerup', e => {
  if (RM || !down || e.target.closest('input,textarea,select,dialog,.work')) return;
  if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10 || performance.now() - down.t > 600) return;
  for (let i = 0; i < 6; i++) {
    const c = document.createElement('i'); c.className = 'chip-fx';
    c.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--s:${6 + Math.random() * 8}px;--dx:${(Math.random() - .5) * 110}px;--dy:${(Math.random() - .7) * 90}px;--r:${(Math.random() - .5) * 400}deg`;
    document.body.appendChild(c); c.addEventListener('animationend', () => c.remove());
  }
}, { passive: true });

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
const watch = () => $$('.rv:not(.in)').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(el); });

/* ---------- data ---------- */
const TYPES = [
  { id: 'shop', name: 'Shopfront sign', sub: 'Fascia boards and panels', tags: 'ACM, Perspex, vinyl' },
  { id: 'd3', name: '3D built-up letters', sub: 'Raised letters for buildings and receptions', tags: 'Indoor, outdoor' },
  { id: 'neon', name: 'Neon & LED', sub: 'LED neon, lit letters and logos', tags: 'Lit' },
  { id: 'box', name: 'Lightboxes & pylons', sub: 'Lit boxes, pylon and monument signs', tags: 'Lit, outdoor' },
  { id: 'veh', name: 'Vehicle branding', sub: 'Cut vinyl to full wraps, single or fleet', tags: 'Cars, vans, trucks' },
  { id: 'banner', name: 'Banners & backdrops', sub: 'Pull-up banners, media walls, PVC banners', tags: 'Events, print' },
  { id: 'bill', name: 'Billboards', sub: 'Large-format boards and skins', tags: 'Outdoor' },
  { id: 'wall', name: 'Wall & window graphics', sub: 'Feature walls, pillar wraps, frosting', tags: 'Indoor' },
  { id: 'digital', name: 'Digital signage', sub: 'Screens for menus and promos', tags: 'Screens' }
];
const SIZES = [{ id: 's', label: 'Small', sub: 'Door or desk' }, { id: 'm', label: 'Medium', sub: 'Up to 3 m' }, { id: 'l', label: 'Large', sub: 'Building or billboard' }];
const LIT = [{ id: 'no', label: 'Not lit', sub: 'Day use' }, { id: 'yes', label: 'Lit', sub: 'LED or neon' }, { id: 'unsure', label: 'Not sure', sub: 'Advise me' }];
const STAGES = [['Quote sent', 'Price and measure-up notes'], ['Design proof', 'Your artwork to approve'], ['Approved', 'Deposit received'], ['In production', 'Cutting, printing, building'], ['Install booked', 'Date confirmed with you'], ['Installed', 'Up and switched on']];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const nice = k => { const d = new Date(k + 'T00:00'); return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`; };
const HOURS = [9, 11, 13, 15];
const DAYS = []; for (let d = new Date(), i = 0; DAYS.length < 8 && i < 20; i++) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1 + i); if (x.getDay() !== 0) DAYS.push(x); }
const typeOf = id => TYPES.find(t => t.id === id);

/* storage: jobs */
const SK = 'jifa-signs-jobs';
let jobs = null;
try { jobs = JSON.parse(localStorage.getItem(SK) || 'null'); } catch (e) {}
if (!jobs) jobs = [
  { id: 'JS-1024', name: 'Lerato', biz: 'Bloom Florist', type: 'neon', size: 'm', lit: 'yes', stage: 1, visit: key(DAYS[0]), time: '11:00', demo: 1 },
  { id: 'JS-1019', name: 'Pieter', biz: 'Northside Gym', type: 'd3', size: 'l', lit: 'no', stage: 3, visit: key(DAYS[1]), time: '09:00', demo: 1 },
  { id: 'JS-1015', name: 'Ayanda', biz: 'Kasi Eats', type: 'veh', size: 'm', lit: 'no', stage: 4, visit: key(DAYS[0]), time: '15:00', demo: 1 }
];
const save = () => { try { localStorage.setItem(SK, JSON.stringify(jobs)); } catch (e) {} };
save();

/* ---------- services index ---------- */
$('#svcIndex').innerHTML = TYPES.map((t, i) => `<article class="row rv"><span class="no">${String(i + 1).padStart(2, '0')}</span><div><h3>${t.name}</h3><p>${t.sub}</p></div><p class="pr tags">${t.tags}</p><button class="go" data-type="${t.id}">Quote <i></i></button></article>`).join('');
watch();

/* ---------- sign builder ---------- */
const stage = $('#stage'), sign = $('#sign');
const B = { style: 'neon', scene: 'shop', col: '#93c90f' };
function radio(group, prop, after) {
  $$('button', group).forEach(b => b.addEventListener('click', () => {
    $$('button', group).forEach(x => x.setAttribute('aria-checked', x === b)); B[prop] = b.dataset.v; after && after(); paint();
  }));
}
function paint() {
  stage.dataset.style = B.style; stage.dataset.scene = B.scene; sign.style.setProperty('--c', B.col);
  $('#signTxt').textContent = $('#sbName').value.trim() || 'YOUR SHOP'; $('#signSub').textContent = $('#sbSub').value.trim();
}
const flick = () => { if (RM || B.style !== 'neon') return; sign.classList.remove('flick'); void sign.offsetWidth; sign.classList.add('flick'); };
radio($('#sbStyle'), 'style', flick); radio($('#sbScene'), 'scene'); radio($('#sbCol'), 'col', flick);
['#sbName', '#sbSub'].forEach(s => $(s).addEventListener('input', paint));
paint();

/* ---------- quote + measure-up ---------- */
const Q = { type: null, size: null, lit: null, date: key(DAYS[0]), time: null, files: [], fromBuilder: null };
const btn = (html, on, checked) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'opt-b'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', !!checked); b.innerHTML = html; b.addEventListener('click', on); return b; };
function renderQ() {
  $('#qType').replaceChildren(...TYPES.map(t => btn(`<b>${t.name}</b><span>${t.sub}</span>`, () => { Q.type = t.id; renderQ(); }, Q.type === t.id)));
  $('#qSize').replaceChildren(...SIZES.map(t => btn(`<b>${t.label}</b><span>${t.sub}</span>`, () => { Q.size = t.id; renderQ(); }, Q.size === t.id)));
  $('#qLit').replaceChildren(...LIT.map(t => btn(`<b>${t.label}</b><span>${t.sub}</span>`, () => { Q.lit = t.id; renderQ(); }, Q.lit === t.id)));
  $('#days').replaceChildren(...DAYS.map(d => { const b = btn(`<small>${DOW[d.getDay()]}</small><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small>`, () => { Q.date = key(d); Q.time = null; renderQ(); }, Q.date === key(d)); b.className = 'day'; return b; }));
  $('#slots').replaceChildren(...HOURS.filter(h => new Date(Q.date + 'T00:00').getDay() !== 6 || h < 13).map(h => {
    const t = String(h).padStart(2, '0') + ':00', taken = jobs.some(j => j.visit === Q.date && j.time === t);
    const b = btn(`${t}<small>${taken ? 'Booked' : 'Free'}</small>`, () => { Q.time = t; renderQ(); }, Q.time === t); b.className = 'slot'; b.disabled = taken; return b;
  }));
  const rows = [];
  if (Q.type) rows.push(['Sign', typeOf(Q.type).name]); if (Q.size) rows.push(['Size', SIZES.find(s => s.id === Q.size).label]); if (Q.lit) rows.push(['Lighting', LIT.find(s => s.id === Q.lit).label]);
  if (Q.fromBuilder) rows.push(['Design', `"${esc(Q.fromBuilder.name)}", ${Q.fromBuilder.style}`]);
  if (Q.files.length) rows.push(['Artwork', Q.files.length + ' image' + (Q.files.length > 1 ? 's' : '')]);
  if (Q.time) rows.push(['Visit', nice(Q.date) + ', ' + Q.time]);
  $('#sum').innerHTML = rows.length ? rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('') : '<div><dt>Sign</dt><dd>&mdash;</dd></div>';
  $('#to2').disabled = !(Q.type && Q.size && Q.lit); $('#to4').disabled = !Q.time;
}
function go(n) {
  $$('#bk .pane').forEach(p => p.classList.toggle('on', +p.dataset.pane === n));
  $$('#bkSteps li').forEach((li, i) => { li.classList.toggle('on', i + 1 === Math.min(n, 4)); li.classList.toggle('ok', i + 1 < n); });
  scrollTo({ top: $('#bk').getBoundingClientRect().top + scrollY - 96, behavior: RM ? 'auto' : 'smooth' });
}
$$('#bk [data-next]').forEach(b => b.addEventListener('click', () => go(+b.dataset.next)));
document.addEventListener('click', e => { const t = e.target.closest('[data-type]'); if (!t) return; Q.type = t.dataset.type; renderQ(); go(1); });
$('#sbQuote').addEventListener('click', () => {
  Q.type = { neon: 'neon', box: 'box', d3: 'd3', vinyl: B.scene === 'van' ? 'veh' : 'shop' }[B.style];
  Q.lit = B.style === 'neon' || B.style === 'box' ? 'yes' : 'no';
  Q.fromBuilder = { name: $('#signTxt').textContent, style: $(`#sbStyle [data-v="${B.style}"]`).textContent, scene: B.scene, col: B.col };
  $('#mini').innerHTML = ''; const m = stage.cloneNode(true); m.removeAttribute('id'); m.querySelector('#sign').removeAttribute('id'); $$('[id]', m).forEach(x => x.removeAttribute('id')); m.style.cssText = 'width:100%;border-radius:0;box-shadow:none'; $('#mini').appendChild(m);
  renderQ(); go(1);
});
$('#qFile').addEventListener('change', e => {
  [...e.target.files].slice(0, 6).forEach(f => { const u = URL.createObjectURL(f); Q.files.push(u); });
  $('#thumbs').innerHTML = Q.files.map(u => `<img src="${u}" alt="Uploaded artwork">`).join(''); renderQ();
});
const form = $('#qForm');
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = form.elements.name.value.trim(), phone = form.elements.phone.value.replace(/[\s()-]/g, '').replace(/^\+27/, '0'), errs = $$('.err', form);
  errs[0].textContent = name.length < 2 ? 'Please add your name.' : ''; errs[1].textContent = /^0\d{9}$/.test(phone) ? '' : 'Enter a 10-digit cell number.';
  if (name.length < 2 || !/^0\d{9}$/.test(phone)) return;
  const id = 'JS-' + (1025 + jobs.filter(j => !j.demo).length);
  jobs.push({ id, name, biz: form.elements.biz.value.trim(), phone, type: Q.type, size: Q.size, lit: Q.lit, design: Q.fromBuilder, note: $('#qNote').value.trim(), addr: $('#qAddr').value.trim(), visit: Q.date, time: Q.time, stage: 0 }); save();
  $('#doneTxt').textContent = `${typeOf(Q.type).name}. We'll visit on ${nice(Q.date)} at ${Q.time} to measure up, then send your quote.`;
  $('#doneRef').textContent = id;
  $('#doneWa').href = wa(`Hi Jifa Signs, ${name} here. I booked a measure-up for a ${typeOf(Q.type).name.toLowerCase()} on ${nice(Q.date)} at ${Q.time}. Job ${id}.`);
  $('#doneTrack').onclick = () => { $('#trRef').value = id; showJob(id); $('#track').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); };
  go(5);
});
renderQ();

/* ---------- job tracker ---------- */
let shown = null;
function showJob(id) {
  const j = jobs.find(x => x.id === id.toUpperCase().trim());
  $('#trErr').textContent = j ? '' : 'No job with that number. Try JS-1024.';
  if (!j) return; shown = j.id;
  $('#trTitle').textContent = `${j.id} · ${typeOf(j.type).name}${j.biz ? ' for ' + j.biz : ''}`;
  $('#trStages').innerHTML = STAGES.map((s, i) => `<li class="${i < j.stage ? 'ok' : i === j.stage ? 'now' : ''}">${s[0]}<small>${i === 0 && j.visit ? 'Measure-up ' + nice(j.visit) + ', ' + j.time : s[1]}</small></li>`).join('');
  $('#trAct').innerHTML = j.stage === 1 ? '<button class="pill acc" id="approve" type="button">Approve the proof <i></i></button>' : j.stage === 5 ? `<a class="pill ink" target="_blank" rel="noopener" href="https://www.google.com/search?q=Jifa+Signs+Northriding">Leave Jifa a Google review <i></i></a>` : '';
  const a = $('#approve'); if (a) a.onclick = () => { j.stage = 2; save(); showJob(j.id); };
}
$('#trFind').addEventListener('submit', e => { e.preventDefault(); showJob($('#trRef').value); });

/* ---------- owner's job board ---------- */
const dlg = $('#staff');
function renderStaff() {
  const by = i => jobs.filter(j => j.stage === i).length, today = jobs.filter(j => j.visit === key(DAYS[0])).length;
  $('#stSum').innerHTML = `<div><b>${jobs.length}</b><span>Open jobs</span></div><div><b>${today}</b><span>Visits ${nice(key(DAYS[0])).split(' ')[0]}</span></div><div><b>${by(1)}</b><span>Proofs waiting</span></div><div><b>${by(3)}</b><span>In production</span></div>`;
  $('#stList').innerHTML = jobs.slice().sort((a, b) => a.stage - b.stage).map(j => `<div class="st-row"><time>${j.id.slice(3)}</time><div><b>${esc(j.biz || j.name)}<span class="st-badge ${j.stage === 5 ? 'Done' : j.stage ? 'Confirmed' : ''}">${STAGES[j.stage][0]}</span></b><small>${typeOf(j.type).name} &middot; visit ${nice(j.visit)} ${j.time}${j.phone ? ' &middot; ' + j.phone : ''}${j.design ? ' &middot; designed "' + esc(j.design.name) + '"' : ''}</small></div><div class="st-act" data-id="${j.id}">${j.stage < 5 ? `<button class="ok" data-a="next">Move to ${STAGES[j.stage + 1][0]}</button>` : ''}<button data-a="wa">WhatsApp update</button></div></div>`).join('');
}
$('#stList').addEventListener('click', e => {
  const a = e.target.closest('button[data-a]'); if (!a) return; const j = jobs.find(x => x.id === a.parentNode.dataset.id);
  if (a.dataset.a === 'next') { j.stage = Math.min(5, j.stage + 1); save(); renderStaff(); if (shown === j.id) showJob(j.id); }
  else open(`https://wa.me/${j.phone ? '27' + j.phone.slice(1) : ''}?text=` + encodeURIComponent(`Hi ${j.name}, Jifa Signs here. Job ${j.id} is now at: ${STAGES[j.stage][0]}.`), '_blank', 'noopener');
});
$('#openStaff').addEventListener('click', () => { renderStaff(); dlg.showModal(); });
$('#seeStaff').addEventListener('click', () => { renderStaff(); dlg.showModal(); });
$('#stClose').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

/* ---------- offers + work rail drag ---------- */
$$('[data-wa]').forEach(a => { a.href = wa('Hi Jifa Signs, ' + a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
const rl = $('#workRail'); let dx = null;
rl.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { dx = { x: e.clientX, s: rl.scrollLeft }; rl.style.scrollSnapType = 'none'; } });
addEventListener('pointermove', e => { if (dx) rl.scrollLeft = dx.s - (e.clientX - dx.x); });
addEventListener('pointerup', () => { if (dx) { dx = null; rl.style.scrollSnapType = ''; } });
})();
