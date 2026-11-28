import { Chess } from 'chess.js';
import { OPENINGS, totalVariations } from '../js/openings.js';
import { FAMILIES } from '../js/data.js';

const SQUARES = new Set(
  Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, f) => 'abcdefgh'[f] + (8 - r))).flat(),
);

let errors = 0;
const fail = (where, msg) => {
  errors++;
  console.log(`❌ [${where}] ${msg}`);
};

const openingIds = new Set();
for (const o of OPENINGS) {
  if (openingIds.has(o.id)) fail(o.id, 'id de apertura duplicado');
  openingIds.add(o.id);
  if (!FAMILIES.some((f) => f.id === o.family)) fail(o.id, `familia desconocida: ${o.family}`);
  if (!['white', 'black'].includes(o.side)) fail(o.id, 'side inválido');
  for (const k of ['name', 'eco', 'tagline', 'intro', 'keyIdea', 'structure']) {
    if (!o[k] || typeof o[k] !== 'string') fail(o.id, `falta ${k}`);
  }
  if (!Array.isArray(o.plans) || o.plans.length < 2) fail(o.id, 'plans debe tener al menos 2 puntos');
  if (!Array.isArray(o.variations) || o.variations.length < 2) fail(o.id, 'faltan variantes');

  const varIds = new Set();
  for (const v of o.variations) {
    const where = `${o.id}/${v.id}`;
    if (varIds.has(v.id)) fail(where, 'id de variante duplicado');
    varIds.add(v.id);
    for (const k of ['name', 'eco', 'idea', 'plan', 'finish']) {
      if (!v[k] || typeof v[k] !== 'string') fail(where, `falta ${k}`);
    }
    if (![1, 2, 3].includes(v.difficulty)) fail(where, 'difficulty inválida');
    if (!Array.isArray(v.line) || v.line.length < 8) fail(where, 'línea demasiado corta (mínimo 8 ply)');
    if (v.line.length % 2 !== 0) fail(where, `la línea tiene ${v.line.length} ply (impar): no acaba en jugada completa`);

    const c = new Chess();
    const played = [];
    for (let i = 0; i < v.line.length; i++) {
      const m = v.line[i];
      if (!m.note) fail(where, `nota vacía en ply ${i + 1}`);
      for (const [from, to] of m.arrows || []) {
        if (!SQUARES.has(from) || !SQUARES.has(to)) fail(where, `flecha inválida ${from}-${to}`);
      }
      for (const sq of m.circles || []) if (!SQUARES.has(sq)) fail(where, `círculo inválido ${sq}`);
      let mv;
      try {
        mv = c.move(m.san);
      } catch {
        fail(where, `ilegal "${m.san}" en ply ${i + 1}; legales: ${c.moves().join(' ')}`);
        break;
      }
      played.push(mv.san);
      if (mv.san !== m.san) fail(where, `SAN no canónico: data "${m.san}" vs chess.js "${mv.san}" (ply ${i + 1})`);
    }

    const userMoves = played.filter((_, i) => (i % 2 === 0 ? 'white' : 'black') === o.side).length;
    console.log(
      `✅ ${where.padEnd(28)} ${v.eco.padEnd(4)} ${String(played.length).padStart(2)} ply · ${userMoves} tuyas · ${'★'.repeat(v.difficulty)}`,
    );
  }
}

console.log(`\n${OPENINGS.length} aperturas · ${totalVariations} variantes · ${errors ? `${errors} ERRORES` : 'todo correcto'}`);
process.exit(errors ? 1 : 0);
