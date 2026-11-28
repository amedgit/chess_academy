import { Chess } from 'chess.js';

const LINES = {
  pastor: 'e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#',
  loco: 'f3 e5 g4 Qh4#',
  legal: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#',
  blackburneShilling: 'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#',
  stafford: 'e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5 Bg5 Nxe4 Bxd8 Bxf2+ Ke2 Bg4#',
  owen: 'e4 b6 d4 Bb7 Bd3 f5 exf5 Bxg2 Qh5+ g6 fxg6 Nf6 gxh7+ Nxh5 Bg6#',
  englund: 'd4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#',
  noah: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4',
  reti: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 Qd8+ Kxd8 Bg5+ Kc7 Bd8#',
  damiano: 'e4 e5 Nf3 f6 Nxe5 fxe5 Qh5+ Ke7 Qxe5+ Kf7 Bc4+ Kg6 Qf5+ Kh6 d4+ g5 h4 Kg7 Qf7#',
  lasker: 'd4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+ Rxg1 Bg4+ Kf1 Qd4',
  vienna: 'e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Bb3 Nc6 Nb5 g6 Qf3 f5 Qd5 Qe7 Nxc7+ Kd8 Nxa8',
};

for (const [name, pgn] of Object.entries(LINES)) {
  const c = new Chess();
  const sans = pgn.split(/\s+/);
  let ok = true;
  const played = [];
  for (const san of sans) {
    try {
      const m = c.move(san);
      played.push(m.san);
    } catch (e) {
      console.log(`\n❌ ${name}: fallo en "${san}" (jugadas ok: ${played.join(' ')})`);
      console.log('   FEN:', c.fen());
      console.log('   legales:', c.moves().join(' '));
      ok = false;
      break;
    }
  }
  if (!ok) continue;
  const check = c.isCheckmate() ? 'MATE' : c.isCheck() ? 'jaque' : 'sin jaque';
  console.log(`✅ ${name.padEnd(20)} ${played.length} ply  ${check.padEnd(6)}  ${c.fen()}`);
  if (c.isCheckmate()) {
    // confirm no legal moves
    console.log('   respuestas legales:', c.moves().length);
  }
}
