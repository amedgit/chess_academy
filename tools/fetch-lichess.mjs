/* ============================================================
   Genera js/lichess-data.js a partir de servicios públicos de Lichess
   ------------------------------------------------------------
   - Explorador de maestros: https://explorer.lichess.ovh/masters
     (abierto sin cuenta desde el 19/11/2026)
   - Evaluación en la nube: https://lichess.org/api/cloud-eval

   Uso:
     node tools/fetch-lichess.mjs             # incremental (usa caché)
     node tools/fetch-lichess.mjs --refresh   # vuelve a pedir todo
     node tools/fetch-lichess.mjs --limit=20  # solo para probar

   La caché HTTP vive en tools/.cache/lichess/ (ignorada por git).
   ============================================================ */
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess } from 'chess.js';
import { TRAPS } from '../js/data.js';
import { OPENINGS } from '../js/openings.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const cacheDir = path.join(__dirname, '.cache', 'lichess');
const outFile = path.join(root, 'js', 'lichess-data.js');

const args = process.argv.slice(2);
const refresh = args.includes('--refresh');
const limitArg = args.find((a) => a.startsWith('--limit='));
const limit = limitArg ? Number(limitArg.split('=')[1]) || 0 : 0;

const UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const HEADERS = { 'User-Agent': UA, Origin: 'https://amedgit.github.io' };
const MASTERS = 'https://explorer.lichess.ovh/masters';
const CLOUD = 'https://lichess.org/api/cloud-eval';
const CONCURRENCY = 4;

/* ---------- 1. Reunir todas las posiciones de las líneas ---------- */
function collectFens() {
  const fens = new Map();
  const add = (fen) => fens.set(fen, (fens.get(fen) || 0) + 1);

  const walk = (moves) => {
    const c = new Chess();
    add(c.fen());
    for (const m of moves) {
      try {
        c.move(m.san);
      } catch {
        return;
      }
      add(c.fen());
    }
  };

  for (const t of TRAPS) walk(t.moves);
  for (const o of OPENINGS) for (const v of o.variations) walk(v.line);
  return [...fens.keys()];
}

/* ---------- 2. Utilidades HTTP con caché y reintentos ---------- */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const keyFor = (fen) => createHash('sha1').update(fen).digest('hex').slice(0, 16);
const cachePath = (kind, fen) => path.join(cacheDir, `${kind}-${keyFor(fen)}.json`);

async function readCache(kind, fen) {
  if (refresh) return null;
  try {
    const raw = JSON.parse(await readFile(cachePath(kind, fen), 'utf8'));
    if (raw && typeof raw === 'object' && 'value' in raw) return raw.value;
  } catch {
    /* sin caché */
  }
  return null;
}

async function writeCache(kind, fen, value) {
  const file = cachePath(kind, fen);
  const tmp = `${file}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify({ value, at: Date.now() }));
  await rename(tmp, file);
}

async function fetchJson(url, { allow404 = false } = {}) {
  let lastErr = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetch(url, { headers: HEADERS });
      if (res.status === 404 && allow404) return null;
      if (res.status === 429 || res.status === 503) {
        const retry = Number(res.headers.get('retry-after')) || 2 + attempt * 3;
        await sleep(retry * 1000);
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
      await sleep(400 * (attempt + 1));
    }
  }
  throw lastErr || new Error('fetch failed');
}

/* ---------- 3. Recortar respuestas ---------- */
function trimMasters(raw) {
  if (!raw) return null;
  const w = raw.white || 0;
  const d = raw.draws || 0;
  const b = raw.black || 0;
  const moves = (raw.moves || []).slice(0, 6).map((m) => [m.san, m.uci, m.white || 0, m.draws || 0, m.black || 0]);
  const tg = (raw.topGames || []).slice(0, 3).map((g) => [
    g.id,
    g.winner || 'draw',
    g.white?.name || '?',
    g.white?.rating || 0,
    g.black?.name || '?',
    g.black?.rating || 0,
    g.year || null,
  ]);
  return { w, d, b, mv: moves, tg };
}

function trimCloud(raw) {
  if (!raw || !raw.pvs || !raw.pvs.length) return null;
  const pv = raw.pvs[0];
  const out = { d: raw.depth || 0, pv: (pv.moves || '').split(' ').slice(0, 10).join(' ') };
  if (typeof pv.mate === 'number') out.mate = pv.mate;
  else if (typeof pv.cp === 'number') out.cp = pv.cp;
  else return null;
  return out;
}

/* ---------- 4. Descargar todo con concurrencia limitada ---------- */
async function pool(items, worker, concurrency = CONCURRENCY) {
  let next = 0;
  let done = 0;
  const total = items.length;
  const runners = Array.from({ length: Math.min(concurrency, total) }, async () => {
    while (next < total) {
      const i = next++;
      await worker(items[i], i);
      done++;
      if (done % 50 === 0 || done === total) {
        process.stdout.write(`  ${done}/${total} posiciones\n`);
      }
    }
  });
  await Promise.all(runners);
}

async function main() {
  await mkdir(cacheDir, { recursive: true });
  let fens = collectFens();
  if (limit) fens = fens.slice(0, limit);
  console.log(`🔎 ${fens.length} posiciones únicas en ${TRAPS.length} trampas y ${OPENINGS.length} aperturas`);

  const positions = {};
  let mastersHits = 0;
  let cloudHits = 0;
  let networkFails = 0;

  await pool(fens, async (fen) => {
    const encoded = encodeURIComponent(fen);
    let m = await readCache('masters', fen);
    if (m === null) {
      try {
        m = trimMasters(await fetchJson(`${MASTERS}?fen=${encoded}&moves=6&topGames=3`));
      } catch (err) {
        networkFails++;
        console.log(`  ⚠️ maestros ${fen.slice(0, 30)}…: ${err.message}`);
        m = null;
      }
      // Solo cacheamos si la petición tuvo éxito (null también puede ser una posición sin datos)
      if (m) await writeCache('masters', fen, m);
    }

    let e = await readCache('cloud', fen);
    if (e === null) {
      try {
        const raw = await fetchJson(`${CLOUD}?fen=${encoded}&multiPv=1`, { allow404: true });
        e = trimCloud(raw);
        if (raw !== null) await writeCache('cloud', fen, e);
      } catch (err) {
        networkFails++;
        console.log(`  ⚠️ cloud-eval ${fen.slice(0, 30)}…: ${err.message}`);
        e = null;
      }
    }

    const node = {};
    if (m && m.w + m.d + m.b > 0) {
      node.m = m;
      mastersHits++;
    }
    if (e) {
      node.e = e;
      cloudHits++;
    }
    if (node.m || node.e) positions[fen] = node;
  });

  const data = {
    v: 1,
    generatedAt: new Date().toISOString(),
    positions,
  };
  const body = `/* Generado por tools/fetch-lichess.mjs — no editar a mano.\n   Datos públicos de Lichess: explorador de maestros + evaluación en la nube. */\nwindow.LICHESS_DATA = ${JSON.stringify(data)};\n`;
  await writeFile(outFile, body);
  const kb = Math.round(Buffer.byteLength(body) / 1024);
  console.log(`✅ ${path.relative(root, outFile)} (${kb} KB)`);
  console.log(`   posiciones con maestros: ${mastersHits} · con evaluación: ${cloudHits} · fallos de red: ${networkFails}`);
  if (networkFails > fens.length / 3) {
    console.log('⚠️ Demasiados fallos de red: vuelve a ejecutar el script (la caché evita repetir lo ya descargado).');
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
