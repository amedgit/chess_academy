/* ============================================================
   Radar de celadas: detecta trampas y aperturas en partidas
   ------------------------------------------------------------
   Funciona con:
     - Partidas públicas descargadas de Lichess (NDJSON normalizado)
     - PGN pegados o subidos (uno o varios)

   Todo el análisis ocurre en el navegador y no se guarda nada.
   ============================================================ */
import { Chess } from './vendor/chess.js';
import { TRAPS, opposite } from './data.js';
import { OPENINGS } from './openings.js';

const turnAt = (ply) => (ply % 2 === 0 ? 'white' : 'black');

function commonPrefix(a, b) {
  const n = Math.min(a.length, b.length);
  let k = 0;
  while (k < n && a[k] === b[k]) k++;
  return k;
}

function userResult(game, userColor) {
  if (!userColor) return null;
  if (game.result === '1/2-1/2' || game.result === '*') return game.result === '*' ? null : 'draw';
  const winner = game.result === '1-0' ? 'white' : 'black';
  return winner === userColor ? 'win' : 'loss';
}

function gameRef(game, userColor, extra = {}) {
  return {
    id: game.id,
    url: game.url || '',
    white: game.white,
    black: game.black,
    whiteRating: game.whiteRating || 0,
    blackRating: game.blackRating || 0,
    result: game.result,
    speed: game.speed || '',
    createdAt: game.createdAt || null,
    userResult: userResult(game, userColor),
    userColor: userColor || null,
    ...extra,
  };
}

/**
 * Analiza una lista de partidas normalizadas.
 * @param {Array} games
 * @param {{username?: string|null}} opts
 */
export function analyzeGames(games, { username = null } = {}) {
  const uname = username ? String(username).toLowerCase() : null;

  const trapMap = new Map(
    TRAPS.map((t) => [
      t.id,
      { id: t.id, name: t.name, eco: t.eco, trap: t, fallen: [], tended: [], avoided: [], opponentAvoided: [] },
    ]),
  );
  const openingMap = new Map();
  const enriched = [];
  let noOpening = 0;

  for (const game of games) {
    const moves = game.moves || [];
    const whiteName = String(game.white || '').toLowerCase();
    const blackName = String(game.black || '').toLowerCase();
    let userColor = null;
    if (uname) {
      if (whiteName === uname) userColor = 'white';
      else if (blackName === uname) userColor = 'black';
    }

    /* ---- 1. Trampas: mejor coincidencia (la más profunda) ---- */
    let fell = null;
    let avoided = null;
    for (const t of TRAPS) {
      const line = t.moves.map((m) => m.san);
      const need = t.criticalPly + 1;
      const k = commonPrefix(moves, line);
      if (k >= need) {
        if (!fell || t.criticalPly > fell.trap.criticalPly) fell = { trap: t, k };
      } else if (k === t.criticalPly && moves.length > t.criticalPly && t.criticalPly < line.length && t.criticalPly >= 4) {
        // Solo cuenta como "esquivada" si la línea ya era lo bastante característica
        // (evita que cualquier apertura normal cuente como esquiva de trampas tempranas).
        if (!avoided || t.criticalPly > avoided.trap.criticalPly) avoided = { trap: t, k };
      }
    }

    const ref = gameRef(game, userColor);
    let trapInfo = null;

    if (fell) {
      const t = fell.trap;
      const victimColor = turnAt(t.criticalPly);
      const attackerColor = opposite(victimColor);
      const stats = trapMap.get(t.id);
      if (userColor) {
        if (victimColor === userColor) stats.fallen.push(ref);
        else stats.tended.push(ref);
      } else {
        stats.fallen.push({ ...ref, victimColor, attackerColor });
      }
      trapInfo = { id: t.id, type: 'fell', victimColor, played: moves[t.criticalPly], expected: t.moves[t.criticalPly].san };
    } else if (avoided) {
      const t = avoided.trap;
      const victimColor = turnAt(t.criticalPly);
      const attackerColor = opposite(victimColor);
      const played = moves[t.criticalPly];
      const isSafe = (t.safe || []).some((s) => s.san === played);
      if (isSafe) {
        const stats = trapMap.get(t.id);
        if (userColor) {
          if (victimColor === userColor) stats.avoided.push({ ...ref, played });
          else stats.opponentAvoided.push({ ...ref, played });
        } else {
          stats.avoided.push({ ...ref, played, victimColor, attackerColor });
        }
        trapInfo = { id: t.id, type: 'avoided', victimColor, played, expected: t.moves[t.criticalPly].san };
      } else {
        trapInfo = { id: t.id, type: 'deviated', victimColor, played, expected: t.moves[t.criticalPly].san };
      }
    }

    /* ---- 2. Aperturas: variante con mayor prefijo común ---- */
    let best = null;
    for (const opening of OPENINGS) {
      for (const variation of opening.variations) {
        const line = variation.line.map((m) => m.san);
        const k = commonPrefix(moves, line);
        if (k > (best?.k || 0)) best = { opening, variation, k, line };
      }
    }
    let openingInfo = null;
    if (best && best.k >= 4) {
      openingInfo = {
        openingId: best.opening.id,
        openingName: best.opening.name,
        variationId: best.variation.id,
        variationName: best.variation.name,
        matchedPlies: best.k,
        totalPlies: best.line.length,
        divergedAt: best.k < best.line.length && moves.length > best.k ? { played: moves[best.k], expected: best.line[best.k] } : null,
      };
      let entry = openingMap.get(best.opening.id);
      if (!entry) {
        entry = {
          id: best.opening.id,
          name: best.opening.name,
          eco: best.opening.eco,
          side: best.opening.side,
          count: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          games: [],
          variations: new Map(),
        };
        openingMap.set(best.opening.id, entry);
      }
      entry.count++;
      if (ref.userResult === 'win') entry.wins++;
      else if (ref.userResult === 'draw') entry.draws++;
      else if (ref.userResult === 'loss') entry.losses++;
      entry.games.push(ref);
      const vkey = best.variation.id;
      const v = entry.variations.get(vkey) || { id: vkey, name: best.variation.name, count: 0, maxPlies: 0 };
      v.count++;
      v.maxPlies = Math.max(v.maxPlies, best.k);
      entry.variations.set(vkey, v);
    } else {
      noOpening++;
    }

    enriched.push({ ...ref, trap: trapInfo, opening: openingInfo });
  }

  const traps = [...trapMap.values()].filter((t) => t.fallen.length || t.tended.length || t.avoided.length || t.opponentAvoided.length);

  const openings = [...openingMap.values()]
    .map((o) => ({
      ...o,
      variations: [...o.variations.values()].sort((a, b) => b.count - a.count || b.maxPlies - a.maxPlies),
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'es'));

  return {
    user: username || null,
    totalGames: games.length,
    recognizedOpenings: games.length - noOpening,
    traps,
    openings,
    games: enriched,
    totals: {
      fallen: traps.reduce((n, t) => n + t.fallen.length, 0),
      tended: traps.reduce((n, t) => n + t.tended.length, 0),
      avoided: traps.reduce((n, t) => n + t.avoided.length, 0),
      trapGames: traps.reduce((n, t) => n + t.fallen.length + t.tended.length + t.avoided.length + t.opponentAvoided.length, 0),
    },
  };
}

/* ---------- PGN ---------- */
const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export function splitPgn(text) {
  const src = String(text || '').replace(/\r\n?/g, '\n').trim();
  if (!src) return [];
  const starts = [];
  const re = /^[ \t]*\[Event[ \t]+"[^"]*"\][ \t]*$/gm;
  let m;
  while ((m = re.exec(src))) starts.push(m.index);
  if (!starts.length) return [src];
  return starts
    .map((start, i) => src.slice(start, starts[i + 1] ?? src.length).trim())
    .filter(Boolean);
}

/**
 * Convierte texto PGN (una o varias partidas) en partidas normalizadas.
 * Ignora variantes no estándar y posiciones personalizadas.
 */
export function parsePgnGames(text) {
  const chunks = splitPgn(text);
  const games = [];
  let skipped = 0;
  for (const chunk of chunks) {
    const chess = new Chess();
    try {
      chess.loadPgn(chunk, { strict: false });
    } catch {
      skipped++;
      continue;
    }
    const h = chess.getHeaders();
    if (h.SetUp === '1' || (h.FEN && h.FEN !== START_FEN)) {
      skipped++;
      continue;
    }
    if (h.Variant && !/^(standard|chess|normal)$/i.test(h.Variant.trim())) {
      skipped++;
      continue;
    }
    const moves = chess.history();
    if (!moves.length) {
      skipped++;
      continue;
    }
    let result = h.Result || '*';
    if (!['1-0', '0-1', '1/2-1/2'].includes(result)) result = '*';
    const site = h.Site || '';
    const idMatch = site.match(/lichess\.org\/([A-Za-z0-9]{8,})/);
    const dateParts = (h.Date || '').match(/^(\d{4})\.(\d{2})\.(\d{2})$/);
    const createdAt = dateParts ? Date.UTC(Number(dateParts[1]), Number(dateParts[2]) - 1, Number(dateParts[3])) : null;
    games.push({
      id: idMatch ? idMatch[1] : `pgn-${games.length + 1}`,
      url: idMatch ? `https://lichess.org/${idMatch[1]}` : '',
      white: h.White || 'Blancas',
      black: h.Black || 'Negras',
      whiteRating: parseInt(h.WhiteElo, 10) || 0,
      blackRating: parseInt(h.BlackElo, 10) || 0,
      result,
      speed: h.TimeControl || h.Event || '',
      createdAt,
      moves,
      source: 'pgn',
      event: h.Event || '',
    });
  }
  return { games, skipped, total: chunks.length };
}
