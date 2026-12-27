/* ============================================================
   Cliente de datos públicos de Lichess (Plan A: sin backend)
   ------------------------------------------------------------
   - Datos precalculados (maestros + cloud eval): js/lichess-data.js
   - Explorador de maestros en vivo: explorer.lichess.ovh/masters
   - Explorador Lichess por nivel (opcional, requiere token personal):
     explorer.lichess.ovh/lichess  (20 peticiones/minuto)
   - Evaluación en la nube: lichess.org/api/cloud-eval
   - Partidas públicas de usuario: lichess.org/api/games/user/{user}
   - Puzzle del día, TV y retransmisiones
   ============================================================ */
import { Chess } from './vendor/chess.js';

const DATA =
  (typeof window !== 'undefined' && window.LICHESS_DATA) || { v: 1, generatedAt: null, positions: {} };

export const LICHESS_DATA = DATA;
export const MASTERS_API = 'https://explorer.lichess.ovh/masters';
export const LICHESS_EXPLORER_API = 'https://explorer.lichess.ovh/lichess';
export const CLOUD_EVAL_API = 'https://lichess.org/api/cloud-eval';

const ANALYZE_BASE = 'https://lichess.org/analysis/';
export const analysisUrl = (fen) => `${ANALYZE_BASE}${String(fen).replace(/ /g, '_')}`;
export const gameUrl = (id) => `https://lichess.org/${id}`;
export const puzzleUrl = 'https://lichess.org/training/daily';
export const tvUrl = 'https://lichess.org/tv';
export const tvEmbedUrl = 'https://lichess.org/tv/frame?theme=brown&bg=dark&lang=es';
export const broadcastsUrl = 'https://lichess.org/broadcasts';
export const tokenCreateUrl = 'https://lichess.org/account/oauth/token/create';
export const explorerDocsUrl = 'https://lichess.org/api#tag/opening-explorer';

export const DATA_GENERATED_AT = DATA.generatedAt || null;
export const DATA_POSITION_COUNT = Object.keys(DATA.positions || {}).length;

/* Niveles del explorador. Los que no son "masters" necesitan token personal. */
export const LI_LEVELS = [
  { id: 'masters', label: 'Maestros · sin cuenta', ratings: null, token: false },
  { id: 'all', label: 'Lichess · todos los niveles', ratings: '', token: true },
  { id: 'low', label: 'Lichess · ≤ 1400', ratings: '1000,1200,1400', token: true },
  { id: 'mid', label: 'Lichess · 1600–1800', ratings: '1600,1800', token: true },
  { id: 'high', label: 'Lichess · 2000', ratings: '2000', token: true },
  { id: 'top', label: 'Lichess · ≥ 2200', ratings: '2200,2500', token: true },
];
export const levelById = (id) => LI_LEVELS.find((l) => l.id === id) || LI_LEVELS[0];

export class LichessError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'LichessError';
    this.code = code;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function lsGet(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
}
function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* sin almacenamiento */
  }
}

async function request(url, { headers = {}, timeout = 15000, allow404 = false } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, { headers, signal: ctrl.signal, cache: 'no-store' });
    if (res.status === 404 && allow404) return null;
    if (res.status === 429) {
      throw new LichessError('rate', 'Lichess ha limitado las peticiones. Espera unos segundos e inténtalo de nuevo.');
    }
    if (!res.ok) throw new LichessError('http', `Lichess respondió con un error (${res.status}).`);
    return await res.json();
  } catch (err) {
    if (err instanceof LichessError) throw err;
    if (err?.name === 'AbortError') throw new LichessError('timeout', 'Lichess tardó demasiado en responder.');
    throw new LichessError('network', 'No se pudo conectar con Lichess. ¿Sin conexión?');
  } finally {
    clearTimeout(timer);
  }
}

/* ---------- posiciones precalculadas ---------- */
/** La caché precalculada usa arrays compactos; aquí se hidrata al formato de la API. */
function hydrateMasters(m) {
  if (!m) return null;
  if (Array.isArray(m.mv?.[0])) {
    return {
      w: m.w,
      d: m.d,
      b: m.b,
      mv: m.mv.map((a) => ({ san: a[0], uci: a[1], w: a[2], d: a[3], b: a[4], avg: 0 })),
      tg: (m.tg || []).map((a) => ({
        id: a[0],
        winner: a[1],
        white: a[2],
        whiteRating: a[3],
        black: a[4],
        blackRating: a[5],
        year: a[6],
      })),
    };
  }
  return m;
}

export function getNode(fen) {
  const node = DATA.positions?.[fen];
  if (!node) return null;
  if (!node._hydrated) {
    node._hydrated = true;
    if (node.m) node.m = hydrateMasters(node.m);
  }
  return node;
}

/* ---------- explorador (maestros y Lichess) ---------- */
export function trimExplorer(raw) {
  if (!raw) return null;
  const w = raw.white || 0;
  const d = raw.draws || 0;
  const b = raw.black || 0;
  const mv = (raw.moves || []).slice(0, 6).map((m) => ({
    san: m.san,
    uci: m.uci,
    w: m.white || 0,
    d: m.draws || 0,
    b: m.black || 0,
    avg: m.averageRating || 0,
  }));
  const tg = (raw.topGames || []).slice(0, 3).map((g) => ({
    id: g.id,
    winner: g.winner || 'draw',
    white: g.white?.name || '?',
    whiteRating: g.white?.rating || 0,
    black: g.black?.name || '?',
    blackRating: g.black?.rating || 0,
    year: g.year || null,
  }));
  return { w, d, b, mv, tg };
}

export function statsOf(exp) {
  if (!exp) return { total: 0, w: 0, d: 0, b: 0, wPct: 0, dPct: 0, bPct: 0 };
  const total = exp.w + exp.d + exp.b;
  const pct = (n) => (total ? (n / total) * 100 : 0);
  return { total, w: exp.w, d: exp.d, b: exp.b, wPct: pct(exp.w), dPct: pct(exp.d), bPct: pct(exp.b) };
}

export function moveStats(exp, san) {
  const s = statsOf(exp);
  const mv = exp?.mv?.find((m) => m.san === san);
  if (!mv || !s.total) return { found: false, count: 0, pct: 0, wPct: 0, dPct: 0, bPct: 0 };
  return {
    found: true,
    count: mv.w + mv.d + mv.b,
    pct: ((mv.w + mv.d + mv.b) / s.total) * 100,
    wPct: s.total ? (mv.w / s.total) * 100 : 0,
    dPct: s.total ? (mv.d / s.total) * 100 : 0,
    bPct: s.total ? (mv.b / s.total) * 100 : 0,
  };
}

const memMasters = new Map();
export async function fetchMasters(fen) {
  const pre = getNode(fen)?.m;
  if (pre) return pre;
  if (memMasters.has(fen)) return memMasters.get(fen);
  const raw = await request(`${MASTERS_API}?fen=${encodeURIComponent(fen)}&moves=6&topGames=3`);
  const exp = trimExplorer(raw);
  memMasters.set(fen, exp);
  return exp;
}

/* Cola con límite de 20 peticiones/minuto para el explorador autenticado */
const X_CACHE_PREFIX = 'trampas-ls-x-v1:';
const X_TTL = 12 * 60 * 60 * 1000;
const xMem = new Map();
const xPending = new Map();
let xChain = Promise.resolve();
let xLastStart = 0;

export async function queryLichessExplorer({ fen, ratings = '', token }) {
  if (!token) throw new LichessError('token', 'Necesitas un token personal de Lichess para usar esta base de datos.');
  const cacheKey = `${ratings || 'all'}|${fen}`;
  const now = Date.now();
  const mem = xMem.get(cacheKey);
  if (mem && now - mem.at < X_TTL) return mem.value;
  const stored = lsGet(X_CACHE_PREFIX + cacheKey);
  if (stored && now - stored.at < X_TTL) {
    xMem.set(cacheKey, stored);
    return stored.value;
  }
  if (xPending.has(cacheKey)) return xPending.get(cacheKey);

  const run = async () => {
    const wait = Math.max(0, 3100 - (Date.now() - xLastStart));
    if (wait) await sleep(wait);
    xLastStart = Date.now();
    const params = new URLSearchParams({ fen, speeds: 'bullet,blitz,rapid,classical', moves: '6', topGames: '3' });
    if (ratings) params.set('ratings', ratings);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
      const res = await fetch(`${LICHESS_EXPLORER_API}?${params}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        signal: ctrl.signal,
        cache: 'no-store',
      });
      if (res.status === 401 || res.status === 403) {
        throw new LichessError('token', 'El token de Lichess no es válido o ha caducado.');
      }
      if (res.status === 429) {
        throw new LichessError('rate', 'Límite del explorador alcanzado (20 peticiones/minuto). Espera un momento.');
      }
      if (!res.ok) throw new LichessError('http', `El explorador de Lichess respondió ${res.status}.`);
      const exp = trimExplorer(await res.json());
      const entry = { at: Date.now(), value: exp };
      xMem.set(cacheKey, entry);
      lsSet(X_CACHE_PREFIX + cacheKey, entry);
      return exp;
    } catch (err) {
      if (err instanceof LichessError) throw err;
      if (err?.name === 'AbortError') throw new LichessError('timeout', 'El explorador de Lichess tardó demasiado.');
      throw new LichessError('network', 'No se pudo conectar con el explorador de Lichess.');
    } finally {
      clearTimeout(timer);
      xPending.delete(cacheKey);
    }
  };

  const p = xChain.then(run, run);
  xChain = p.catch(() => {});
  xPending.set(cacheKey, p);
  return p;
}

/* ---------- evaluación en la nube ---------- */
const memEval = new Map();
export async function fetchCloudEval(fen) {
  const pre = getNode(fen);
  if (pre && 'e' in pre) return pre.e || null;
  if (memEval.has(fen)) return memEval.get(fen);
  const raw = await request(`${CLOUD_EVAL_API}?fen=${encodeURIComponent(fen)}&multiPv=1`, {
    timeout: 12000,
    allow404: true,
  });
  let e = null;
  if (raw?.pvs?.length) {
    const pv = raw.pvs[0];
    e = { d: raw.depth || 0, pv: (pv.moves || '').split(' ').slice(0, 10).join(' ') };
    if (typeof pv.mate === 'number') e.mate = pv.mate;
    else if (typeof pv.cp === 'number') e.cp = pv.cp;
    else e = null;
  }
  memEval.set(fen, e);
  return e;
}

export function evalInfo(e) {
  if (!e) return null;
  const mate = typeof e.mate === 'number';
  const cp = typeof e.cp === 'number' ? e.cp : null;
  let whitePct = 50;
  let text = '';
  if (mate) {
    whitePct = e.mate > 0 ? 97 : 3;
    text = `${e.mate > 0 ? '+' : '−'}M${Math.abs(e.mate)}`;
  } else if (cp !== null) {
    whitePct = 50 + 50 * Math.tanh(cp / 400);
    text = `${cp > 0 ? '+' : cp < 0 ? '−' : ''}${(Math.abs(cp) / 100).toFixed(2)}`;
  }
  const side = mate ? (e.mate > 0 ? 'white' : 'black') : (cp ?? 0) > 25 ? 'white' : (cp ?? 0) < -25 ? 'black' : 'equal';
  return { mate, cp, text, whitePct, side };
}

/** Convierte la línea principal UCI de cloud eval en jugadas SAN. */
export function pvToSan(fen, pvUci) {
  const game = new Chess();
  try {
    game.load(fen);
  } catch {
    return [];
  }
  const out = [];
  for (const uci of String(pvUci || '').split(' ').filter(Boolean)) {
    try {
      const mv = game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
      if (!mv) break;
      out.push(mv.san);
    } catch {
      break;
    }
  }
  return out;
}

/* ---------- puzzle del día ---------- */
const DAILY_KEY = 'trampas-ls-daily-v1';

export async function fetchDailyPuzzle() {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const raw = await request('https://lichess.org/api/puzzle/daily', { timeout: 12000 });
    const puzzle = {
      date: today,
      id: raw.puzzle?.id || '',
      rating: raw.puzzle?.rating || 0,
      plays: raw.puzzle?.plays || 0,
      themes: raw.puzzle?.themes || [],
      fen: raw.puzzle?.fen || '',
      lastMove: raw.puzzle?.lastMove || '',
      solution: raw.puzzle?.solution || [],
      gameId: raw.game?.id || '',
    };
    lsSet(DAILY_KEY, { at: Date.now(), value: puzzle });
    return { ...puzzle, stale: false };
  } catch (err) {
    const cached = lsGet(DAILY_KEY);
    if (cached?.value) return { ...cached.value, stale: true };
    throw err;
  }
}

/* ---------- partidas públicas de un usuario ---------- */
function normalizeLichessGame(g) {
  return {
    id: g.id,
    url: g.id ? gameUrl(g.id) : '',
    white: g.players?.white?.user?.name || 'Anónimo',
    black: g.players?.black?.user?.name || 'Anónimo',
    whiteRating: g.players?.white?.rating || 0,
    blackRating: g.players?.black?.rating || 0,
    result: g.winner === 'white' ? '1-0' : g.winner === 'black' ? '0-1' : '1/2-1/2',
    speed: g.speed || '',
    createdAt: g.createdAt || null,
    moves: typeof g.moves === 'string' ? g.moves.split(' ').filter(Boolean) : [],
    source: 'lichess',
    variant: g.variant || 'standard',
  };
}

export async function fetchUserGames(username, { max = 50, perf = 'bullet,blitz,rapid' } = {}) {
  const user = String(username || '').trim();
  if (!/^[A-Za-z0-9_-]{2,30}$/.test(user)) {
    throw new LichessError('invalid', 'Escribe un usuario válido de Lichess (letras, números, _ o -).');
  }
  const params = new URLSearchParams({
    max: String(max),
    rated: 'true',
    clocks: 'false',
    evals: 'false',
    opening: 'false',
  });
  if (perf) params.set('perfType', perf);
  const url = `https://lichess.org/api/games/user/${encodeURIComponent(user)}?${params}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/x-ndjson' },
      signal: ctrl.signal,
      cache: 'no-store',
    });
    if (res.status === 404) {
      throw new LichessError('notfound', `No se encontró el usuario «${user}» en Lichess, o Lichess no permitió la consulta desde este navegador.`);
    }
    if (res.status === 429) throw new LichessError('rate', 'Lichess ha limitado las peticiones. Espera unos segundos.');
    if (!res.ok) throw new LichessError('http', `Lichess respondió con un error (${res.status}).`);
    const text = await res.text();
    const games = [];
    for (const line of text.split('\n')) {
      if (!line.trim()) continue;
      try {
        const g = JSON.parse(line);
        // El radar solo entiende ajedrez estándar desde la posición inicial.
        if (g && g.id && (!g.variant || g.variant === 'standard')) games.push(normalizeLichessGame(g));
      } catch {
        /* línea incompleta */
      }
    }
    return { games, user };
  } catch (err) {
    if (err instanceof LichessError) throw err;
    if (err?.name === 'AbortError') throw new LichessError('timeout', 'Lichess tardó demasiado en responder.');
    throw new LichessError('network', 'No se pudo conectar con Lichess. ¿Sin conexión?');
  } finally {
    clearTimeout(timer);
  }
}

/* ---------- TV, retransmisiones ---------- */
export async function fetchTvChannels() {
  const raw = await request('https://lichess.org/api/tv/channels', { timeout: 12000 });
  return Object.entries(raw || {})
    .filter(([, v]) => v && v.gameId)
    .map(([channel, v]) => ({
      channel,
      user: v.user?.name || '?',
      title: v.user?.title || '',
      rating: v.rating || 0,
      gameId: v.gameId,
      color: v.color || '',
    }));
}

export async function fetchTopBroadcasts() {
  const raw = await request('https://lichess.org/api/broadcast/top?nb=4', { timeout: 12000 });
  return (raw?.active || []).slice(0, 4).map((b) => ({
    id: b.tour?.id || '',
    name: b.tour?.name || 'Retransmisión',
    slug: b.tour?.slug || '',
    tc: b.tour?.info?.tc || '',
    url: b.tour?.id ? `https://lichess.org/broadcast/${b.tour.slug}/${b.tour.id}` : broadcastsUrl,
  }));
}

/* ---------- helpers de presentación ---------- */
export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function timeAgo(iso) {
  if (!iso) return '';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const days = Math.floor((Date.now() - then) / 86400000);
  if (days <= 0) return 'hoy';
  if (days === 1) return 'ayer';
  if (days < 30) return `hace ${days} días`;
  const months = Math.floor(days / 30);
  if (months < 12) return `hace ${months} ${months === 1 ? 'mes' : 'meses'}`;
  const years = Math.floor(days / 365);
  return `hace ${years} ${years === 1 ? 'año' : 'años'}`;
}

export const fmtNum = (n) => (n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : n >= 10000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));
export const fmtPct = (n) => `${n >= 10 ? Math.round(n) : n >= 1 ? n.toFixed(1) : n > 0 ? '<1' : '0'}%`;

/** Tablero pequeño estático (HTML) a partir de un FEN. */
export function miniBoardHTML(fen, { lastMove = '', orientation = 'white' } = {}) {
  const rows = String(fen || '').split(' ')[0].split('/');
  const board = [];
  for (const row of rows) {
    const line = [];
    for (const ch of row) {
      if (ch >= '1' && ch <= '8') for (let i = 0; i < Number(ch); i++) line.push(null);
      else line.push(ch);
    }
    board.push(line);
  }
  if (board.length !== 8) return '<div class="mini-board empty"></div>';
  const lastFrom = lastMove.slice(0, 2);
  const lastTo = lastMove.slice(2, 4);
  const files = 'abcdefgh';
  let html = `<div class="mini-board" role="img" aria-label="Posición de ajedrez">`;
  const rowOrder = orientation === 'white' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const colOrder = orientation === 'white' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  for (const r of rowOrder) {
    for (const c of colOrder) {
      const sq = files[c] + (8 - r);
      const piece = board[r]?.[c];
      const dark = (c + r) % 2 === 1;
      const hl = sq === lastFrom || sq === lastTo ? ' last' : '';
      const img = piece
        ? `<img src="js/pieces/${piece === piece.toLowerCase() ? 'b' : 'w'}${piece.toUpperCase()}.svg" alt="" />`
        : '';
      html += `<span class="mb-sq ${dark ? 'dark' : 'light'}${hl}">${img}</span>`;
    }
  }
  return html + '</div>';
}
