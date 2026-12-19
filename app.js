'use strict';
/* FitLog – Trainingstagebuch als Web-App. Alle Daten bleiben lokal auf dem Gerät. */

const KEY = 'fitlog-data-v1';
const DAY = 864e5;
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : null; };
const fmtNum = n => n == null ? '' : String(Math.round(n * 100) / 100).replace('.', ',');
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- Speicher ---------- */
function defaults() {
  return { workouts: [], plans: [], customExercises: [], active: null, settings: { planId: null, rest: 90 } };
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d) return { ...defaults(), ...d, settings: { ...defaults().settings, ...(d.settings || {}) } };
  } catch (e) { /* ignore */ }
  return defaults();
}
let S = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('Speichern fehlgeschlagen!'); }
}

/* ---------- Daten-Helfer ---------- */
const EXMAP = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const allEx = () => [...EXERCISES, ...S.customExercises];
const getEx = id => EXMAP[id] || S.customExercises.find(e => e.id === id) ||
  { id, name: 'Unbekannte Übung', cat: '', equip: '', p: [], s: [], steps: [], tips: [], errors: [] };
const allPlans = () => [...PLANS, ...S.plans];
const getPlan = id => allPlans().find(p => p.id === id);
const activePlan = () => getPlan(S.settings.planId) || allPlans()[0] || null;
const muscleNames = arr => arr.map(m => MUSCLES[m] || m).join(', ');

const fmtDate = (t, o = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(t).toLocaleDateString('de-DE', o);
const fmtDur = ms => { const m = Math.max(1, Math.round(ms / 6e4)); const h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : `${m} min`; };
const fmtClock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function fmtElapsed(ms) {
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : fmtClock(s);
}
const fmtVol = v => v >= 1000 ? `${fmtNum(Math.round(v / 100) / 10)} t` : `${Math.round(v)} kg`;

function weekStart(t = Date.now()) {
  const d = new Date(t); d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - (d.getDay() + 6) % 7);
  return d.getTime();
}
const weekCount = () => { const ws = weekStart(); return S.workouts.filter(w => w.start >= ws).length; };
function streakWeeks() {
  const has = a => S.workouts.some(w => w.start >= a && w.start < weekStart(a + 8 * DAY));
  let ws = weekStart(), n = 0;
  if (!has(ws)) ws = weekStart(ws - 1);
  while (has(ws)) { n++; ws = weekStart(ws - 1); }
  return n;
}
function volume(w) {
  return w.entries.reduce((a, en) => getEx(en.ex).unit === 'sek' ? a :
    a + en.sets.reduce((b, s) => b + (s.w || 0) * (s.r || 0), 0), 0);
}
function fmtSet(s, ex) {
  const r = ex.unit === 'sek' ? `${fmtNum(s.r)} s` : `${fmtNum(s.r)}`;
  if (s.w) return `${fmtNum(s.w)} kg × ${r}`;
  return ex.unit === 'sek' ? r : `${r} Wdh`;
}
function fmtSets(sets, ex) {
  const out = [];
  for (const s of sets) {
    const t = fmtSet(s, ex), last = out[out.length - 1];
    if (last && last.t === t) last.n++; else out.push({ t, n: 1 });
  }
  return out.map(o => o.n > 1 ? `${o.n}× ${o.t}` : o.t).join(' · ');
}
function lastPerf(exId) {
  for (let i = S.workouts.length - 1; i >= 0; i--) {
    const en = S.workouts[i].entries.find(e => e.ex === exId);
    if (en && en.sets.length) return { date: S.workouts[i].start, sets: en.sets };
  }
  return null;
}
function bestWeight(exId) {
  let best = null;
  for (const w of S.workouts) for (const en of w.entries) if (en.ex === exId)
    for (const s of en.sets) if (s.w > 0 && (best === null || s.w > best)) best = s.w;
  return best;
}
function nextDayIdx(p) {
  for (let i = S.workouts.length - 1; i >= 0; i--) {
    const w = S.workouts[i];
    if (w.planId === p.id && w.day != null) return (w.day + 1) % p.days.length;
  }
  return 0;
}

/* ---------- Körper-Grafik ---------- */
const SIL = [
  ['circle', 'cx="50" cy="15" r="10"'], ['rect', 'x="45" y="23" width="10" height="10"'],
  ['path', 'd="M29,33 Q50,27 71,33 L70,62 Q65,80 65,100 L35,100 Q35,80 30,62 Z"'],
  ['rect', 'x="17" y="34" width="11" height="37" rx="5.5"'], ['rect', 'x="72" y="34" width="11" height="37" rx="5.5"'],
  ['rect', 'x="13" y="70" width="11" height="34" rx="5.5"'], ['rect', 'x="76" y="70" width="11" height="34" rx="5.5"'],
  ['circle', 'cx="18.5" cy="108" r="4.5"'], ['circle', 'cx="81.5" cy="108" r="4.5"'],
  ['rect', 'x="34" y="97" width="15.5" height="56" rx="7"'], ['rect', 'x="50.5" y="97" width="15.5" height="56" rx="7"'],
  ['rect', 'x="35.5" y="150" width="12" height="42" rx="5.5"'], ['rect', 'x="52.5" y="150" width="12" height="42" rx="5.5"'],
  ['ellipse', 'cx="41.5" cy="194" rx="6" ry="3.5"'], ['ellipse', 'cx="58.5" cy="194" rx="6" ry="3.5"'],
];
const FRONT = [
  ['nacken', 'path', 'd="M44,30 L35,34.5 L46,35.5 Z"'], ['nacken', 'path', 'd="M56,30 L65,34.5 L54,35.5 Z"'],
  ['schultern', 'ellipse', 'cx="27.5" cy="40" rx="7" ry="7.5"'], ['schultern', 'ellipse', 'cx="72.5" cy="40" rx="7" ry="7.5"'],
  ['brust', 'path', 'd="M36,38 Q42,35.5 49,38 L49,53 Q42,56 35,51 Z"'], ['brust', 'path', 'd="M51,38 Q58,35.5 64,38 L65,51 Q58,56 51,53 Z"'],
  ['bizeps', 'ellipse', 'cx="22.5" cy="57" rx="4.5" ry="10"'], ['bizeps', 'ellipse', 'cx="77.5" cy="57" rx="4.5" ry="10"'],
  ['unterarme', 'ellipse', 'cx="18.5" cy="86" rx="4.5" ry="13"'], ['unterarme', 'ellipse', 'cx="81.5" cy="86" rx="4.5" ry="13"'],
  ['bauch', 'rect', 'x="43.5" y="56" width="13" height="38" rx="4"'],
  ['seitbauch', 'path', 'd="M35,59 L42,58 L42,92 L37,90 Q36.5,75 34,64 Z"'], ['seitbauch', 'path', 'd="M65,59 L58,58 L58,92 L63,90 Q63.5,75 66,64 Z"'],
  ['quadrizeps', 'ellipse', 'cx="41" cy="124" rx="6.3" ry="21"'], ['quadrizeps', 'ellipse', 'cx="59" cy="124" rx="6.3" ry="21"'],
  ['adduktoren', 'ellipse', 'cx="47.4" cy="110" rx="2.2" ry="9"'], ['adduktoren', 'ellipse', 'cx="52.6" cy="110" rx="2.2" ry="9"'],
  ['waden', 'ellipse', 'cx="41.5" cy="168" rx="4" ry="14"'], ['waden', 'ellipse', 'cx="58.5" cy="168" rx="4" ry="14"'],
];
const BACK = [
  ['nacken', 'path', 'd="M50,25 L63,34 L50,55 L37,34 Z"'],
  ['schultern', 'ellipse', 'cx="27.5" cy="40" rx="7" ry="7.5"'], ['schultern', 'ellipse', 'cx="72.5" cy="40" rx="7" ry="7.5"'],
  ['latissimus', 'path', 'd="M36,44 L47.5,56 L46.5,80 L38,71 Q35,58 34.5,48 Z"'], ['latissimus', 'path', 'd="M64,44 L52.5,56 L53.5,80 L62,71 Q65,58 65.5,48 Z"'],
  ['trizeps', 'ellipse', 'cx="22.5" cy="55" rx="4.5" ry="11"'], ['trizeps', 'ellipse', 'cx="77.5" cy="55" rx="4.5" ry="11"'],
  ['unterarme', 'ellipse', 'cx="18.5" cy="86" rx="4.5" ry="13"'], ['unterarme', 'ellipse', 'cx="81.5" cy="86" rx="4.5" ry="13"'],
  ['unterer_ruecken', 'rect', 'x="44" y="74" width="12" height="22" rx="3"'],
  ['gesaess', 'ellipse', 'cx="42.5" cy="108" rx="8" ry="9"'], ['gesaess', 'ellipse', 'cx="57.5" cy="108" rx="8" ry="9"'],
  ['beinbeuger', 'ellipse', 'cx="41.5" cy="133" rx="6" ry="17"'], ['beinbeuger', 'ellipse', 'cx="58.5" cy="133" rx="6" ry="17"'],
  ['waden', 'ellipse', 'cx="41.5" cy="166" rx="5" ry="13"'], ['waden', 'ellipse', 'cx="58.5" cy="166" rx="5" ry="13"'],
];
const BACK_ONLY = ['latissimus', 'unterer_ruecken', 'gesaess', 'beinbeuger', 'trizeps'];

function bodyFig(view, p, s) {
  const cls = m => p.includes(m) ? 'mp' : s.includes(m) ? 'ms' : 'mn';
  return SIL.map(([t, a]) => `<${t} class="sil" ${a}/>`).join('') +
    (view === 'back' ? BACK : FRONT).map(([m, t, a]) => `<${t} class="${cls(m)}" ${a}/>`).join('');
}
function bodySVG(ex) {
  return `<svg class="body" viewBox="0 0 210 212" role="img" aria-label="Trainierte Muskeln">
    <g>${bodyFig('front', ex.p, ex.s)}</g>
    <g transform="translate(110 0)">${bodyFig('back', ex.p, ex.s)}</g>
    <text x="50" y="210">Vorne</text><text x="160" y="210">Hinten</text></svg>`;
}
function miniBody(ex) {
  const view = ex.p.some(m => BACK_ONLY.includes(m)) ? 'back' : 'front';
  return `<svg class="mini" viewBox="8 2 84 196" aria-hidden="true">${bodyFig(view, ex.p, ex.s)}</svg>`;
}

/* ---------- Diagramm ---------- */
function chartSVG(points, unit) {
  const W = 320, H = 150, pl = 36, pr = 12, pt = 14, pb = 22;
  const vs = points.map(p => p.v);
  let mn = Math.min(...vs), mx = Math.max(...vs);
  if (mn === mx) { mn -= 1; mx += 1; }
  const x = i => points.length === 1 ? (pl + W - pr) / 2 : pl + i * (W - pl - pr) / (points.length - 1);
  const y = v => pt + (H - pt - pb) * (1 - (v - mn) / (mx - mn));
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join('');
  const area = `${line}L${x(points.length - 1).toFixed(1)},${H - pb}L${x(0).toFixed(1)},${H - pb}Z`;
  const grid = [mx, (mn + mx) / 2, mn].map(v =>
    `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${pl - 6}" y="${y(v) + 4}" class="gt" text-anchor="end">${fmtNum(Math.round(v * 10) / 10)}</text>`).join('');
  const dots = points.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="3.5" class="dot"/>`).join('');
  const dl = (i, anchor) => `<text x="${x(i)}" y="${H - 5}" class="gt" text-anchor="${anchor}">${fmtDate(points[i].t, { day: 'numeric', month: 'numeric' })}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart">${grid}<path d="${area}" class="area"/><path d="${line}" class="ln"/>${dots}
    ${dl(0, points.length === 1 ? 'middle' : 'start')}${points.length > 1 ? dl(points.length - 1, 'end') : ''}
    <text x="${W - pr}" y="10" class="gt" text-anchor="end">${unit}</text></svg>`;
}

/* ---------- Navigation ---------- */
let tab = 'train';
let stack = [];
const cur = () => stack[stack.length - 1];
function go(v) { stack.push(v); render(); window.scrollTo(0, 0); }
function back() { stack.pop(); render(); window.scrollTo(0, 0); }
function setTab(t) { tab = t; stack = []; render(); window.scrollTo(0, 0); }

const ROOTS = { train: vTrain, plans: vPlans, exercises: vExercises, history: vHistory };
const VIEWS = { exercise: vExercise, plan: vPlan, planEdit: vPlanEdit, workout: vWorkout };

function render(keepScroll) {
  const y = window.scrollY;
  const t = cur();
  const { title, html } = t ? VIEWS[t.v](t) : ROOTS[tab]();
  $('#title').textContent = title;
  $('#back').hidden = !t;
  $('#main').innerHTML = html;
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  const dot = $('#navdot'); if (dot) dot.hidden = !S.active;
  if (keepScroll) window.scrollTo(0, y);
  renderRest();
}

/* ---------- Ansicht: Training ---------- */
function vTrain() {
  if (S.active) return vActive();
  const plan = activePlan();
  let h = `<div class="stats">
    <div class="stat"><b>${weekCount()}</b><span>Diese Woche</span></div>
    <div class="stat"><b>${streakWeeks()}</b><span>Wochen in Folge</span></div>
    <div class="stat"><b>${S.workouts.length}</b><span>Gesamt</span></div></div>`;
  if (plan) {
  const next = nextDayIdx(plan);
  h += `<div class="sec-row"><h2 class="sec">${esc(plan.name)}</h2><button class="link" data-a="tab" data-t="plans">Plan wechseln</button></div>`;
  h += plan.days.map((d, i) => `<div class="row" data-a="startDay" data-plan="${plan.id}" data-day="${i}">
      <div class="grow"><div class="rt">${esc(d.name)} ${i === next ? '<span class="badge">Als Nächstes</span>' : ''}</div>
      <div class="rs">${d.items.length} Übungen · ${esc(d.items.map(it => getEx(it.ex).name).join(', '))}</div></div>
      <span class="go">Start</span></div>`).join('');
  } else {
    h += `<div class="card hint-card"><b>Noch kein Trainingsplan</b><br>Erstelle deinen eigenen Plan mit Trainingstagen und Übungen. Danach kannst du jeden Tag hier mit einem Tipp starten.</div>
      <button class="btn ghost" data-a="newPlan">+ Eigenen Plan erstellen</button>`;
  }
  h += `<button class="btn" data-a="startEmpty">+ Freies Training starten</button>`;
  const last = S.workouts[S.workouts.length - 1];
  if (last) {
    h += `<h2 class="sec">Letztes Training</h2>
      <div class="row" data-a="openWorkoutTab" data-id="${last.id}"><div class="grow"><div class="rt">${esc(last.name)}</div>
      <div class="rs">${fmtDate(last.start, { weekday: 'long', day: 'numeric', month: 'long' })} · ${fmtDur(last.end - last.start)} · ${fmtVol(volume(last))}</div></div><span class="chev">›</span></div>`;
  } else {
    h += `<div class="card hint-card"><b>Willkommen bei FitLog!</b><br>Starte ein Training aus deinem Plan oder ein freies Training. Unter „Übungen“ findest du zu jeder Übung eine Anleitung und die trainierten Muskeln.</div>`;
  }
  return { title: 'Training', html: h };
}

function placeholder(en, si, last) {
  let w = '', r = '';
  for (let k = si - 1; k >= 0; k--) { const v = en.sets[k].w; if (v !== '' && v != null) { w = v; break; } }
  if (w === '' && last) { const ls = last.sets[si] || last.sets[last.sets.length - 1]; if (ls && ls.w) w = fmtNum(ls.w); }
  const t = parseInt(en.target);
  if (!isNaN(t)) r = t;
  else {
    for (let k = si - 1; k >= 0; k--) { const v = en.sets[k].r; if (v !== '' && v != null) { r = v; break; } }
    if (r === '' && last) { const ls = last.sets[si] || last.sets[last.sets.length - 1]; if (ls) r = ls.r; }
  }
  return { w: String(w), r: String(r) };
}

function setRowHTML(en, ei, si, last) {
  const s = en.sets[si], ph = placeholder(en, si, last);
  return `<div class="set ${s.done ? 'done' : ''}">
    <span class="sn">${si + 1}</span>
    <input class="num" inputmode="decimal" enterkeyhint="next" placeholder="${esc(ph.w || '–')}" value="${esc(s.w)}" data-i="setW" data-e="${ei}" data-s="${si}">
    <input class="num" inputmode="numeric" enterkeyhint="done" placeholder="${esc(ph.r || '–')}" value="${esc(s.r)}" data-i="setR" data-e="${ei}" data-s="${si}">
    <button class="chk" data-a="toggleSet" data-e="${ei}" data-s="${si}" aria-label="Satz erledigt">✓</button>
    <button class="x" data-a="delSet" data-e="${ei}" data-s="${si}" aria-label="Satz löschen">×</button></div>`;
}

function entryCard(en, ei) {
  const ex = getEx(en.ex), last = lastPerf(en.ex);
  const doneN = en.sets.filter(s => s.done).length;
  return `<div class="card entry" id="en-${ei}">
    <div class="exhead">
      <div class="grow" data-a="openEx" data-id="${ex.id}">
        <div class="rt">${esc(ex.name)} <span class="info">ⓘ</span></div>
        <div class="rs">${esc(muscleNames(ex.p))}${en.target ? ` · Ziel ${en.sets.length} × ${esc(en.target)}` : ''}</div>
      </div>
      <span class="cnt ${doneN && doneN === en.sets.length ? 'full' : ''}">${doneN}/${en.sets.length}</span>
      <button class="icon" data-a="entryMenu" data-e="${ei}" aria-label="Optionen">⋯</button>
    </div>
    ${last ? `<div class="last">Letztes Mal (${fmtDate(last.date, { day: 'numeric', month: 'numeric' })}): ${esc(fmtSets(last.sets, ex))}</div>` : ''}
    <div class="set head"><span>Satz</span><span>kg</span><span>${ex.unit === 'sek' ? 'Sek.' : 'Wdh.'}</span><span></span><span></span></div>
    ${en.sets.map((_, si) => setRowHTML(en, ei, si, last)).join('')}
    <button class="btn sm ghost addset" data-a="addSet" data-e="${ei}">+ Satz</button>
  </div>`;
}

function vActive() {
  const w = S.active;
  const rest = S.settings.rest;
  let h = `<div class="wohead card">
      <div class="grow"><div class="wotitle">${esc(w.name)}</div>
      <div class="rs"><span id="elapsed">${fmtElapsed(Date.now() - w.start)}</span> · ${w.entries.reduce((a, e) => a + e.sets.filter(s => s.done).length, 0)} Sätze erledigt</div></div>
      <button class="chip" data-a="cycleRest">⏱ ${rest ? fmtClock(rest) : 'Aus'}</button>
    </div>`;
  if (!w.entries.length) h += `<div class="empty">Noch keine Übungen. Füge unten deine erste Übung hinzu.</div>`;
  h += w.entries.map(entryCard).join('');
  h += `<button class="btn ghost" data-a="addExToWorkout">+ Übung hinzufügen</button>
    <button class="btn" data-a="finish">Training beenden & speichern</button>
    <button class="btn text danger" data-a="cancelWorkout">Training verwerfen</button>`;
  return { title: 'Training läuft', html: h };
}

function startWorkout({ name, planId = null, day = null, items = [] }) {
  if (S.active && !confirm('Es läuft bereits ein Training. Verwerfen und neu starten?')) return;
  S.active = {
    name, planId, day, start: Date.now(),
    entries: items.map(it => ({ ex: it.ex, target: it.reps || '', sets: Array.from({ length: it.sets || 3 }, () => ({ w: '', r: '', done: false })) })),
  };
  save(); tab = 'train'; stack = []; render(); window.scrollTo(0, 0);
}
function addEntry(exId) {
  const last = lastPerf(exId);
  const n = last ? Math.min(last.sets.length, 6) : 3;
  S.active.entries.push({ ex: exId, target: '', sets: Array.from({ length: n }, () => ({ w: '', r: '', done: false })) });
  save(); render(true);
  setTimeout(() => $(`#en-${S.active.entries.length - 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
}
function refreshPlaceholders(ei) {
  const en = S.active.entries[ei], last = lastPerf(en.ex);
  document.querySelectorAll(`#en-${ei} .set:not(.head)`).forEach((row, si) => {
    const ph = placeholder(en, si, last);
    row.querySelector('[data-i="setW"]').placeholder = ph.w || '–';
    row.querySelector('[data-i="setR"]').placeholder = ph.r || '–';
  });
}
function finishWorkout() {
  const w = S.active;
  const entries = w.entries.map(en => ({
    ex: en.ex,
    sets: en.sets.filter(s => s.done).map(s => ({ w: num(s.w) || 0, r: num(s.r) || 0 })),
  })).filter(en => en.sets.length);
  if (!entries.length) {
    if (confirm('Du hast noch keinen Satz abgehakt (✓). Training ohne Speichern beenden?')) { S.active = null; stopRest(); save(); render(); }
    return;
  }
  const open = w.entries.reduce((a, en) => a + en.sets.filter(s => !s.done).length, 0);
  if (!confirm(open ? `${open} Sätze sind nicht abgehakt und werden nicht gespeichert. Training jetzt beenden?` : 'Training beenden und speichern?')) return;
  const prs = entries.filter(en => {
    const mx = Math.max(...en.sets.map(s => s.w)), prev = bestWeight(en.ex);
    return mx > 0 && prev !== null && mx > prev;
  }).map(en => en.ex);
  const rec = { id: uid(), name: w.name, planId: w.planId, day: w.day, start: w.start, end: Date.now(), entries, prs };
  S.workouts.push(rec); S.active = null; stopRest(); save();
  tab = 'history'; stack = [{ v: 'workout', id: rec.id, fresh: true }]; render(); window.scrollTo(0, 0);
}

/* ---------- Ansicht: Pläne ---------- */
function vPlans() {
  const card = p => `<div class="row" data-a="openPlan" data-id="${p.id}">
      <div class="grow"><div class="rt">${esc(p.name)} ${p.id === activePlan()?.id ? '<span class="badge">Aktiv</span>' : ''}</div>
      <div class="rs">${p.days.length} Trainingstage${p.desc ? ' · ' + esc(p.desc) : ''}</div></div><span class="chev">›</span></div>`;
  let h = PLANS.length ? `<h2 class="sec">Vorlagen</h2>` + PLANS.map(card).join('') + `<h2 class="sec">Eigene Pläne</h2>` : '';
  h += S.plans.length ? S.plans.map(card).join('') : `<div class="empty">Noch keine Pläne. Erstelle deinen ersten eigenen Trainingsplan.</div>`;
  h += `<button class="btn" data-a="newPlan">+ Eigenen Plan erstellen</button>`;
  return { title: 'Trainingspläne', html: h };
}
function vPlan(t) {
  const p = getPlan(t.id);
  if (!p) return { title: 'Plan', html: '<div class="empty">Plan nicht gefunden.</div>' };
  let h = p.desc ? `<p class="lead">${esc(p.desc)}</p>` : '';
  h += p.id === activePlan()?.id
    ? `<div class="activebox">✓ Das ist dein aktiver Plan</div>`
    : `<button class="btn" data-a="setPlan" data-id="${p.id}">Als aktiven Plan festlegen</button>`;
  p.days.forEach((d, i) => {
    h += `<div class="card"><div class="dayhead"><div class="rt">${esc(d.name)}</div>
      <button class="btn sm" data-a="startDay" data-plan="${p.id}" data-day="${i}">Starten</button></div>
      ${d.items.map(it => { const ex = getEx(it.ex); return `<div class="pitem" data-a="openEx" data-id="${ex.id}">
        ${miniBody(ex)}<div class="grow"><div>${esc(ex.name)}</div><div class="rs">${esc(muscleNames(ex.p))}</div></div>
        <span class="sr">${it.sets} × ${esc(it.reps)}</span></div>`; }).join('') || '<div class="hint">Keine Übungen.</div>'}
    </div>`;
  });
  if (p.preset) h += `<button class="btn ghost" data-a="copyPlan" data-id="${p.id}">Kopieren & anpassen</button>`;
  else h += `<button class="btn ghost" data-a="editPlan" data-id="${p.id}">Plan bearbeiten</button>
    <button class="btn ghost" data-a="copyPlan" data-id="${p.id}">Plan duplizieren</button>
    <button class="btn text danger" data-a="deletePlan" data-id="${p.id}">Plan löschen</button>`;
  return { title: p.name, html: h };
}
function vPlanEdit(t) {
  const d = t.draft;
  let h = `<label class="field"><span>Name des Plans</span><input class="inp" data-i="pName" value="${esc(d.name)}" placeholder="z. B. Mein 3er-Split"></label>
    <label class="field"><span>Beschreibung (optional)</span><input class="inp" data-i="pDesc" value="${esc(d.desc || '')}" placeholder="z. B. Mo / Mi / Fr"></label>`;
  d.days.forEach((day, di) => {
    h += `<div class="card"><div class="dayhead"><input class="inp" data-i="dName" data-d="${di}" value="${esc(day.name)}" placeholder="Name des Tages">
      <button class="icon" data-a="delDay" data-d="${di}" aria-label="Tag löschen">🗑</button></div>
      ${day.items.length ? '<div class="item head"><span class="grow">Übung</span><span>Sätze</span><span></span><span>Wdh.</span><span></span></div>' : ''}
      ${day.items.map((it, ii) => `<div class="item"><span class="grow">${esc(getEx(it.ex).name)}</span>
        <input class="num sm" inputmode="numeric" value="${esc(it.sets)}" data-i="itSets" data-d="${di}" data-k="${ii}">
        <span class="xsep">×</span>
        <input class="num sm" value="${esc(it.reps)}" data-i="itReps" data-d="${di}" data-k="${ii}" placeholder="8-12">
        <button class="x" data-a="delItem" data-d="${di}" data-k="${ii}" aria-label="Entfernen">×</button></div>`).join('') || '<div class="hint">Noch keine Übungen an diesem Tag.</div>'}
      <button class="btn sm ghost" data-a="addItem" data-d="${di}">+ Übung</button></div>`;
  });
  h += `<button class="btn ghost" data-a="addDay">+ Trainingstag hinzufügen</button>
    <button class="btn" data-a="savePlan">Plan speichern</button>`;
  return { title: d.id ? 'Plan bearbeiten' : 'Neuer Plan', html: h };
}

/* ---------- Ansicht: Übungen ---------- */
let exQ = '', exCat = '';
function chipsHTML(sel, action) {
  return `<div class="chips"><button class="chipf ${!sel ? 'on' : ''}" data-a="${action}" data-c="">Alle</button>` +
    Object.entries(CATS).map(([k, v]) => `<button class="chipf ${sel === k ? 'on' : ''}" data-a="${action}" data-c="${k}">${v}</button>`).join('') + '</div>';
}
function exRow(e, action) {
  return `<div class="row ex" data-a="${action}" data-id="${e.id}">${miniBody(e)}
    <div class="grow"><div class="rt">${esc(e.name)}</div><div class="rs">${esc(muscleNames(e.p))}${e.equip ? ' · ' + esc(e.equip) : ''}</div></div><span class="chev">›</span></div>`;
}
function exListHTML(q, cat, action) {
  const nq = q.trim().toLowerCase();
  const list = allEx().filter(e => (!cat || e.cat === cat) && (!nq ||
    `${e.name} ${e.equip} ${muscleNames([...e.p, ...e.s])}`.toLowerCase().includes(nq)));
  if (!list.length) return `<div class="empty">Keine Übung gefunden.</div>`;
  let h = '';
  for (const c of Object.keys(CATS)) {
    const g = list.filter(e => e.cat === c).sort((a, b) => a.name.localeCompare(b.name, 'de'));
    if (g.length) h += `<div class="grp">${CATS[c]}</div>` + g.map(e => exRow(e, action)).join('');
  }
  return h;
}
function vExercises() {
  const h = `<input class="inp search" type="search" placeholder="Übung oder Muskel suchen…" value="${esc(exQ)}" data-i="exSearch">
    ${chipsHTML(exCat, 'exCat')}<div id="exlist">${exListHTML(exQ, exCat, 'openEx')}</div>
    <button class="btn ghost" data-a="newCustomEx">+ Eigene Übung anlegen</button>`;
  return { title: 'Übungen', html: h };
}
function vExercise(t) {
  const ex = getEx(t.id);
  let h = `<div class="tags"><span class="tag">${esc(CATS[ex.cat] || 'Eigene')}</span>${ex.equip ? `<span class="tag">${esc(ex.equip)}</span>` : ''}</div>
    <div class="card bodycard">${bodySVG(ex)}
      <div class="legend"><div><i class="lp"></i><b>Hauptsächlich:</b> ${esc(muscleNames(ex.p)) || '–'}</div>
      ${ex.s.length ? `<div><i class="ls"></i><b>Unterstützend:</b> ${esc(muscleNames(ex.s))}</div>` : ''}</div></div>`;
  if (ex.steps.length) h += `<h2 class="sec">So geht's</h2><div class="card"><ol class="steps">${ex.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>`;
  if (ex.tips.length) h += `<h2 class="sec">Tipps</h2><div class="card"><ul class="tips">${ex.tips.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>`;
  if (ex.errors.length) h += `<h2 class="sec">Häufige Fehler</h2><div class="card"><ul class="errs">${ex.errors.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>`;

  const sessions = [];
  for (const w of S.workouts) for (const en of w.entries) if (en.ex === ex.id && en.sets.length) sessions.push({ t: w.start, id: w.id, sets: en.sets });
  h += `<h2 class="sec">Dein Fortschritt</h2>`;
  if (!sessions.length) h += `<div class="empty">Noch keine Daten. Sobald du diese Übung trainierst, siehst du hier deine Entwicklung.</div>`;
  else {
    const useW = sessions.some(s => s.sets.some(x => x.w > 0));
    const pts = sessions.slice(-20).map(s => ({ t: s.t, v: Math.max(...s.sets.map(x => useW ? x.w : x.r)) }));
    const best = Math.max(...sessions.flatMap(s => s.sets.map(x => useW ? x.w : x.r)));
    const orm = useW ? Math.max(...sessions.flatMap(s => s.sets.filter(x => x.r > 0 && x.r <= 12).map(x => x.w * (1 + x.r / 30))), 0) : 0;
    h += `<div class="stats">
      <div class="stat"><b>${fmtNum(best)}</b><span>${useW ? 'Bestes Gewicht (kg)' : ex.unit === 'sek' ? 'Beste Zeit (s)' : 'Beste Wdh.'}</span></div>
      ${orm ? `<div class="stat"><b>${fmtNum(Math.round(orm * 2) / 2)}</b><span>Geschätztes Maximum (kg)</span></div>` : ''}
      <div class="stat"><b>${sessions.length}</b><span>Trainings</span></div></div>
      <div class="card">${chartSVG(pts, useW ? 'kg (bester Satz)' : ex.unit === 'sek' ? 'Sekunden' : 'Wiederholungen')}</div>
      <div class="card">${sessions.slice(-8).reverse().map(s => `<div class="hrow"><span class="hd">${fmtDate(s.t, { day: '2-digit', month: '2-digit', year: '2-digit' })}</span><span>${esc(fmtSets(s.sets, ex))}</span></div>`).join('')}</div>`;
  }
  if (ex.custom) h += `<button class="btn text danger" data-a="deleteCustomEx" data-id="${ex.id}">Eigene Übung löschen</button>`;
  return { title: ex.name, html: h };
}

/* ---------- Ansicht: Verlauf ---------- */
function vHistory() {
  const tot = S.workouts.reduce((a, w) => a + volume(w), 0);
  let h = `<div class="stats">
    <div class="stat"><b>${S.workouts.length}</b><span>Trainings</span></div>
    <div class="stat"><b>${weekCount()}</b><span>Diese Woche</span></div>
    <div class="stat"><b>${fmtVol(tot)}</b><span>Bewegtes Gewicht</span></div></div>`;
  if (!S.workouts.length) h += `<div class="empty">Noch keine Trainings gespeichert.<br>Starte dein erstes Training im Tab „Training“.</div>`;
  let month = '';
  for (const w of [...S.workouts].reverse()) {
    const m = fmtDate(w.start, { month: 'long', year: 'numeric' });
    if (m !== month) { month = m; h += `<div class="grp">${m}</div>`; }
    h += `<div class="row" data-a="openWorkout" data-id="${w.id}">
      <div class="datebox"><b>${new Date(w.start).getDate()}</b><span>${fmtDate(w.start, { weekday: 'short' })}</span></div>
      <div class="grow"><div class="rt">${esc(w.name)}${w.prs && w.prs.length ? ' 🏆' : ''}</div>
      <div class="rs">${fmtDur(w.end - w.start)} · ${w.entries.length} Übungen · ${fmtVol(volume(w))}</div></div><span class="chev">›</span></div>`;
  }
  h += `<h2 class="sec">Einstellungen & Daten</h2><div class="card">
    <label class="field"><span>Standard-Pausenzeit nach einem Satz</span>
      <select class="inp" data-i="setRest">${[0, 45, 60, 90, 120, 150, 180, 240].map(s => `<option value="${s}" ${S.settings.rest === s ? 'selected' : ''}>${s ? fmtClock(s) + ' min' : 'Kein Timer'}</option>`).join('')}</select></label>
    <p class="hint">Deine Daten werden nur auf diesem Gerät gespeichert. Erstelle ab und zu ein Backup (z. B. in die Dateien-App oder iCloud), damit nichts verloren geht.</p>
    <button class="btn ghost" data-a="exportData">Backup exportieren</button>
    <button class="btn ghost" data-a="importData">Backup importieren</button>
    <button class="btn text danger" data-a="wipe">Alle Daten löschen</button></div>`;
  return { title: 'Verlauf', html: h };
}
function vWorkout(t) {
  const w = S.workouts.find(x => x.id === t.id);
  if (!w) return { title: 'Training', html: '<div class="empty">Training nicht gefunden.</div>' };
  let h = '';
  if (t.fresh) h += `<div class="card banner">💪 Stark! Training gespeichert.${w.prs && w.prs.length ? `<br>🏆 Neue Bestleistung: ${esc(w.prs.map(id => getEx(id).name).join(', '))}` : ''}</div>`;
  h += `<div class="lead">${esc(w.name)} · ${fmtDate(w.start, { hour: '2-digit', minute: '2-digit' })} Uhr</div>
    <div class="stats"><div class="stat"><b>${fmtDur(w.end - w.start)}</b><span>Dauer</span></div>
    <div class="stat"><b>${w.entries.reduce((a, e) => a + e.sets.length, 0)}</b><span>Sätze</span></div>
    <div class="stat"><b>${fmtVol(volume(w))}</b><span>Volumen</span></div></div>`;
  for (const en of w.entries) {
    const ex = getEx(en.ex);
    h += `<div class="card"><div class="exhead" data-a="openEx" data-id="${ex.id}">${miniBody(ex)}<div class="grow"><div class="rt">${esc(ex.name)} ${w.prs && w.prs.includes(en.ex) ? '<span class="badge">🏆 Rekord</span>' : ''}</div>
      <div class="rs">${esc(muscleNames(ex.p))}</div></div><span class="chev">›</span></div>
      <ol class="sets">${en.sets.map(s => `<li>${esc(fmtSet(s, ex))}</li>`).join('')}</ol></div>`;
  }
  h += `<button class="btn" data-a="repeatWorkout" data-id="${w.id}">Dieses Training wiederholen</button>
    <button class="btn text danger" data-a="deleteWorkout" data-id="${w.id}">Training löschen</button>`;
  return { title: fmtDate(w.start, { weekday: 'long', day: 'numeric', month: 'long' }), html: h };
}

/* ---------- Bottom Sheet ---------- */
let sheetFns = [], pickCb = null, pickQ = '', pickCat = '';
function openSheet(html) {
  $('#sheetBody').innerHTML = html;
  $('#sheet').hidden = false;
  requestAnimationFrame(() => $('#sheet').classList.add('open'));
}
function closeSheet() {
  $('#sheet').classList.remove('open');
  setTimeout(() => { if (!$('#sheet').classList.contains('open')) $('#sheet').hidden = true; }, 220);
}
function actionSheet(title, opts) {
  sheetFns = opts.map(o => o.fn);
  openSheet(`<div class="sheethead"><b>${esc(title)}</b></div>` +
    opts.map((o, i) => `<button class="sopt ${o.danger ? 'danger' : ''}" data-a="sheetOpt" data-k="${i}">${esc(o.label)}</button>`).join('') +
    `<button class="sopt cancel" data-a="closeSheet">Abbrechen</button>`);
}
function pickExercise(cb) {
  pickCb = cb; pickQ = ''; pickCat = '';
  openSheet(`<div class="sheethead"><b>Übung wählen</b><button class="icon" data-a="closeSheet" aria-label="Schließen">✕</button></div>
    <input class="inp search" type="search" placeholder="Suchen…" data-i="pickSearch">
    <div id="pickchips">${chipsHTML('', 'pickCat')}</div>
    <div id="picklist">${exListHTML('', '', 'pick')}</div>
    <button class="btn ghost" data-a="newCustomEx">+ Eigene Übung anlegen</button>`);
}
function customExForm() {
  openSheet(`<div class="sheethead"><b>Eigene Übung</b><button class="icon" data-a="closeSheet" aria-label="Schließen">✕</button></div>
    <label class="field"><span>Name</span><input class="inp" id="cxName" placeholder="z. B. Butterfly-Maschine"></label>
    <label class="field"><span>Kategorie</span><select class="inp" id="cxCat">${Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
    <label class="field"><span>Hauptmuskel</span><select class="inp" id="cxMus">${Object.entries(MUSCLES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
    <label class="field"><span>Gerät (optional)</span><input class="inp" id="cxEq" placeholder="z. B. Maschine"></label>
    <label class="field"><span>Notiz zur Ausführung (optional)</span><textarea class="inp" id="cxNote" rows="3"></textarea></label>
    <button class="btn" data-a="saveCustomEx">Übung speichern</button>`);
}

/* ---------- Pausen-Timer ---------- */
let rest = null, audioCtx = null;
function unlockAudio() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) { /* kein Audio */ }
}
function beep() {
  if (!audioCtx) return;
  try {
    [0, 0.25, 0.5].forEach(d => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination);
      const t = audioCtx.currentTime + d;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.start(t); o.stop(t + 0.2);
    });
  } catch (e) { /* ignore */ }
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}
function startRest(sec = S.settings.rest) { if (!sec) return; rest = { end: Date.now() + sec * 1000 }; renderRest(); }
function stopRest() { rest = null; renderRest(); }
function renderRest() {
  const el = $('#rest');
  document.body.classList.toggle('has-rest', !!rest);
  if (!rest) { el.hidden = true; el.classList.remove('over'); return; }
  el.hidden = false;
  const left = Math.max(0, Math.ceil((rest.end - Date.now()) / 1000));
  $('#restTime').textContent = fmtClock(left);
  if (left === 0 && !rest.done) {
    rest.done = true; el.classList.add('over'); $('#restLabel').textContent = 'Weiter geht\'s!'; beep();
    setTimeout(() => { if (rest && rest.done) stopRest(); }, 5000);
  } else if (left > 0) { el.classList.remove('over'); $('#restLabel').textContent = 'Pause'; }
}

/* ---------- Toast ---------- */
let toastT;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ---------- Backup ---------- */
async function exportData() {
  const data = JSON.stringify({ app: 'fitlog', version: 1, exported: new Date().toISOString(), ...S });
  const name = `fitlog-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([data], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'FitLog Backup' }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function importFile(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d || !Array.isArray(d.workouts)) throw new Error('format');
      if (!confirm(`Backup mit ${d.workouts.length} Trainings laden? Die aktuellen Daten auf diesem Gerät werden ersetzt.`)) return;
      delete d.app; delete d.version; delete d.exported;
      S = { ...defaults(), ...d, settings: { ...defaults().settings, ...(d.settings || {}) } };
      save(); tab = 'history'; stack = []; render(); toast('Backup geladen ✓');
    } catch (e) { alert('Diese Datei ist kein gültiges FitLog-Backup.'); }
  };
  r.readAsText(file);
}

/* ---------- Aktionen (Klicks) ---------- */
const A = {
  tab: el => setTab(el.dataset.t),
  back: () => back(),
  openEx: el => go({ v: 'exercise', id: el.dataset.id }),
  openPlan: el => go({ v: 'plan', id: el.dataset.id }),
  openWorkout: el => go({ v: 'workout', id: el.dataset.id }),
  openWorkoutTab: el => { tab = 'history'; stack = []; go({ v: 'workout', id: el.dataset.id }); },

  startEmpty: () => startWorkout({ name: 'Freies Training' }),
  startDay: el => {
    const p = getPlan(el.dataset.plan), di = +el.dataset.day, d = p.days[di];
    if (!d.items.length) return toast('Dieser Tag hat noch keine Übungen.');
    startWorkout({ name: d.name, planId: p.id, day: di, items: d.items });
  },
  addSet: el => {
    const en = S.active.entries[+el.dataset.e];
    en.sets.push({ w: '', r: '', done: false }); save(); render(true);
  },
  delSet: el => {
    const en = S.active.entries[+el.dataset.e];
    en.sets.splice(+el.dataset.s, 1); save(); render(true);
  },
  toggleSet: el => {
    unlockAudio();
    const ei = +el.dataset.e, si = +el.dataset.s, en = S.active.entries[ei], s = en.sets[si];
    if (s.done) { s.done = false; save(); render(true); return; }
    const ph = placeholder(en, si, lastPerf(en.ex));
    if (s.w === '' && ph.w) s.w = ph.w;
    if (s.r === '' && ph.r) s.r = ph.r;
    if (num(s.r) === null) {
      toast(getEx(en.ex).unit === 'sek' ? 'Bitte Sekunden eintragen' : 'Bitte Wiederholungen eintragen');
      $(`#en-${ei} [data-i="setR"][data-s="${si}"]`)?.focus();
      return;
    }
    s.done = true; save(); render(true); startRest();
  },
  entryMenu: el => {
    const ei = +el.dataset.e, en = S.active.entries[ei];
    const move = d => { const arr = S.active.entries, j = ei + d; if (j < 0 || j >= arr.length) return; [arr[ei], arr[j]] = [arr[j], arr[ei]]; save(); render(true); };
    actionSheet(getEx(en.ex).name, [
      { label: 'Anleitung ansehen', fn: () => go({ v: 'exercise', id: en.ex }) },
      { label: 'Nach oben verschieben', fn: () => move(-1) },
      { label: 'Nach unten verschieben', fn: () => move(1) },
      { label: 'Übung austauschen', fn: () => pickExercise(id => { en.ex = id; save(); render(true); }) },
      { label: 'Übung entfernen', danger: true, fn: () => { S.active.entries.splice(ei, 1); save(); render(true); } },
    ]);
  },
  addExToWorkout: () => pickExercise(addEntry),
  finish: () => finishWorkout(),
  cancelWorkout: () => {
    if (!confirm('Training verwerfen? Alle Einträge dieses Trainings gehen verloren.')) return;
    S.active = null; stopRest(); save(); render(); window.scrollTo(0, 0);
  },
  cycleRest: () => {
    const opts = [0, 60, 90, 120, 180];
    S.settings.rest = opts[(opts.indexOf(S.settings.rest) + 1) % opts.length] ?? 90;
    save(); render(true); toast(S.settings.rest ? `Pause: ${fmtClock(S.settings.rest)} min` : 'Pausen-Timer aus');
  },
  restAdd: el => { if (rest) { rest.end = Math.max(Date.now(), rest.end) + (+el.dataset.d) * 1000; rest.done = false; renderRest(); } },
  restStop: () => stopRest(),

  setPlan: el => { S.settings.planId = el.dataset.id; save(); render(true); toast('Aktiver Plan geändert ✓'); },
  newPlan: () => go({ v: 'planEdit', draft: { id: null, name: '', desc: '', days: [{ name: 'Tag 1', items: [] }] } }),
  copyPlan: el => {
    const p = clone(getPlan(el.dataset.id));
    go({ v: 'planEdit', draft: { id: null, name: `${p.name} (Kopie)`, desc: p.desc || '', days: p.days } });
  },
  editPlan: el => go({ v: 'planEdit', draft: clone(getPlan(el.dataset.id)) }),
  deletePlan: el => {
    if (!confirm('Diesen Plan wirklich löschen? Deine gespeicherten Trainings bleiben erhalten.')) return;
    S.plans = S.plans.filter(p => p.id !== el.dataset.id);
    if (S.settings.planId === el.dataset.id) S.settings.planId = S.plans[0]?.id || null;
    save(); stack = []; render();
  },
  addDay: () => { const d = cur().draft; d.days.push({ name: `Tag ${d.days.length + 1}`, items: [] }); render(true); },
  delDay: el => {
    const d = cur().draft;
    if (d.days[+el.dataset.d].items.length && !confirm('Diesen Trainingstag entfernen?')) return;
    d.days.splice(+el.dataset.d, 1); render(true);
  },
  addItem: el => {
    const day = cur().draft.days[+el.dataset.d];
    pickExercise(id => { day.items.push({ ex: id, sets: 3, reps: '8-12' }); render(true); });
  },
  delItem: el => { cur().draft.days[+el.dataset.d].items.splice(+el.dataset.k, 1); render(true); },
  savePlan: () => {
    const d = cur().draft;
    d.name = d.name.trim();
    if (!d.name) { toast('Bitte gib dem Plan einen Namen.'); $('[data-i="pName"]')?.focus(); return; }
    d.days = d.days.filter(x => x.items.length || x.name.trim());
    if (!d.days.length) { toast('Füge mindestens einen Trainingstag hinzu.'); return; }
    d.days.forEach(x => x.items.forEach(it => { it.sets = Math.max(1, parseInt(it.sets) || 3); }));
    if (d.id) S.plans = S.plans.map(p => p.id === d.id ? d : p);
    else { d.id = 'u_' + uid(); S.plans.push(d); }
    if (!getPlan(S.settings.planId)) S.settings.planId = d.id;
    save(); toast('Plan gespeichert ✓');
    stack = [{ v: 'plan', id: d.id }]; render(); window.scrollTo(0, 0);
  },

  exCat: el => { exCat = el.dataset.c; render(true); },
  pickCat: el => {
    pickCat = el.dataset.c;
    $('#pickchips').innerHTML = chipsHTML(pickCat, 'pickCat');
    $('#picklist').innerHTML = exListHTML(pickQ, pickCat, 'pick');
  },
  pick: el => { const cb = pickCb; pickCb = null; closeSheet(); if (cb) cb(el.dataset.id); },
  closeSheet: () => { pickCb = null; closeSheet(); },
  sheetOpt: el => { const fn = sheetFns[+el.dataset.k]; closeSheet(); fn && fn(); },
  newCustomEx: () => {
    const cb = pickCb;
    customExForm();
    pickCb = cb;
    setTimeout(() => $('#cxName')?.focus(), 250);
  },
  saveCustomEx: () => {
    const name = $('#cxName').value.trim();
    if (!name) { toast('Bitte einen Namen eingeben.'); return; }
    const note = $('#cxNote').value.trim();
    const ex = { id: 'c_' + uid(), custom: true, name, cat: $('#cxCat').value, equip: $('#cxEq').value.trim(),
      p: [$('#cxMus').value], s: [], steps: note ? [note] : [], tips: [], errors: [] };
    S.customExercises.push(ex); save();
    const cb = pickCb; pickCb = null; closeSheet();
    toast('Übung angelegt ✓');
    if (cb) cb(ex.id); else render(true);
  },
  deleteCustomEx: el => {
    if (!confirm('Diese eigene Übung löschen? Bereits gespeicherte Trainings bleiben erhalten.')) return;
    S.customExercises = S.customExercises.filter(e => e.id !== el.dataset.id); save(); back();
  },

  repeatWorkout: el => {
    const w = S.workouts.find(x => x.id === el.dataset.id);
    startWorkout({ name: w.name, planId: w.planId, day: w.day, items: w.entries.map(en => ({ ex: en.ex, sets: en.sets.length })) });
  },
  deleteWorkout: el => {
    if (!confirm('Dieses Training endgültig löschen?')) return;
    S.workouts = S.workouts.filter(w => w.id !== el.dataset.id); save(); back(); toast('Training gelöscht');
  },
  exportData: () => exportData(),
  importData: () => $('#importFile').click(),
  wipe: () => {
    if (!confirm('Wirklich ALLE Daten löschen (Trainings, eigene Pläne und Übungen)? Das kann nicht rückgängig gemacht werden.')) return;
    if (!confirm('Bist du sicher? Erstelle vorher am besten ein Backup.')) return;
    S = defaults(); save(); stopRest(); setTab('train'); toast('Alle Daten gelöscht');
  },
};

/* ---------- Eingaben ---------- */
const I = {
  setW: el => { const ei = +el.dataset.e; S.active.entries[ei].sets[+el.dataset.s].w = el.value; save(); refreshPlaceholders(ei); },
  setR: el => { const ei = +el.dataset.e; S.active.entries[ei].sets[+el.dataset.s].r = el.value; save(); refreshPlaceholders(ei); },
  exSearch: el => { exQ = el.value; $('#exlist').innerHTML = exListHTML(exQ, exCat, 'openEx'); },
  pickSearch: el => { pickQ = el.value; $('#picklist').innerHTML = exListHTML(pickQ, pickCat, 'pick'); },
  pName: el => { cur().draft.name = el.value; },
  pDesc: el => { cur().draft.desc = el.value; },
  dName: el => { cur().draft.days[+el.dataset.d].name = el.value; },
  itSets: el => { cur().draft.days[+el.dataset.d].items[+el.dataset.k].sets = el.value; },
  itReps: el => { cur().draft.days[+el.dataset.d].items[+el.dataset.k].reps = el.value; },
  setRest: el => { S.settings.rest = +el.value; save(); toast('Gespeichert ✓'); },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el) return;
  const fn = A[el.dataset.a];
  if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener('input', e => {
  const el = e.target.closest('[data-i]');
  if (el && I[el.dataset.i]) I[el.dataset.i](el, e);
});
// Enter im kg-Feld springt ins Wdh.-Feld
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const el = e.target;
  if (el.dataset && el.dataset.i === 'setW') { e.preventDefault(); el.nextElementSibling?.focus(); }
  else if (el.dataset && el.dataset.i === 'setR') { e.preventDefault(); el.blur(); }
});
$('#importFile').addEventListener('change', e => { const f = e.target.files[0]; if (f) importFile(f); e.target.value = ''; });

setInterval(() => {
  const el = $('#elapsed');
  if (el && S.active) el.textContent = fmtElapsed(Date.now() - S.active.start);
  if (rest) renderRest();
}, 1000);

if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // Wenn eine neue Version installiert wurde, die Seite einmal neu laden, damit sie sofort sichtbar ist.
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true; location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
      // Auf dem iPhone bleibt die App oft im Hintergrund offen – beim Zurückholen nach Updates suchen.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    }).catch(() => {});
  });
}

render();
