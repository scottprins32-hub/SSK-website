import assert from 'node:assert/strict';
import test from 'node:test';
import { createTeams, teamResponse, LIMITS } from '../base44/team/team.server.js';
function table() {
  let n = 0; const rows = new Map(), is = (row, q) => Object.entries(q).every(([k, v]) => v && typeof v === 'object' ? row[k] < v.$lt : row[k] === v);
  return { rows, get: async id => { if (!rows.has(id)) throw Object.assign(Error('x'), { status: 404 }); return structuredClone(rows.get(id)); }, create: async d => { const row = { ...structuredClone(d), id: 'row_' + String(++n).padStart(6, '0'), created_date: String(n) }; rows.set(row.id, row); return structuredClone(row); },
    update: async (id, d) => Object.assign(rows.get(id), structuredClone(d)), delete: async id => rows.delete(id), filter: async (q, _s, max = 50) => [...rows.values()].filter(r => is(r, q)).slice(0, max).map(r => structuredClone(r)) };
}
const setup = (date = '2026-12-22T12:00:00Z') => { const orders = table(), entries = table(), clock = { now: new Date(date) }; return { orders, entries, clock, team: (address = '1') => createTeams({ orders, entries, address, now: () => clock.now }) }; };
const order = { action: 'create', club: 'Twins', title: 'Senioren 1', items: ['Shirt', 'Pet'], deadline: '2027-01-10', expected: ['Sam', 'Robin'] };
const line = (k = 'Shirt', o = { Maat: 'M' }) => ({ k, q: 1, o });
const code = (promise, wanted) => assert.rejects(async () => promise(), e => e.message === wanted);

test('one link collects the team, and only the manager sees the answers', async () => {
  const s = setup(), run = s.team(), made = await run(order), join = { id: made.id, token: made.join }, manage = { id: made.id, token: made.manage };
  const saved = await run({ action: 'save', ...join, name: 'Sam', number: '7', lines: [line()] });
  const other = await run({ action: 'join', ...join });
  assert.deepEqual(other.taken, ['7']); assert.equal(other.count, 1); assert.ok(!JSON.stringify(other).includes('Sam')); assert.ok(!('expected' in other));
  assert.equal((await run({ action: 'join', ...join, entry: saved.entry, edit: saved.edit })).mine.name, 'Sam');
  const all = await run({ action: 'manage', ...manage }); assert.equal(all.entries[0].name, 'Sam'); assert.deepEqual(all.expected, ['Sam', 'Robin']);
  assert.ok(!JSON.stringify([...s.orders.rows.values()]).includes(made.manage)); assert.ok(!JSON.stringify(all).includes('hash'));
});
test('the wrong secret opens nothing', async () => {
  const s = setup(), run = s.team(), made = await run(order);
  await code(() => run({ action: 'manage', id: made.id, token: made.join }), 'not_found'); await code(() => run({ action: 'join', id: made.id, token: '0'.repeat(32) }), 'not_found'); await code(() => run({ action: 'manage', id: 'zzzzzzzzzz', token: made.manage }), 'not_found');
  const join = { id: made.id, token: made.join }, a = await run({ action: 'save', ...join, name: 'A', lines: [] }), b = await run({ action: 'save', ...join, name: 'B', lines: [] });
  await code(() => run({ action: 'save', ...join, entry: a.entry, edit: b.edit, name: 'Hack', lines: [] }), 'not_found');
  await code(() => run({ action: 'constructor' }), 'unknown_action');
  // An entry of another order cannot be reached with your own manage link.
  const two = await run(order); await code(() => run({ action: 'remove', id: two.id, token: two.manage, entry: a.entry }), 'not_found');
});
test('a player changes the own answer until it closes', async () => {
  const s = setup(), run = s.team(), made = await run(order), join = { id: made.id, token: made.join }, a = await run({ action: 'save', ...join, name: 'Sam', lines: [line()] });
  await run({ action: 'save', ...join, ...a, name: 'Sam', lines: [line('Shirt', { Maat: 'XL' })] }); assert.equal(s.entries.rows.size, 1); assert.equal([...s.entries.rows.values()][0].lines[0].o.Maat, 'XL');
  await run({ action: 'change', id: made.id, token: made.manage, closed: true }); await code(() => run({ action: 'save', ...join, name: 'Laat', lines: [] }), 'closed');
  await run({ action: 'change', id: made.id, token: made.manage, closed: false }); await run({ action: 'save', ...join, name: 'Toch', lines: [] });
  s.clock.now = new Date('2027-01-11T09:00:00Z'); await code(() => run({ action: 'save', ...join, name: 'Te laat', lines: [] }), 'closed');
});
test('rubbish is refused', async () => {
  const s = setup(), run = s.team(), made = await run(order), save = x => run({ action: 'save', id: made.id, token: made.join, name: 'Sam', lines: [], ...x });
  await code(() => save({ name: '' }), 'invalid_text'); await code(() => save({ name: 'x'.repeat(41) }), 'invalid_text'); await code(() => save({ number: '7a' }), 'invalid_number');
  await code(() => save({ lines: [line('Iets anders')] }), 'invalid_line'); await code(() => save({ lines: [{ ...line(), q: 10 }] }), 'invalid_line'); await code(() => save({ lines: [line(), line()] }), 'invalid_line'); await code(() => save({ lines: 'x' }), 'invalid_list');
  await code(() => run({ ...order, items: [] }), 'invalid_items'); await code(() => run({ ...order, deadline: '2020-01-01' }), 'invalid_deadline'); await code(() => run({ ...order, items: Array(9).fill(0).map(String) }), 'invalid_list');
});
test('limits hold per visitor and per order, and expired orders disappear with their answers', async () => {
  const s = setup(), run = s.team('a'); for (let i = 0; i < LIMITS.ordersPerHour; i++) await run(order); await code(() => run(order), 'too_many');
  const made = await s.team('b')(order), join = { id: made.id, token: made.join };
  for (let i = 0; i < LIMITS.entries; i++) await s.team('p' + i)({ action: 'save', ...join, name: 'P' + i, lines: [] }); await code(() => s.team('z')({ action: 'save', ...join, name: 'Z', lines: [] }), 'full');
  await s.team('b')({ action: 'wipe', id: made.id, token: made.manage, confirmed: true }); assert.equal(s.entries.rows.size, 0);
  const old = await s.team('c')(order); await s.team('c')({ action: 'save', id: old.id, token: old.join, name: 'Oud', lines: [] }); s.clock.now = new Date('2027-05-01T12:00:00Z');
  await code(() => s.team('c')({ action: 'manage', id: old.id, token: old.manage }), 'not_found'); for (let i = 0; i < 6; i++) await s.team('d')({ ...order, deadline: '' }); assert.equal(s.entries.rows.size, 0); assert.ok(!s.orders.rows.has(old.id));
});
test('only the own site may call it, with a small JSON body', async () => {
  const orders = table(), entries = table(), base = () => ({ asServiceRole: { entities: { TeamOrder: orders, TeamEntry: entries } } }), send = (headers, body) => teamResponse(new Request('https://sskeurope.com/api/team', { method: 'POST', headers, body }), base), good = { origin: 'https://sskeurope.com', 'content-type': 'application/json' };
  assert.equal((await send({ ...good, origin: 'https://evil.example' }, '{}')).status, 403); assert.equal((await send({ 'content-type': 'application/json' }, '{}')).status, 403); assert.equal((await send({ ...good, 'content-type': 'text/plain' }, '{}')).status, 400);
  assert.equal((await send(good, 'x'.repeat(30000))).status, 413); assert.equal((await send(good, '{')).status, 400); assert.equal((await send(good, JSON.stringify({ ...order, deadline: '' }))).status, 200);
});
test('a list past its date is wiped, also when only an unknown link is opened', async () => {
  const s = setup(), run = s.team(), made = await run(order); await run({ action: 'save', id: made.id, token: made.join, name: 'Sam', lines: [line()] });
  s.clock.now = new Date('2027-03-12T12:00:00Z'); await code(() => s.team('9')({ action: 'join', id: '0'.repeat(24), token: '0'.repeat(32) }), 'not_found');
  assert.equal(s.orders.rows.size, 0); assert.equal(s.entries.rows.size, 0);
});
