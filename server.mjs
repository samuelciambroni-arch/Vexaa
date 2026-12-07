// Vexa.ai MCP server: Streamable HTTP (stateless), sem dependências. Rode: node server.mjs
import http from 'node:http';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const PAGE = join(dirname(fileURLToPath(import.meta.url)), 'index.html');

const PORT = +process.env.PORT || 8787;
const CAP = +process.env.VEXA_CAP || 600;                 // teto de Nexus por chamada
const DATA = process.env.VEXA_DATA || './vexa-data.json';
const DEFAULT_PLAN = process.env.VEXA_DEFAULT_PLAN || 'free';
const ORIGINS = (process.env.VEXA_ORIGINS || '').split(',').filter(Boolean);
const R = 2; // Nexus por segundo (bloco cheio)

// bal null = ilimitado. win/max = limite de segundos de vídeo por janela.
const PLANS = {
  free: { bal: 360,  win: 864e5,  max: 60,   watermark: true },   // 3 blocos de 1 min no total, 1 bloco/dia
  mid:  { bal: 2400, win: 6048e5, max: 1200, watermark: false },  // 20 min/semana
  pro:  { bal: null,                         watermark: false },  // ilimitado
};
const TEMPLATES = [
  ['pulse', 'Pulse', 124], ['ripple', 'Ripple', 90], ['orbit', 'Orbit', 100], ['grid', 'Grid', 132],
  ['waves', 'Waves', 78], ['lofi', 'Lo-fi', 72], ['glow', 'Glow', 110], ['drift', 'Drift', 96],
].map(([id, name, bpm]) => ({ id, name, aspect: '9:16', bpm }));

let db = existsSync(DATA) ? JSON.parse(readFileSync(DATA, 'utf8')) : {};
const save = () => writeFileSync(DATA, JSON.stringify(db));
const now = () => Date.now();
const recent = (arr, ms) => arr.filter(t => now() - t < ms);

function account(key) {
  if (!db[key]) {
    const plan = PLANS[DEFAULT_PLAN] ? DEFAULT_PLAN : 'free';
    db[key] = { plan, bal: PLANS[plan].bal, usage: [], calls: [], prev: [], last: null };
  }
  return db[key];
}

const blocks = L => {
  const r = [];
  for (let i = 0, l = L; l > 0; i++, l -= 60) {
    const s = Math.min(60, l), d = Math.min(i * 10, 50);
    r.push({ block: i + 1, seconds: s, discount_pct: d, nexus: Math.round(s * R * (1 - d / 100)) });
  }
  return r;
};
const total = L => blocks(L).reduce((a, b) => a + b.nexus, 0);
const ok = o => ({ content: [{ type: 'text', text: JSON.stringify(o, null, 2) }] });
const fail = m => ({ isError: true, content: [{ type: 'text', text: m }] });
const tpl = id => TEMPLATES.find(t => t.id === id);

// Proteções anti-loop compartilhadas por prévia e render.
function guard(a, tag, cost) {
  a.calls = recent(a.calls, 60000);
  if (a.calls.length >= 5) return 'Anti-loop: no máximo 5 chamadas cobradas por minuto. Pare e peça confirmação ao usuário antes de continuar.';
  if (a.last && a.last.tag === tag && now() - a.last.t < 10000) return 'Anti-loop: chamada idêntica bloqueada por 10 s. Não repita automaticamente.';
  if (cost > CAP) return `Acima do teto de ${CAP} Nexus por execução (custo: ${cost}).`;
  if (a.bal !== null && a.bal < cost) return `Saldo Nexus insuficiente (saldo ${a.bal}, custo ${cost}).`;
  return null;
}
function commit(a, tag, cost, secs) {
  if (a.bal !== null) a.bal -= cost;
  a.calls.push(now()); a.last = { tag, t: now() };
  if (secs) a.usage.push({ t: now(), s: secs });
}

const TOOLS = [
  { name: 'list_templates', description: 'Lista os formatos verticais (9:16) disponíveis.', inputSchema: { type: 'object', properties: {} } },
  { name: 'estimate_cost', description: 'Calcula o custo em Nexus por duração, com desconto a cada bloco de 60 s. Não cobra.',
    inputSchema: { type: 'object', properties: { duration_s: { type: 'integer', minimum: 1, maximum: 300 } }, required: ['duration_s'] } },
  { name: 'preview_clip', description: 'Gera uma prévia de 5 a 30 s. Cobra Nexus (2 por segundo). Máx. 6 por hora.',
    inputSchema: { type: 'object', properties: { template: { type: 'string' }, duration_s: { type: 'integer', minimum: 5, maximum: 30 } }, required: ['template'] } },
  { name: 'create_video', description: 'Gera o vídeo completo (10 a 300 s). Acima de 120 s exige confirm=true, depois de mostrar o custo ao usuário.',
    inputSchema: { type: 'object', properties: { template: { type: 'string' }, duration_s: { type: 'integer', minimum: 10, maximum: 300 }, confirm: { type: 'boolean' } }, required: ['template', 'duration_s'] } },
  { name: 'get_balance', description: 'Mostra plano, saldo Nexus e uso na janela do plano.', inputSchema: { type: 'object', properties: {} } },
];

const HANDLERS = {
  list_templates: () => ok(TEMPLATES),
  estimate_cost: (a, { duration_s }) => {
    if (!Number.isInteger(duration_s) || duration_s < 1 || duration_s > 300) return fail('duration_s deve ser inteiro entre 1 e 300.');
    const b = blocks(duration_s), t = total(duration_s);
    return ok({ blocks: b, total_nexus: t, saved_nexus: duration_s * R - t, rate_nexus_per_s: R });
  },
  preview_clip: (a, { template, duration_s = 15 }) => {
    if (!tpl(template)) return fail('Template inválido. Use list_templates.');
    if (!Number.isInteger(duration_s) || duration_s < 5 || duration_s > 30) return fail('Prévia: duration_s entre 5 e 30.');
    a.prev = recent(a.prev, 36e5);
    if (a.prev.length >= 6) return fail('Anti-loop: limite de 6 prévias por hora atingido.');
    const cost = duration_s * R, g = guard(a, `p/${template}/${duration_s}`, cost);
    if (g) return fail(g);
    commit(a, `p/${template}/${duration_s}`, cost); a.prev.push(now()); save();
    return ok({ job_id: randomUUID(), kind: 'preview', template, duration_s, charged_nexus: cost, balance: a.bal, watermark: PLANS[a.plan].watermark, status: 'simulated' });
  },
  create_video: (a, { template, duration_s, confirm }) => {
    if (!tpl(template)) return fail('Template inválido. Use list_templates.');
    if (!Number.isInteger(duration_s) || duration_s < 10 || duration_s > 300) return fail('duration_s deve ser inteiro entre 10 e 300.');
    const P = PLANS[a.plan];
    if (a.plan === 'free' && duration_s > 60) return fail('Plano Free gera 1 bloco de 1 min por vez.');
    if (P.win) {
      a.usage = a.usage.filter(u => now() - u.t < P.win);
      const used = a.usage.reduce((s, u) => s + u.s, 0);
      if (used + duration_s > P.max) return fail(`Limite do plano ${a.plan} atingido: ${used}/${P.max} s na janela atual.`);
    }
    const cost = total(duration_s);
    if (duration_s > 120 && confirm !== true) return fail(`Render longo (${duration_s} s, ${cost} Nexus). Mostre o custo ao usuário e chame de novo com confirm=true.`);
    const g = guard(a, `v/${template}/${duration_s}`, cost);
    if (g) return fail(g);
    commit(a, `v/${template}/${duration_s}`, cost, duration_s); save();
    return ok({ job_id: randomUUID(), kind: 'video', template, duration_s, charged_nexus: cost, blocks: blocks(duration_s), balance: a.bal, watermark: P.watermark, status: 'simulated' });
  },
  get_balance: a => {
    const P = PLANS[a.plan], used = P.win ? a.usage.filter(u => now() - u.t < P.win).reduce((s, u) => s + u.s, 0) : null;
    return ok({ plan: a.plan, balance_nexus: a.bal, unlimited: a.bal === null, watermark: P.watermark, window_used_s: used, window_max_s: P.max ?? null });
  },
};

const res = (id, result) => ({ jsonrpc: '2.0', id, result });
const err = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });

function rpc(m, a) {
  const { id, method, params = {} } = m || {};
  if (id === undefined) return null; // notificação: sem resposta
  if (method === 'initialize') return res(id, { protocolVersion: params.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'vexa', version: '1.0.0' } });
  if (method === 'ping') return res(id, {});
  if (method === 'tools/list') return res(id, { tools: TOOLS });
  if (method === 'tools/call') {
    const h = HANDLERS[params.name];
    if (!h) return err(id, -32602, 'Ferramenta desconhecida: ' + params.name);
    try { return res(id, h(a, params.arguments || {})); } catch (e) { return res(id, fail('Erro interno: ' + e.message)); }
  }
  return err(id, -32601, 'Método não suportado: ' + method);
}

const send = (r, code, body, h = {}) => { r.writeHead(code, { 'content-type': 'application/json', ...h }); r.end(body === undefined ? '' : JSON.stringify(body)); };

http.createServer((q, r) => {
  const origin = q.headers.origin;
  const cors = {};
  if (origin) {
    if (!(ORIGINS.includes('*') || ORIGINS.includes(origin))) return send(r, 403, { error: 'Origin não permitida' });
    Object.assign(cors, { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'authorization,content-type,mcp-protocol-version', 'access-control-allow-methods': 'POST,OPTIONS', vary: 'origin' });
  }
  if (q.method === 'OPTIONS') return send(r, 204, undefined, cors);
  if (q.method === 'GET' && (q.url === '/' || q.url === '/index.html') && existsSync(PAGE)) { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(readFileSync(PAGE)); }
  if (q.url === '/health') return send(r, 200, { ok: true }, cors);
  if (q.url !== '/mcp') return send(r, 404, { error: 'Not found' }, cors);
  if (q.method !== 'POST') return send(r, 405, { error: 'Use POST' }, { allow: 'POST', ...cors });

  const key = (q.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!/^vx_[0-9a-f]{24}$/.test(key)) return send(r, 401, { error: 'Chave inválida. Gere uma na aba Claude do Vexa.' }, { 'www-authenticate': 'Bearer', ...cors });

  let raw = '';
  q.on('data', c => { raw += c; if (raw.length > 1e5) q.destroy(); });
  q.on('end', () => {
    let msg; try { msg = JSON.parse(raw); } catch { return send(r, 400, err(null, -32700, 'JSON inválido'), cors); }
    const a = account(key);
    const out = Array.isArray(msg) ? msg.map(m => rpc(m, a)).filter(Boolean) : rpc(msg, a);
    if (!out || (Array.isArray(out) && !out.length)) return send(r, 202, undefined, cors);
    send(r, 200, out, cors);
  });
}).listen(PORT, () => console.log(`Vexa MCP em http://localhost:${PORT}/mcp`));
