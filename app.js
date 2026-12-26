'use strict';

const P = Pantry;
const $ = id => document.getElementById(id);
const key = 'usefirst-v1';
const uid = () => crypto.randomUUID();
const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const rupees = n => '₹' + (n / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const stamp = (date, opts = { day: 'numeric', month: 'short' }) =>
  new Date(date + 'T00:00:00Z').toLocaleDateString('en-IN', { timeZone: 'UTC', ...opts });
const safe = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const when = n => n < 0 ? 'Past target' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n + ' days';
const act = (action, text, cls = 'soft', id = '') =>
  `<button type="button" class="${cls}" data-act="${action}" data-id="${id}">${text}</button>`;
const itemLabel = b => safe(b.name) + ' · ' + b.qty + ' ' + b.unit;

function sample() {
  const at = n => P.offset(today(), n);
  const batches = [
    ['Baby spinach', 150, 'g', 45, 'Fridge', 0],
    ['Tomatoes', 4, 'pcs', 32, 'Pantry', 1],
    ['Fresh curd', 300, 'g', 48, 'Fridge', 2],
    ['Sourdough bread', 6, 'pcs', 90, 'Freezer', 4],
    ['Carrots', 5, 'pcs', 40, 'Fridge', 6],
    ['Apples', 3, 'pcs', 84, 'Fridge', 8],
    ['Brown rice', 800, 'g', 96, 'Pantry', 30]
  ].map(([name, qty, unit, cost, place, days], i) =>
    ({ id: 'b' + i, name, qty, unit, cost: cost * 100, place, date: at(days) }));
  const meals = [
    { id: 'm1', name: 'Palak rice', ids: ['b0','b6'], date: at(0) },
    { id: 'm2', name: 'Tomato toast', ids: ['b1','b3'], date: at(1) }
  ];
  const log = ['Paneer','Carrots','Apples','Fresh curd'].map((name, i) => ({
    id: 'e' + i, name, place: 'Fridge', qty: [250, 2, 3, 100][i], unit: ['g','pcs','pcs','g'][i],
    cost: [12500, 1800, 8100, 1600][i], kind: i === 1 ? 'Wasted' : 'Used', date: at(-i)
  }));
  return { version: 1, batches, meals, log, demo: true };
}

let state, previous, timer, view = 'Kitchen', filter = 'All', blocked = false, unsaved = false;
try {
  const data = localStorage.getItem(key);
  state = data ? P.validate(JSON.parse(data)) : sample();
} catch {
  state = sample();
  blocked = true;
}
function notice(text, undo = false) {
  clearTimeout(timer);
  $('toast').innerHTML = safe(text) + (undo ? act('undo', 'Undo', '') : '') + act('hide', 'Close', '');
  $('toast').hidden = false;
  timer = setTimeout(() => $('toast').hidden = true, 7500);
}
function commit(next, message, undo = true) {
  P.validate(next);
  if (undo) previous = state;
  state = next;
  try {
    if (blocked) throw new Error();
    localStorage.setItem(key, JSON.stringify(state));
    unsaved = false;
  } catch {
    unsaved = true;
    message += ' Session only. Export a backup before closing.';
  }
  $('modal').close();
  render();
  notice(message, undo);
}

function mealCard(m, detailed = false) {
  const food = m.ids.map(id => state.batches.find(b => b.id === id));
  const late = food.some(b => b.date < m.date);
  const date = m.date === today() ? 'Today' : stamp(m.date, { weekday:'short', day:'numeric', month:'short' });
  return `<article class="meal"><div class="eyebrow">${date}</div>
    <div class="mealHead"><b>${safe(m.name)}</b>${detailed ? act('unplan','Remove','soft',m.id) : ''}</div>
    <p>${food.map(b => safe(b.name)).join(' · ')}</p>
    ${late ? '<small class="danger">A target date falls before this meal.</small>' : ''}
    ${detailed ? food.map(b => '<div class="mealHead"><small>' + itemLabel(b) + ' · ' + stamp(b.date) + '</small>' + act('log','Log','link',b.id) + '</div>').join('') : ''}</article>`;
}

function renderList() {
  const search = $('query').value.trim().toLowerCase();
  const meals = [...state.meals].sort((a,b) => a.date.localeCompare(b.date));
  const all = P.queue(state, today());
  const kitchen = view === 'Kitchen';
  const data = kitchen ? all : view === 'Meals' ? meals : state.log;
  const matching = data.filter(b => b.name.toLowerCase().includes(search)
    && (!kitchen || filter === 'All' || (filter === 'Due soon' ? b.days <= 2 : b.place === filter)));
  $('filters').innerHTML = kitchen ? ['All','Due soon', ...P.places].map(place =>
    `<button class="${filter === place ? 'on' : ''}" aria-pressed="${filter === place}" data-filter="${place}">${place}</button>`).join('') : '';
  $('list').innerHTML = matching.map(b => {
    if (view === 'Meals') return mealCard(b, true);
    const tag = kitchen ? when(b.days) : b.kind;
    const color = kitchen ? (b.days <= 0 ? 'now' : b.days <= 2 ? 'soon' : '') : b.kind === 'Wasted' ? 'now' : '';
    const info = '<span class="art">' + artwork(b.name) + '</span><span><b>' + safe(b.name)
      + '</b><small>' + b.qty + ' ' + b.unit + ' · ' + b.place + ' · ' + rupees(b.cost) + '</small></span>';
    return `<article class="item">
      ${kitchen ? '<button class="info" data-act="edit" data-id="' + b.id + '" aria-label="Edit ' + safe(b.name) + '">' + info + '</button>' : '<div class="info">' + info + '</div>'}
      <div class="when"><span class="badge ${color}">${tag}</span><small>${stamp(b.date)}</small></div>
      ${kitchen ? act('log', 'Log', 'soft', b.id) : ''}</article>`;
  }).join('') || '<div class="empty">' + (search || filter !== 'All' ? 'No matches. Try another search or filter.' :
    kitchen ? 'Your kitchen is empty.<br>' + act('add','Add your first batch') :
      view === 'Meals' ? 'Plan a meal from your groceries.' : 'Log a portion as used or wasted to start your history.') + '</div>';
  const report = P.report(state, today());
  const total = report.used + report.wasted;
  const recent = meals.filter(m => m.date >= today()).slice(0, 2);
  $('side').innerHTML = `<section><div class="row"><h3>Next meals</h3>${act('meals','View all','link')}</div>
    ${recent.map(m => mealCard(m)).join('') || '<p class="hint">No meals planned. Pick a few ingredients to get started.</p>'}</section>
    <section><div class="row"><h3>Last 7 days</h3>${act('history','History','link')}</div>
    <div class="stats"><div><small>Used</small><strong>${rupees(report.used)}</strong></div>
    <div><small>Wasted</small><strong>${rupees(report.wasted)}</strong></div></div>
    <div class="track"><i style="width:${total ? 100 * report.used / total : 0}%"></i><i style="width:${total ? 100 * report.wasted / total : 0}%"></i></div>
    <small>Purchase value of ${report.entries} logged portions.</small></section>`;
}
function render() {
  const all = P.queue(state, today());
  const soon = all.filter(b => b.days <= 2);
  const n = soon.length;
  $('date').textContent = stamp(today(), { weekday: 'long', day: 'numeric', month: 'long' });
  $('sample').innerHTML = (blocked || unsaved ? '<strong>Session only. Export a backup before closing.</strong>' : '') +
    (state.demo ? '<strong>Sample kitchen</strong>' + act('reset','Start my kitchen','link') : '');
  $('headline').textContent = n ? n + (n === 1 ? ' batch to check' : ' batches to check') :
    all.length ? 'You’re all caught up' : 'What’s in your kitchen?';
  $('intro').textContent = n ? 'Due by ' + stamp(P.offset(today(), 2)) + ' · ' + rupees(soon.reduce((s,b) => s + b.cost,0)) + ' of groceries to review.' :
    all.length ? 'Your next target date is ' + stamp(all[0].date) + '.' : 'Add a batch and set a reminder date.';
  const main = $('hero').querySelector('button');
  main.dataset.act = all.length ? 'plan' : 'add';
  main.innerHTML = (all.length ? 'Plan a meal' : 'Add food') + ' <span>↗</span>';
  document.querySelectorAll('[data-nav]').forEach(el => {
    if (el.dataset.nav === view) el.setAttribute('aria-current','page');
    else el.removeAttribute('aria-current');
  });
  const title = { Kitchen:'My groceries', Meals:'Meal plans', History:'Kitchen history' }[view];
  $('listTitle').textContent = title;
  $('query').placeholder = 'Search ' + (view === 'Kitchen' ? 'groceries' : view.toLowerCase());
  $('query').setAttribute('aria-label', $('query').placeholder);
  renderList();
}
function navigate(name) {
  view = name;
  filter = 'All';
  $('query').value = '';
  render();
}
function modal(title, html, buttons, submit) {
  $('toast').hidden = true;
  $('dialogTitle').textContent = title;
  $('fields').innerHTML = html;
  $('actions').innerHTML = buttons;
  $('error').textContent = '';
  $('form').onsubmit = async e => {
    e.preventDefault();
    const data = new FormData(e.target);
    try { await submit(data); } catch (error) { $('error').textContent = error.message; }
  };
  $('modal').showModal();
}
const options = (values, selected) => values.map(v =>
  '<option' + (v === selected ? ' selected' : '') + '>' + v + '</option>').join('');
const submit = label => '<button class="green" type="submit">' + label + '</button>';
const dateField = (label, date) => '<label>' + label + '<input name="date" type="date" required value="' + date + '"></label>';
function editor(b) {
  modal(b ? 'Edit batch' : 'Add food', `
    <label>Food name<input name="name" required maxlength="64" placeholder="e.g. Green beans" value="${safe(b?.name || '')}"></label>
    <div class="pair"><label>Quantity<input type="number" min="1" max="10000000" required name="qty" value="${b?.qty ?? 1}"></label>
    <label>Unit<select name="unit">${options(P.units, b?.unit)}</select></label></div>
    <div class="pair"><label>Storage<select name="place">${options(P.places, b?.place)}</select></label>
    <label>Batch value (₹)<input inputmode="decimal" name="cost" placeholder="Optional" value="${b ? b.cost / 100 : ''}"></label></div>
    ${dateField('Target date', b?.date || P.offset(today(), 3))}
    <p class="hint">Enter the total price of the remaining quantity. Use grams or ml for smaller portions.</p>`,
    (b ? act('remove','Remove','danger',b.id) : '') + submit('Save batch'), d => {
      const item = { id:b?.id || uid(), name:d.get('name').trim(), date:d.get('date'),
        place:d.get('place'), unit:d.get('unit'), qty:Number(d.get('qty')), cost:P.money(d.get('cost')) };
      const next = P.change(state, { type:'save', id:b?.id, item });
      navigate('Kitchen');
      commit(next, 'Batch saved');
    });
}
function plan() {
  if (!state.batches.length) return editor();
  const choices = P.queue(state,today()).map(b =>
    `<label class="choice"><input type="checkbox" name="ids" value="${b.id}">${itemLabel(b)} · ${stamp(b.date)}</label>`).join('');
  modal('Plan a meal', `<label>Meal name<input name="name" required maxlength="64" placeholder="e.g. Vegetable pulao"></label>
    ${dateField('Meal date',today())}<fieldset><legend>Ingredients</legend>${choices}</fieldset>
    <p class="hint">Planning keeps quantities unchanged. Log portions after cooking.</p>`, submit('Save plan'), d => {
      const item = { id:uid(), name:d.get('name').trim(), date:d.get('date'), ids:d.getAll('ids') };
      const next = P.change(state, { type:'plan', item });
      navigate('Meals');
      commit(next, 'Meal planned');
    });
}
function logPortion(b) {
  modal('Log a portion', `<p class="hint">${itemLabel(b)} available · ${rupees(b.cost)}</p>
    <label>What happened?<select name="kind">${options(['Used','Wasted'])}</select></label>
    <label>Amount (${b.unit})<input name="qty" type="number" min="1" max="${b.qty}" required value="${b.qty}"></label>
    <p class="hint">Logging the full batch also clears it from linked meals.</p>`, submit('Log portion'), d => {
      const kind = d.get('kind');
      commit(P.change(state, { type:'log', kind, id:b.id, qty:Number(d.get('qty')), date:today(), eventId:uid() }),
        kind + ' ' + d.get('qty') + ' ' + b.unit + ' of ' + b.name);
    });
}
function settings() {
  modal('Kitchen data', `<p class="hint">Data stays in this browser. Export before changing device or clearing browser data.</p>
    <p class="hint">${act('export','Download backup')} ${act('sample','Load sample kitchen')}</p>
    <label>Restore a UseFirst backup<input name="file" type="file" accept=".json" required></label>
    <p class="hint">Restoring replaces this kitchen. Export your current data first.</p>`,
    act('reset','Clear kitchen','danger') + submit('Restore backup'), async d => {
      const file = d.get('file');
      if (file.size > 8000000) throw new Error('Choose a backup smaller than 8 MB.');
      const next = P.validate(JSON.parse(await file.text()));
      if (confirm('Replace your current kitchen with this backup?')) {
        navigate('Kitchen');
        commit(next,'Backup restored');
      }
    });
}
$('query').oninput = renderList;
document.addEventListener('click', e => {
  const button = e.target.closest('button');
  if (!button) return;
  const { nav, act: action, id, filter: category } = button.dataset;
  if (nav) return navigate(nav);
  if (category) { filter = category; renderList(); return; }
  const b = state.batches.find(item => item.id === id);
  switch (action) {
    case 'add': editor(); break;
    case 'edit': editor(b); break;
    case 'log': logPortion(b); break;
    case 'plan': plan(); break;
    case 'meals': navigate('Meals'); break;
    case 'history': navigate('History'); break;
    case 'settings': settings(); break;
    case 'close': $('modal').close(); break;
    case 'hide': $('toast').hidden = true; break;
    case 'undo': commit(previous, 'Change undone', false); break;
    case 'remove':
      if (confirm('Remove this batch without recording usage or waste?')) commit(P.change(state,{ type:'remove', id }), 'Batch removed');
      break;
    case 'unplan': commit(P.change(state,{ type:'unplan', id }), 'Meal removed'); break;
    case 'reset':
    case 'sample':
      if (confirm('Replace this kitchen, including its history?')) {
        navigate('Kitchen');
        commit(action === 'sample' ? sample() : P.empty(), 'Kitchen replaced');
      }
      break;
    case 'export': {
      const a = document.createElement('a');
      a.download = 'usefirst-backup-' + today() + '.json';
      a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type:'application/json' }));
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      break;
    }
  }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
render();
