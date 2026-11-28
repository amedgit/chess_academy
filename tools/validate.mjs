import { Chess } from 'chess.js';
import { TRAPS, FAMILIES } from '../js/data.js';

const SQUARES = new Set(
  Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, f) => 'abcdefgh'[f] + (8 - r))).flat(),
);

let errors = 0;
const fail = (trap, msg) => {
  errors++;
  console.log(`❌ [${trap.id}] ${msg}`);
};

const seen = new Set();
for (const t of TRAPS) {
  if (seen.has(t.id)) fail(t, 'id duplicado');
  seen.add(t.id);
  if (!FAMILIES.some((f) => f.id === t.family)) fail(t, `familia desconocida: ${t.family}`);
  if (!['white', 'black'].includes(t.side)) fail(t, 'side inválido');
  if (![1, 2, 3].includes(t.difficulty)) fail(t, 'difficulty inválida');
  if (!['mate', 'material'].includes(t.result)) fail(t, 'result inválido');
  for (const k of ['name', 'eco', 'tagline', 'intro', 'keyIdea', 'finishNote']) {
    if (!t[k] || typeof t[k] !== 'string') fail(t, `falta ${k}`);
  }

  const c = new Chess();
  const canonical = [];
  for (let i = 0; i < t.moves.length; i++) {
    const m = t.moves[i];
    if (!m.note) fail(t, `nota vacía en ply ${i + 1}`);
    for (const [from, to] of m.arrows || []) {
      if (!SQUARES.has(from) || !SQUARES.has(to)) fail(t, `flecha inválida ${from}-${to}`);
    }
    for (const sq of m.circles || []) if (!SQUARES.has(sq)) fail(t, `círculo inválido ${sq}`);

    let played;
    try {
      played = c.move(m.san);
    } catch {
      fail(t, `ilegal "${m.san}" en ply ${i + 1}. Legales: ${c.moves().join(' ')}`);
      break;
    }
    canonical.push(played.san);
    if (played.san !== m.san) {
      fail(t, `SAN no canónico: data "${m.san}" vs chess.js "${played.san}" (ply ${i + 1})`);
    }
  }

  // La última jugada debe ser del bando que ejecuta la trampa
  const lastColor = t.moves.length % 2 === 1 ? 'white' : 'black';
  if (lastColor !== t.side) fail(t, `la última jugada es de ${lastColor}, pero side="${t.side}"`);
  if (t.result === 'mate' && !t.moves[t.moves.length - 1].san.endsWith('#')) {
    fail(t, 'result=mate pero la última jugada no lleva #');
  }
  if (t.result === 'material' && t.moves[t.moves.length - 1].san.endsWith('#')) {
    fail(t, 'result=material pero la última jugada es mate');
  }

  // Resultado
  if (t.result === 'mate' && !c.isCheckmate()) {
    fail(t, `se declara mate pero la posición final no es mate (${c.isCheck() ? 'solo jaque' : 'sin jaque'})`);
  }
  if (t.result === 'material' && c.isCheckmate()) {
    fail(t, 'se declara material pero la línea termina en mate');
  }

  // Momento crítico: debe ser el turno de la víctima
  const victim = t.side === 'white' ? 'black' : 'white';
  if (!Number.isInteger(t.criticalPly) || t.criticalPly < 0 || t.criticalPly >= t.moves.length) {
    fail(t, `criticalPly fuera de rango: ${t.criticalPly}`);
  } else {
    if (t.criticalPly % 2 === 0 && victim !== 'white') fail(t, 'criticalPly no coincide con el turno de la víctima');
    if (t.criticalPly % 2 === 1 && victim !== 'black') fail(t, 'criticalPly no coincide con el turno de la víctima');

    // Posición antes de la jugada crítica
    const pre = new Chess();
    for (let i = 0; i < t.criticalPly; i++) pre.move(t.moves[i].san);
    if (pre.turn() !== victim[0]) fail(t, 'la víctima no está en turno en criticalPly');

    // La jugada crítica debe ser legal y ser la del anzuelo
    const bait = t.moves[t.criticalPly].san;
    if (!pre.moves().includes(bait)) fail(t, `la jugada crítica "${bait}" no es legal en la posición`);

    // Defensas seguras legales y distintas del anzuelo
    for (const s of t.safe || []) {
      if (s.san === bait) fail(t, `la "defensa" ${s.san} es la misma jugada trampa`);
      if (!pre.moves().includes(s.san)) {
        fail(t, `defensa ilegal "${s.san}" en la posición crítica. Legales: ${pre.moves().join(' ')}`);
      }
      if (!s.note) fail(t, `defensa ${s.san} sin nota`);
    }

    // Si la víctima juega el anzuelo, el resto de la línea debe continuar legal
    const after = new Chess();
    for (let i = 0; i <= t.criticalPly; i++) after.move(t.moves[i].san);
    const remaining = t.moves.slice(t.criticalPly + 1);
    let ok = true;
    for (const m of remaining) {
      try {
        after.move(m.san);
      } catch {
        ok = false;
        fail(t, `la línea de castigo se rompe en "${m.san}"`);
        break;
      }
    }
    if (ok && t.result === 'mate' && !after.isCheckmate()) {
      fail(t, 'el castigo tras el anzuelo no termina en mate');
    }
  }

  const userMoves = t.moves.filter((_, i) => (i % 2 === 0 ? 'white' : 'black') === t.side).length;
  const stars = '★'.repeat(t.difficulty) + '☆'.repeat(3 - t.difficulty);
  console.log(
    `✅ ${t.name.padEnd(30)} ${t.eco.padEnd(4)} ${String(t.moves.length).padStart(2)} ply · ` +
      `${userMoves} tuyas · ${t.result === 'mate' ? 'MATE' : 'MATERIAL'} · ${stars} · final: ${c.fen()}`,
  );
}

console.log(`\n${TRAPS.length} trampas · ${errors ? `${errors} ERRORES` : 'todo correcto'}`);
process.exit(errors ? 1 : 0);
