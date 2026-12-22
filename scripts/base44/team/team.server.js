// Team orders: a manager picks the club's articles, shares one link, and every player fills in their own size, name and number.
// Two secrets per order: the join link only shows the articles, the manage link shows the answers. Both live after the # in the
// address, so they never reach a server log. Only hashes are stored. Nothing here places an order or takes a payment.
const enc = new TextEncoder();
export const LIMITS = { items: 8, entries: 60, ordersPerHour: 10, entriesPerHour: 80, body: 24000 };
export class TeamError extends Error { constructor(code, status = 400) { super(code); this.status = status; } }
const hex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
export const hash = async text => hex(await crypto.subtle.digest('SHA-256', enc.encode(text)));
const secret = () => hex(crypto.getRandomValues(new Uint8Array(16)));
const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const text = (value, max, required) => {
  const clean = typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, ' ').replace(/\s+/g, ' ').trim() : '';
  if (clean.length > max || (required && !clean)) throw new TeamError('invalid_text');
  return clean;
};
const list = (value, max) => { if (!Array.isArray(value) || value.length > max) throw new TeamError('invalid_list'); return value; };
const itemKeys = value => {
  const keys = list(value, LIMITS.items).map(k => text(k, 220, true));
  if (!keys.length || new Set(keys).size !== keys.length) throw new TeamError('invalid_items');
  return keys;
};
const day = (value, now) => {
  if (!value) return '';
  if (!/^\d{4}-\d\d-\d\d$/.test(value) || Number.isNaN(Date.parse(value))) throw new TeamError('invalid_deadline');
  const ahead = Date.parse(value) - now.getTime();
  if (ahead < -86400000 || ahead > 366 * 86400000) throw new TeamError('invalid_deadline');
  return value;
};
const people = value => [...new Set(list(value ?? [], LIMITS.entries).map(n => text(n, 40)).filter(Boolean))];

export function createTeams({ orders, entries, now = () => new Date(), address = '' }) {
  const bucket = kind => hash([kind, address || 'unknown', now().toISOString().slice(0, 13)].join('|'));
  const room = async (table, kind, max) => {
    const id = await bucket(kind);
    if ((await table.filter({ bucket: id }, '-created_date', max, 0, ['id'])).length >= max) throw new TeamError('too_many', 429);
    return id;
  };
  // Answers are kept until sixty days after the deadline, or ninety days without one.
  const expiry = deadline => new Date((deadline ? Date.parse(deadline) + 60 * 86400000 : now().getTime() + 90 * 86400000)).toISOString();
  const over = order => !!order.closed || (!!order.deadline && now().toISOString().slice(0, 10) > order.deadline);
  // Lists past their date go for good: when a list is made, and when a link is not found, which the night watch tries every night.
  async function purge() {
    try { for (const old of await orders.filter({ expires_at: { $lt: now().toISOString() } }, 'expires_at', 10)) if (Date.parse(old.expires_at) < now().getTime()) await wipe(old); } catch { /* Next time. */ }
  }
  async function open(body, kind) {
    if (typeof body.id !== 'string' || !/^[a-zA-Z0-9_-]{8,60}$/.test(body.id) || typeof body.token !== 'string' || !/^[a-f0-9]{32}$/.test(body.token)) throw new TeamError('not_found', 404);
    let order; try { order = await orders.get(body.id); } catch (e) { if (e?.status && e.status !== 404) throw e; }
    if (!order || !same(await hash(body.token), order[kind + '_hash']) || Date.parse(order.expires_at) < now().getTime()) { await purge(); throw new TeamError('not_found', 404); }
    return order;
  }
  const answers = order => entries.filter({ order_id: order.id }, 'created_date', LIMITS.entries + 5);
  const shared = order => ({ club: order.club, title: order.title, deadline: order.deadline || '', items: order.items, closed: over(order) });
  async function wipe(order) {
    for (const entry of await answers(order)) await entries.delete(entry.id);
    await orders.delete(order.id);
  }
  function answer(body, order) {
    const lines = list(body.lines, LIMITS.items).map(line => {
      if (!order.items.includes(line?.k) || !Number.isInteger(line.q) || line.q < 0 || line.q > 9) throw new TeamError('invalid_line');
      const chosen = Object.entries(line.o && typeof line.o === 'object' && !Array.isArray(line.o) ? line.o : {});
      if (chosen.length > 8) throw new TeamError('invalid_line');
      return { k: line.k, q: line.q, o: Object.fromEntries(chosen.map(([label, value]) => [text(label, 60, true), text(value, 90, true)])) };
    });
    if (new Set(lines.map(l => l.k)).size !== lines.length) throw new TeamError('invalid_line');
    const number = text(body.number, 3); if (number && !/^\d{1,3}$/.test(number)) throw new TeamError('invalid_number');
    return { name: text(body.name, 40, true), print: text(body.print, 20), number, lines };
  }
  const mine = async (order, body) => {
    if (typeof body.entry !== 'string' || typeof body.edit !== 'string' || !/^[a-f0-9]{32}$/.test(body.edit)) throw new TeamError('not_found', 404);
    const entry = (await answers(order)).find(e => e.id === body.entry);
    if (!entry || !same(await hash(body.edit), entry.edit_hash)) throw new TeamError('not_found', 404);
    return entry;
  };
  const visible = e => ({ id: e.id, name: e.name, print: e.print || '', number: e.number || '', lines: e.lines, at: e.updated_date || e.created_date });

  const actions = {
    async create(body) {
      const order = { club: text(body.club, 60, true), title: text(body.title, 60), items: itemKeys(body.items), deadline: day(body.deadline, now()), expected: people(body.expected), closed: false };
      const id = await room(orders, 'order', LIMITS.ordersPerHour), join = secret(), manage = secret();
      const made = await orders.create({ ...order, bucket: id, join_hash: await hash(join), manage_hash: await hash(manage), expires_at: expiry(order.deadline) });
      await purge();
      return { id: made.id, join, manage };
    },
    async join(body) {
      const order = await open(body, 'join'), all = await answers(order);
      const result = { ...shared(order), count: all.length };
      if (body.entry) { try { result.mine = visible(await mine(order, body)); } catch { /* The manager removed it: start again. */ } }
      // Numbers only, never names: enough to avoid two players with the same number.
      result.taken = all.filter(e => e.number && e.id !== result.mine?.id).map(e => e.number);
      return result;
    },
    async save(body) {
      const order = await open(body, 'join'); if (over(order)) throw new TeamError('closed', 409);
      const value = answer(body, order);
      if (body.entry) { const entry = await mine(order, body); await entries.update(entry.id, value); return { entry: entry.id, edit: body.edit }; }
      const id = await room(entries, 'entry', LIMITS.entriesPerHour);
      if ((await answers(order)).length >= LIMITS.entries) throw new TeamError('full', 409);
      const edit = secret(), made = await entries.create({ ...value, order_id: order.id, bucket: id, edit_hash: await hash(edit), expires_at: order.expires_at });
      return { entry: made.id, edit };
    },
    async manage(body) {
      const order = await open(body, 'manage');
      return { ...shared(order), stopped: !!order.closed, expected: order.expected || [], entries: (await answers(order)).map(visible), until: order.expires_at };
    },
    async change(body) {
      const order = await open(body, 'manage'), patch = {};
      if ('closed' in body) patch.closed = body.closed === true;
      if ('expected' in body) patch.expected = people(body.expected);
      if ('deadline' in body) { patch.deadline = day(body.deadline, now()); patch.expires_at = expiry(patch.deadline); }
      await orders.update(order.id, patch); return { ok: true };
    },
    async remove(body) {
      const order = await open(body, 'manage'), entry = (await answers(order)).find(e => e.id === body.entry);
      if (!entry) throw new TeamError('not_found', 404);
      await entries.delete(entry.id); return { ok: true };
    },
    async wipe(body) { if (body.confirmed !== true) throw new TeamError('not_confirmed'); await wipe(await open(body, 'manage')); return { ok: true }; },
  };
  return body => { if (!body || typeof body !== 'object' || !Object.hasOwn(actions, body.action)) throw new TeamError('unknown_action'); return actions[body.action](body); };
}

const ORIGINS = new Set(['https://sskeurope.com', 'https://www.sskeurope.com', 'https://ssk-europe-website-f48a1ecd.base44.app']);
export async function teamResponse(request, getBase44) {
  const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
  try {
    const origin = request.headers.get('origin');
    if (!ORIGINS.has(origin) && origin !== new URL(request.url).origin) return reply({ error: 'origin_denied' }, 403);
    if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'invalid_request' }, 400);
    const reader = request.body?.getReader(); if (!reader) return reply({ error: 'invalid_request' }, 400);
    const decoder = new TextDecoder(); let raw = '', size = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > LIMITS.body) { await reader.cancel(); return reply({ error: 'too_large' }, 413); } raw += decoder.decode(value, { stream: true }); }
    let body; try { body = JSON.parse(raw + decoder.decode()); } catch { return reply({ error: 'invalid_request' }, 400); }
    // The tables only open for the service role; every action above asks for the matching secret first.
    const { TeamOrder, TeamEntry } = getBase44().asServiceRole.entities;
    return reply(await createTeams({ orders: TeamOrder, entries: TeamEntry, address: request.headers.get('cf-connecting-ip') || '' })(body));
  } catch (error) {
    if (error instanceof TeamError) return reply({ error: error.message }, error.status);
    console.error('team', error?.name, error?.status); return reply({ error: 'unavailable' }, 503);
  }
}
