// Shared by the offline app and Node's test runner.
(function (root) {
  'use strict';
  const places = ['Fridge', 'Pantry', 'Freezer'];
  const units = ['pcs', 'g', 'ml', 'packs', 'bunches', 'cups'];
  const empty = () => ({ version: 1, batches: [], meals: [], log: [] });
  const requireValue = (ok, message) => { if (!ok) throw new Error(message); };
  const integer = n => Number.isSafeInteger(n) && n >= 0 && n <= 10000000;
  const label = s => typeof s === 'string' && s.trim() && s.length <= 64;
  const validId = s => typeof s === 'string' && /^[a-z0-9_-]{1,48}$/i.test(s);
  const unique = ids => ids.length === new Set(ids).size;
  const iso = ms => new Date(ms).toISOString().slice(0, 10);
  function day(date) {
    const ms = Date.parse(date + 'T00:00:00Z');
    requireValue(typeof date === 'string' && /^\d{4}-\d\d-\d\d$/.test(date)
      && Number.isFinite(ms) && iso(ms) === date, 'Enter a real calendar date.');
    return ms / 86400000;
  }
  const offset = (date, days) => iso((day(date) + days) * 86400000);
  function money(text) {
    const raw = String(text).trim() || '0';
    requireValue(/^\d+(\.\d{1,2})?$/.test(raw), 'Use rupees with up to two decimal places.');
    const result = Math.round(Number(raw) * 100);
    requireValue(integer(result), 'Enter an amount up to ₹1,00,000.');
    return result;
  }

  function validate(state) {
    const fail = 'Invalid UseFirst backup or item.';
    requireValue(state && state.version === 1, fail);
    requireValue(state.demo === undefined || typeof state.demo === 'boolean', fail);
    const { batches, meals, log } = state;
    for (const list of [batches, meals, log]) {
      requireValue(Array.isArray(list) && list.length <= 10000, fail);
      for (const item of list) {
        requireValue(item && validId(item.id) && label(item.name), fail);
        day(item.date);
      }
      requireValue(unique(list.map(i => i.id)), fail);
    }
    const active = new Set(batches.map(b => b.id));
    for (const b of [...batches, ...log]) {
      requireValue(places.includes(b.place) && units.includes(b.unit), fail);
      requireValue(integer(b.qty) && b.qty > 0, 'Use a positive whole quantity.');
      requireValue(integer(b.cost), 'Check the batch value.');
    }
    for (const m of meals) {
      requireValue(Array.isArray(m.ids) && m.ids.length && unique(m.ids)
        && m.ids.every(id => active.has(id)), 'Select available ingredients.');
    }
    for (const event of log) requireValue(['Used', 'Wasted'].includes(event.kind), fail);
    return state;
  }

  // All updates return fresh state. No writes occur when a rule fails.
  function change(state, action) {
    const next = structuredClone(state);
    const index = next.batches.findIndex(b => b.id === action.id);
    const batch = next.batches[index];
    switch (action.type) {
      case 'save':
        if (batch) next.batches[index] = action.item;
        else next.batches.push(action.item);
        break;
      case 'plan':
        next.meals.push(action.item);
        break;
      case 'unplan':
        next.meals = next.meals.filter(m => m.id !== action.id);
        break;
      case 'log': {
        const { qty, kind, date, eventId } = action;
        requireValue(batch && integer(qty) && qty > 0 && qty <= batch.qty,
          'Choose a whole amount within the remaining quantity.');
        const cost = Math.round(batch.cost * qty / batch.qty);
        next.log.unshift({ ...batch, id: eventId, qty, cost, date, kind });
        batch.cost -= cost;
        batch.qty -= qty;
        break;
      }
      case 'remove':
        requireValue(batch, 'Batch no longer exists.');
        batch.qty = 0;
        break;
      default: throw new Error('Unknown pantry action.');
    }
    if (batch && batch.qty === 0) {
      next.batches.splice(index, 1);
      for (const m of next.meals) m.ids = m.ids.filter(id => id !== action.id);
      next.meals = next.meals.filter(m => m.ids.length);
    }
    return validate(next);
  }

  function queue(state, today) {
    const now = day(today);
    return state.batches.map(b => ({ ...b, days: day(b.date) - now }))
      .sort((a, b) => a.days - b.days || a.name.localeCompare(b.name));
  }
  function report(state, today) {
    const end = day(today);
    const recent = state.log.filter(e => day(e.date) >= end - 6 && day(e.date) <= end);
    const sum = kind => recent.filter(e => e.kind === kind).reduce((n, e) => n + e.cost, 0);
    return { used: sum('Used'), wasted: sum('Wasted'), entries: recent.length };
  }
  const api = { places, units, empty, day, offset, money, validate, change, queue, report };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Pantry = api;
})(globalThis);
