import { Chess } from './vendor/chess.js';
import { TRAPS, FAMILIES, getTrap, sideName, opposite } from './data.js';
import { OPENINGS, getOpening, getVariation, openingKey, totalVariations, allVariations } from './openings.js';
import { Board, pieceSrc } from './board.js';
import { Sound } from './sound.js';
import {
  getNode,
  evalInfo,
  pvToSan,
  statsOf,
  moveStats,
  analysisUrl,
  LI_LEVELS,
  levelById,
  queryLichessExplorer,
  fetchDailyPuzzle,
  fetchUserGames,
  fetchTvChannels,
  fetchTopBroadcasts,
  miniBoardHTML,
  DATA_GENERATED_AT,
  puzzleUrl,
  tvEmbedUrl,
  tokenCreateUrl,
  formatDateTime,
  timeAgo,
  fmtNum,
  fmtPct,
} from './lichess.js';
import { analyzeGames, parsePgnGames } from './radar.js';
import { Stockfish } from './engine.js';

/* ============================================================
   Constantes
   ============================================================ */
const STORE_KEY = 'trampas-apertura-v1';
const XP = { learned: 15, executed: 30, survived: 25 };
const OPENING_XP = { learned: 10, practiced: 20, quiz: 15 };
const RANKS = [
  { at: 0, name: 'Peón' },
  { at: 150, name: 'Caballo' },
  { at: 400, name: 'Alfil' },
  { at: 750, name: 'Torre' },
  { at: 1200, name: 'Dama' },
  { at: 1800, name: 'Rey' },
  { at: 2400, name: 'Gran Maestro' },
];
const VERDICT = {
  best: { sym: '!!', cls: 'best', label: 'Mejor jugada' },
  trap: { sym: '!?', cls: 'trap', label: 'Trampa' },
  blunder: { sym: '??', cls: 'blunder', label: 'Error' },
  only: { sym: '!', cls: 'only', label: 'Única' },
  good: { sym: '!', cls: 'good', label: 'Buena' },
  book: { sym: '', cls: 'book', label: 'De libro' },
  key: { sym: '★', cls: 'best', label: 'Jugada clave' },
};
const PIECE_ES = { p: 'peón', n: 'caballo', b: 'alfil', r: 'torre', q: 'dama', k: 'rey' };
const MODE_LABEL = { learn: 'Aprender', execute: 'Atacar', survive: 'Defenderte' };
const AWARD_LABEL = { learned: 'Aprender', executed: 'Atacar', survived: 'Defenderte', practiced: 'Práctica', quiz: 'Reto' };
const awardLabel = (kind) =>
  state.view === 'openings' ? { learned: 'Lección', practiced: 'Práctica', quiz: 'Reto' }[kind] || kind : AWARD_LABEL[kind];

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const turnAt = (ply) => (ply % 2 === 0 ? 'white' : 'black');
const colorOf = (game) => (game.turn() === 'w' ? 'white' : 'black');
const article = (p) => (p === 'q' || p === 'r' ? 'la' : 'el');
const isMobile = () => window.matchMedia('(max-width: 860px)').matches;

/* ============================================================
   Estado
   ============================================================ */
const sound = new Sound();
const state = {
  view: 'traps',
  trapId: TRAPS[0].id,
  openingId: OPENINGS[0].id,
  variationId: OPENINGS[0].variations[0].id,
  practiceSide: null,
  quizPly: null,
  quizSide: null,
  quizExpected: null,
  quizBad: null,
  quizReady: false,
  mode: 'learn',
  orientation: 'white',
  game: new Chess(),
  ply: 0,
  cursor: 0,
  lastMove: null,
  lastNote: null,
  animateNext: false,
  log: [],
  attempts: 0,
  hintLevel: 0,
  busy: false,
  finished: false,
  waitingDefense: false,
  outcome: null,
  outcomeText: '',
  feedback: null,
  result: null,
  autoPlay: false,
  autoToken: 0,
  run: 0,
  timer: null,
  query: '',
  family: 'all',
  pendingOnly: false,
  popularOnly: false,
};

function currentVariation() {
  const opening = getOpening(state.openingId) || OPENINGS[0];
  const variation = getVariation(opening, state.variationId) || opening.variations[0];
  return { opening, variation };
}

function lesson() {
  if (state.view === 'openings') {
    const { opening, variation } = currentVariation();
    return {
      ...variation,
      side: opening.side,
      moves: variation.line,
      intro: variation.idea,
      keyIdea: variation.plan,
      finishNote: variation.finish,
      result: 'lesson',
      isOpening: true,
      opening,
    };
  }
  return getTrap(state.trapId);
}

/* ============================================================
   Almacenamiento
   ============================================================ */
function loadStore() {
  const fresh = { traps: {}, openings: {}, sound: true, welcomed: false };
  let raw = null;
  try {
    raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
  } catch {
    raw = null;
  }
  if (!raw || typeof raw !== 'object') return fresh;
  const s = { traps: {}, openings: {}, sound: raw.sound !== false, welcomed: !!raw.welcomed };
  for (const [id, v] of Object.entries(raw.traps || {})) {
    if (!getTrap(id) || !v) continue;
    s.traps[id] = {
      learned: !!v.learned,
      executed: !!v.executed,
      survived: !!v.survived,
      fallen: !!v.fallen,
    };
  }
  for (const [key, v] of Object.entries(raw.openings || {})) {
    if (!v || typeof key !== 'string') continue;
    const [oid, vid] = key.split('/');
    const o = getOpening(oid);
    if (!o || !getVariation(o, vid)) continue;
    s.openings[key] = { learned: !!v.learned, practiced: !!v.practiced, quiz: !!v.quiz };
  }
  return s;
}

function saveStore() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    /* localStorage puede estar bloqueado; el progreso vive en memoria */
  }
}

let store = loadStore();

/* ---------- Ajustes de Lichess (fuente del explorador y token opcional) ---------- */
const LICHESS_SETTINGS_KEY = 'trampas-lichess-v1';
function loadLichessSettings() {
  const fresh = { source: 'masters', token: '', liveTab: 'user' };
  try {
    const raw = JSON.parse(localStorage.getItem(LICHESS_SETTINGS_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return fresh;
    return {
      source: LI_LEVELS.some((l) => l.id === raw.source) ? raw.source : 'masters',
      token: typeof raw.token === 'string' ? raw.token : '',
      liveTab: raw.liveTab === 'pgn' ? 'pgn' : 'user',
    };
  } catch {
    return fresh;
  }
}
function saveLichessSettings() {
  try {
    localStorage.setItem(LICHESS_SETTINGS_KEY, JSON.stringify(lsSettings));
  } catch {
    /* sin almacenamiento */
  }
}
let lsSettings = loadLichessSettings();

/* ---------- Ajustes de vista (tablero grande, tema y biblioteca) ---------- */
const VIEW_SETTINGS_KEY = 'trampas-view-v1';
const BOARD_THEMES = [
  { id: 'verde', name: 'Verde clásico' },
  { id: 'madera', name: 'Madera' },
  { id: 'azul', name: 'Azul noche' },
  { id: 'piedra', name: 'Piedra' },
];
function loadViewSettings() {
  const fresh = { theme: 'verde', sidebarCollapsed: false };
  try {
    const raw = JSON.parse(localStorage.getItem(VIEW_SETTINGS_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return fresh;
    return {
      theme: BOARD_THEMES.some((t) => t.id === raw.theme) ? raw.theme : 'verde',
      sidebarCollapsed: !!raw.sidebarCollapsed,
    };
  } catch {
    return fresh;
  }
}
let viewSettings = loadViewSettings();
function saveViewSettings() {
  if (!isMobile()) viewSettings.sidebarCollapsed = document.body.classList.contains('sidebar-collapsed');
  try {
    localStorage.setItem(VIEW_SETTINGS_KEY, JSON.stringify(viewSettings));
  } catch {
    /* sin almacenamiento */
  }
}
function applyBoardTheme(id) {
  const t = BOARD_THEMES.find((x) => x.id === id) || BOARD_THEMES[0];
  viewSettings.theme = t.id;
  document.documentElement.dataset.board = t.id;
  return t;
}
function cycleBoardTheme() {
  const i = BOARD_THEMES.findIndex((t) => t.id === viewSettings.theme);
  const next = BOARD_THEMES[(i + 1) % BOARD_THEMES.length];
  applyBoardTheme(next.id);
  saveViewSettings();
  renderEvalRail();
  toast(`Tema del tablero: ${next.name}`);
}

const record = (id = state.trapId) => store.traps[id] || {};
const isDominated = (id) => {
  const r = record(id);
  return !!(r.learned && r.executed && r.survived);
};
const dominatedCount = () => TRAPS.filter((t) => isDominated(t.id)).length;
const variationRecord = (key) => store.openings[key] || {};
const variationDone = (key) => {
  const r = variationRecord(key);
  return !!(r.learned && r.practiced && r.quiz);
};
const openingDoneCount = (opening) => opening.variations.filter((v) => variationDone(openingKey(opening, v))).length;
const openingsDone = () => OPENINGS.reduce((n, o) => n + openingDoneCount(o), 0);
const totalXp = () => {
  let xp = 0;
  for (const r of Object.values(store.traps)) {
    xp += (r.learned ? XP.learned : 0) + (r.executed ? XP.executed : 0) + (r.survived ? XP.survived : 0);
  }
  for (const r of Object.values(store.openings)) {
    xp += (r.learned ? OPENING_XP.learned : 0) + (r.practiced ? OPENING_XP.practiced : 0) + (r.quiz ? OPENING_XP.quiz : 0);
  }
  return xp;
};

function rankFor(xp) {
  let index = 0;
  for (let i = 0; i < RANKS.length; i++) if (xp >= RANKS[i].at) index = i;
  const cur = RANKS[index];
  const next = RANKS[index + 1] || null;
  const pct = next ? Math.round(((xp - cur.at) / (next.at - cur.at)) * 100) : 100;
  return { index, name: cur.name, next, pct: Math.max(0, Math.min(100, pct)) };
}

/* ============================================================
   Utilidades de ajedrez
   ============================================================ */
function lineState(n, t = lesson()) {
  const game = new Chess();
  let last = null;
  for (let i = 0; i < n; i++) last = game.move(t.moves[i].san);
  return { game, last };
}

function fenAfterMoves(moves, n) {
  const game = new Chess();
  for (let i = 0; i < n; i++) game.move(moves[i].san);
  return game.fen();
}

/* ---------- Popularidad según la base de maestros (datos precalculados) ---------- */
let popularityCache = null;
function popularity() {
  if (popularityCache) return popularityCache;
  const traps = {};
  for (const t of TRAPS) {
    const criticalFen = fenAfterMoves(t.moves, t.criticalPly);
    const exp = getNode(criticalFen)?.m || null;
    const st = statsOf(exp);
    const blunder = t.moves[t.criticalPly]?.san || '';
    const ms = moveStats(exp, blunder);
    const safePct = (t.safe || []).reduce((n, s) => n + moveStats(exp, s.san).pct, 0);
    traps[t.id] = { weight: st.total, fallPct: ms.pct, safePct, blunder, criticalFen, exp };
  }
  const openings = {};
  for (const o of OPENINGS) {
    let best = { weight: 0, variation: null, finalFen: '' };
    for (const v of o.variations) {
      const finalFen = fenAfterMoves(v.line, v.line.length);
      const total = statsOf(getNode(finalFen)?.m || null).total;
      if (total > best.weight) best = { weight: total, variation: v, finalFen };
    }
    openings[o.id] = best;
  }
  const median = (arr) => {
    const positive = arr.filter((n) => n > 0).sort((a, b) => a - b);
    return positive.length ? positive[Math.floor(positive.length / 2)] : Infinity;
  };
  const trapThreshold = median(Object.values(traps).map((x) => x.weight));
  const openThreshold = median(Object.values(openings).map((x) => x.weight));
  popularityCache = { traps, openings, trapThreshold, openThreshold };
  return popularityCache;
}
function isTrapPopular(t) {
  const p = popularity();
  return p.traps[t.id].weight > 0 && p.traps[t.id].weight >= p.trapThreshold;
}
function isOpeningPopular(o) {
  const p = popularity();
  return p.openings[o.id].weight > 0 && p.openings[o.id].weight >= p.openThreshold;
}

function kingSquare(game, color) {
  for (const row of game.board()) {
    for (const p of row) {
      if (p && p.type === 'k' && p.color === color) return p.square;
    }
  }
  return null;
}

function resultLabel(t) {
  if (t.result === 'material') return 'Gana pieza';
  let idx = -1;
  t.moves.forEach((m, i) => {
    if (m.san.includes('#')) idx = i;
  });
  if (idx === -1) return 'Mate';
  return `Mate en ${Math.ceil((idx + 1) / 2)}`;
}

const starsFor = (t) => '★'.repeat(t.difficulty) + '☆'.repeat(3 - t.difficulty);
const famName = (id) => FAMILIES.find((f) => f.id === id)?.name || '';
function currentUserSide() {
  if (state.view === 'openings') {
    const { opening } = currentVariation();
    if (state.mode === 'quiz') return state.quizSide || opening.side;
    if (state.mode === 'execute') {
      return state.practiceSide === 'white' || state.practiceSide === 'black' ? state.practiceSide : opening.side;
    }
    return opening.side;
  }
  return lesson().side;
}

const modeOrientation = () => {
  if (state.view === 'openings') return currentUserSide();
  return state.mode === 'survive' ? opposite(lesson().side) : lesson().side;
};
const moveLabel = (ply, san) => `${Math.floor(ply / 2) + 1}${ply % 2 === 0 ? '.' : '...'} ${san}`;

function soundFor(mv) {
  if (!mv) return;
  if (mv.san?.includes('#')) sound.play('check');
  else if (mv.san?.includes('+')) sound.play('check');
  else if (mv.captured) sound.play('capture');
  else sound.play('move');
}

function pushLog(mv, entry, you, ply) {
  state.log.push({ san: mv.san, note: entry?.note || '', you, ply, verdict: entry?.verdict });
}

/* ============================================================
   Referencias DOM
   ============================================================ */
const els = {
  board: $('#board'),
  boardShell: $('#boardShell'),
  boardControls: $('#boardControls'),
  statusBar: $('#statusBar'),
  statusText: $('#statusText'),
  statusDot: $('#statusDot'),
  stageEco: $('#stageEco'),
  stageFamily: $('#stageFamily'),
  stageSideBadge: $('#stageSideBadge'),
  stageResult: $('#stageResult'),
  stageStars: $('#stageStars'),
  stageTitle: $('#stageTitle'),
  stageTagline: $('#stageTagline'),
  modeTabs: $('#modeTabs'),
  panelContent: $('#panelContent'),
  panelFoot: $('#panelFoot'),
  trapList: $('#trapList'),
  resultCount: $('#resultCount'),
  familyChips: $('#familyChips'),
  searchInput: $('#searchInput'),
  pendingBtn: $('#pendingBtn'),
  popularBtn: $('#popularBtn'),
  radarBtn: $('#radarBtn'),
  liveBtn: $('#liveBtn'),
  analyzeLink: $('#analyzeLink'),
  engineBtn: $('#engineBtn'),
  themeBtn: $('#themeBtn'),
  shareBtn: $('#shareBtn'),
  sidebar: $('#sidebar'),
  scrim: $('#scrim'),
  menuBtn: $('#menuBtn'),
  closeSidebar: $('#closeSidebar'),
  soundBtn: $('#soundBtn'),
  helpBtn: $('#helpBtn'),
  helpDialog: $('#helpDialog'),
  welcomeDialog: $('#welcomeDialog'),
  resetBtn: $('#resetBtn'),
  startBtn: $('#startBtn'),
  browseBtn: $('#browseBtn'),
  flipBtn: $('#flipBtn'),
  brand: $('#brand'),
  resultLayer: $('#resultLayer'),
  hintLine: $('#hintLine'),
  toast: $('#toast'),
  rankName: $('#rankName'),
  xpText: $('#xpText'),
  xpFill: $('#xpFill'),
  xpWidget: $('#xpWidget'),
  progressRing: $('#progressRing'),
  ringLabel: $('#ringLabel'),
  sideDominated: $('#sideDominated'),
  sideProgressLabel: $('#sideProgressLabel'),
  sideFootText: $('#sideFootText'),
  viewSwitch: $('#viewSwitch'),
  openingsBtn: $('#openingsBtn'),
};

let board = null;
let toastTimer = null;

/* ============================================================
   Inicialización
   ============================================================ */
function init() {
  document.body.classList.toggle('muted', !store.sound);
  sound.enabled = store.sound;

  // Vista: tema del tablero y biblioteca plegada (solo escritorio)
  applyBoardTheme(viewSettings.theme);
  if (viewSettings.sidebarCollapsed && !isMobile()) document.body.classList.add('sidebar-collapsed');
  if (els.menuBtn) {
    els.menuBtn.setAttribute('aria-expanded', String(isMobile() ? false : !viewSettings.sidebarCollapsed));
  }

  board = new Board(els.board, { onMove: onBoardMove });
  const totalPlies =
    TRAPS.reduce((n, t) => n + t.moves.length, 0) +
    OPENINGS.reduce((n, o) => n + o.variations.reduce((m, v) => m + v.line.length, 0), 0);
  const wt = $('#welcomeTrapCount');
  const wv = $('#welcomeVariationCount');
  const wp = $('#welcomePlies');
  if (wt) wt.textContent = TRAPS.length;
  if (wv) wv.textContent = totalVariations;
  if (wp) wp.textContent = totalPlies;
  const ho = $('#helpOpeningCount');
  const hv = $('#helpVariationCount');
  if (ho) ho.textContent = OPENINGS.length;
  if (hv) hv.textContent = totalVariations;
  renderChips();
  bindEvents();
  renderViewChrome();
  renderStats();
  selectTrap(TRAPS[0].id);
  preloadPieces();
  registerServiceWorker();

  if (!store.welcomed) {
    setTimeout(() => {
      if (!store.welcomed) showDialog('welcomeDialog');
    }, 700);
  }
}

function preloadPieces() {
  for (const c of ['w', 'b']) for (const t of ['k', 'q', 'r', 'b', 'n', 'p']) {
    const img = new Image();
    img.src = pieceSrc(c, t);
  }
}

function showDialog(id) {
  const d = document.getElementById(id);
  if (d && !d.open) d.showModal();
}

/* ============================================================
   Eventos
   ============================================================ */
function bindEvents() {
  els.menuBtn.addEventListener('click', toggleSidebar);
  els.closeSidebar.addEventListener('click', () => {
    if (isMobile()) closeSidebar();
    else collapseSidebar();
  });
  els.scrim.addEventListener('click', closeSidebar);
  if (els.themeBtn) els.themeBtn.addEventListener('click', cycleBoardTheme);
  els.soundBtn.addEventListener('click', toggleSound);
  els.helpBtn.addEventListener('click', () => showDialog('helpDialog'));
  els.flipBtn.addEventListener('click', flipBoard);
  els.brand.addEventListener('click', (e) => {
    e.preventDefault();
    if (state.view === 'openings') selectOpening(OPENINGS[0].id);
    else selectTrap(TRAPS[0].id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  els.viewSwitch.addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]');
    if (b) setView(b.dataset.view);
  });

  els.modeTabs.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mode]');
    if (b) setMode(b.dataset.mode);
  });

  els.familyChips.addEventListener('click', (e) => {
    const b = e.target.closest('[data-family]');
    if (!b) return;
    state.family = b.dataset.family;
    renderChips();
    renderLibrary();
  });

  els.searchInput.addEventListener('input', () => {
    state.query = els.searchInput.value;
    renderLibrary();
  });

  els.pendingBtn.addEventListener('click', () => {
    state.pendingOnly = !state.pendingOnly;
    els.pendingBtn.setAttribute('aria-pressed', String(state.pendingOnly));
    renderLibrary();
  });

  els.popularBtn.addEventListener('click', () => {
    state.popularOnly = !state.popularOnly;
    els.popularBtn.setAttribute('aria-pressed', String(state.popularOnly));
    renderLibrary();
  });

  els.radarBtn.addEventListener('click', openRadar);
  els.liveBtn.addEventListener('click', openLive);
  if (els.shareBtn) els.shareBtn.addEventListener('click', openShare);
  if (els.engineBtn) els.engineBtn.addEventListener('click', openEngine);

  els.trapList.addEventListener('click', (e) => {
    const b = e.target.closest('[data-id]');
    if (!b) return;
    if (state.view === 'openings') selectOpening(b.dataset.id, { scroll: true });
    else selectTrap(b.dataset.id, { scroll: true });
  });

  els.boardControls.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (b) handleAction(b.dataset.act);
  });
  els.panelFoot.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (b) handleAction(b.dataset.act);
  });
  els.panelContent.addEventListener('click', (e) => {
    const ps = e.target.closest('[data-practice-side]');
    if (ps) {
      setPracticeSide(ps.dataset.practiceSide);
      return;
    }
    const v = e.target.closest('[data-var]');
    if (v) {
      selectVariation(v.dataset.var, { keepMode: false });
      return;
    }
    const m = e.target.closest('[data-move]');
    if (m && state.mode === 'learn') {
      stopAuto();
      learnGo(Number(m.dataset.move));
    }
  });

  els.resultLayer.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) {
      if (e.target === els.resultLayer) hideResult();
      return;
    }
    const act = b.dataset.act;
    if (act === 'next') nextLesson();
    else if (act === 'retry') resetCurrent();
    else if (act === 'learn') gotoLearn(Number(b.dataset.ply || 0));
    else if (act === 'close') hideResult();
  });

  $$('[data-close]').forEach((b) =>
    b.addEventListener('click', () => {
      const d = document.getElementById(b.dataset.close);
      if (d) d.close();
    }),
  );

  els.welcomeDialog.addEventListener('close', () => {
    if (!store.welcomed) {
      store.welcomed = true;
      saveStore();
    }
  });
  els.startBtn.addEventListener('click', () => {
    store.welcomed = true;
    saveStore();
    els.welcomeDialog.close();
    setView('traps');
    selectTrap(TRAPS[0].id);
  });
  els.openingsBtn.addEventListener('click', () => {
    store.welcomed = true;
    saveStore();
    els.welcomeDialog.close();
    setView('openings');
    if (isMobile()) setTimeout(() => $('#stage').scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  });
  els.browseBtn.addEventListener('click', () => {
    store.welcomed = true;
    saveStore();
    els.welcomeDialog.close();
    openSidebar();
  });
  els.resetBtn.addEventListener('click', resetProgress);

  document.addEventListener('keydown', onKeydown);
  window.addEventListener('resize', () => {
    if (!isMobile()) {
      els.sidebar.classList.remove('open');
      els.scrim.hidden = true;
      document.body.style.overflow = '';
    }
    els.menuBtn.setAttribute(
      'aria-expanded',
      String(isMobile() ? els.sidebar.classList.contains('open') : !document.body.classList.contains('sidebar-collapsed')),
    );
  });
  bindExtraEvents();
}

function onKeydown(e) {
  if (document.querySelector('dialog[open]')) return;
  if (e.target.matches('input, textarea, select')) return;
  if (e.key === 'Escape') {
    if (els.sidebar.classList.contains('open')) closeSidebar();
    return;
  }
  if (e.key === 'f' || e.key === 'F') {
    flipBoard();
    return;
  }
  if (state.mode !== 'learn') return;
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    stopAuto();
    learnGo(state.cursor - 1);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    stopAuto();
    learnGo(state.cursor + 1);
  } else if (e.key === ' ') {
    e.preventDefault();
    toggleLearnAuto();
  }
}

/* ============================================================
   Navegación / modos
   ============================================================ */
function scrollToStage() {
  if (!isMobile() || document.querySelector('dialog[open]')) return;
  setTimeout(() => $('#stage').scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
}

function renderViewChrome() {
  $$('.view-btn', els.viewSwitch).forEach((b) => {
    const on = b.dataset.view === state.view;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
  });
  if (els.searchInput) {
    els.searchInput.placeholder = state.view === 'openings' ? 'Buscar apertura, variante…' : 'Buscar trampa, ECO…';
  }
  if (els.sideProgressLabel) {
    els.sideProgressLabel.textContent = state.view === 'openings' ? 'variantes completadas' : 'trampas dominadas';
  }
  if (els.sideFootText) {
    els.sideFootText.textContent =
      state.view === 'openings' ? `Las ${totalVariations} variantes clásicas` : `Las ${TRAPS.length} celadas clásicas`;
  }
  renderModeTabs();
}

function renderModeTabs() {
  const book = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/><path d="M8 7h8M8 11h8"/></svg>`;
  const sword = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 4.5 5 5"/><path d="M17 2 22 7l-3 3-5-5z"/><path d="m14 6-9.5 9.5L3 21l5.5-1.5L18 10"/></svg>`;
  const shield = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/></svg>`;
  const target = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>`;
  const modes =
    state.view === 'openings'
      ? [
          { id: 'learn', label: 'Lección', icon: book },
          { id: 'execute', label: 'Practicar', icon: sword },
          { id: 'quiz', label: 'Reto', icon: target },
        ]
      : [
          { id: 'learn', label: 'Aprender', icon: book },
          { id: 'execute', label: 'Atacar', icon: sword },
          { id: 'survive', label: 'Defenderte', icon: shield },
        ];
  els.modeTabs.innerHTML = modes
    .map(
      (m) =>
        `<button class="mode-tab ${state.mode === m.id ? 'active' : ''}" data-mode="${m.id}" role="tab" aria-selected="${state.mode === m.id}">${m.icon}${m.label}</button>`,
    )
    .join('');
}

function setView(view) {
  if (!['traps', 'openings'].includes(view) || state.view === view) return;
  state.view = view;
  state.mode = 'learn';
  if (view === 'openings') {
    const o = getOpening(state.openingId) || OPENINGS[0];
    state.openingId = o.id;
    if (!getVariation(o, state.variationId)) state.variationId = o.variations[0].id;
    state.practiceSide = o.side;
  }
  state.query = '';
  state.family = 'all';
  state.pendingOnly = false;
  state.popularOnly = false;
  els.searchInput.value = '';
  els.pendingBtn.setAttribute('aria-pressed', 'false');
  if (els.popularBtn) els.popularBtn.setAttribute('aria-pressed', 'false');
  resetRound();
  state.orientation = modeOrientation();
  renderViewChrome();
  board.setOrientation(state.orientation);
  renderAll();
  renderLibrary();
  renderStats();
  renderChips();
  closeSidebar();
  scrollToStage();
}

function selectOpening(id, { scroll = false } = {}) {
  const o = getOpening(id);
  if (!o) return;
  state.view = 'openings';
  state.openingId = id;
  state.variationId = o.variations[0].id;
  state.practiceSide = o.side;
  state.mode = 'learn';
  resetRound();
  state.orientation = modeOrientation();
  renderViewChrome();
  board.setOrientation(state.orientation);
  renderAll();
  renderLibrary();
  renderStats();
  closeSidebar();
  if (scroll) scrollToStage();
}

function selectVariation(id, { keepMode = true } = {}) {
  if (state.view !== 'openings') return;
  const { opening } = currentVariation();
  if (!getVariation(opening, id)) return;
  state.variationId = id;
  if (state.practiceSide !== 'white' && state.practiceSide !== 'black') state.practiceSide = opening.side;
  if (!keepMode) state.mode = 'learn';
  resetRound();
  state.orientation = modeOrientation();
  board.setOrientation(state.orientation);
  renderAll();
  renderLibrary();
  runModeSetup();
}

function setPracticeSide(side) {
  if (state.view !== 'openings' || state.mode !== 'execute') return;
  if (!['white', 'black'].includes(side) || state.practiceSide === side) return;
  state.practiceSide = side;
  resetRound();
  state.orientation = currentUserSide();
  board.setOrientation(state.orientation);
  renderAll();
  runModeSetup();
}

function selectTrap(id, { keepMode = false, scroll = false } = {}) {
  if (!getTrap(id)) return;
  state.view = 'traps';
  state.trapId = id;
  if (!keepMode) state.mode = 'learn';
  resetRound();
  state.orientation = modeOrientation();
  renderViewChrome();
  board.setOrientation(state.orientation);
  renderAll();
  renderLibrary();
  renderStats();
  runModeSetup();
  closeSidebar();
  if (scroll) scrollToStage();
}

function setMode(mode) {
  if (mode === state.mode) return;
  if (!['learn', 'execute', 'survive', 'quiz'].includes(mode)) return;
  if (state.view === 'openings' && mode === 'survive') return;
  if (state.view === 'traps' && mode === 'quiz') return;
  if (state.view === 'openings' && mode === 'execute' && state.practiceSide !== 'white' && state.practiceSide !== 'black') {
    state.practiceSide = currentVariation().opening.side;
  }
  state.mode = mode;
  resetRound();
  state.orientation = modeOrientation();
  board.setOrientation(state.orientation);
  renderAll();
  runModeSetup();
}

function resetRound() {
  state.run++;
  if (state.timer) {
    clearTimeout(state.timer);
    state.timer = null;
  }
  state.autoToken++;
  state.autoPlay = false;
  state.game = new Chess();
  state.ply = 0;
  state.cursor = 0;
  state.lastMove = null;
  state.lastNote = null;
  state.animateNext = false;
  state.log = [];
  state.attempts = 0;
  state.hintLevel = 0;
  state.busy = false;
  state.finished = false;
  state.waitingDefense = false;
  state.outcome = null;
  state.outcomeText = '';
  state.quizPly = null;
  state.quizSide = null;
  state.quizExpected = null;
  state.quizBad = null;
  state.quizReady = false;
  state.feedback = null;
  state.result = null;
  hideResult();
  hideHint();
}

function resetCurrent() {
  resetRound();
  renderAll();
  runModeSetup();
}

function runModeSetup() {
  if (state.mode === 'execute') startExecute();
  else if (state.mode === 'survive') startSurvive();
  else if (state.mode === 'quiz') startQuiz();
}

function nextTrap() {
  const i = TRAPS.findIndex((t) => t.id === state.trapId);
  const n = TRAPS[(i + 1) % TRAPS.length];
  selectTrap(n.id, { keepMode: true, scroll: true });
}

function nextLesson() {
  if (state.view !== 'openings') {
    nextTrap();
    return;
  }
  const list = allVariations();
  const { opening, variation } = currentVariation();
  const key = openingKey(opening, variation);
  const idx = list.findIndex((x) => openingKey(x.opening, x.variation) === key);
  const next = list[(idx + 1) % list.length];
  state.view = 'openings';
  state.openingId = next.opening.id;
  state.variationId = next.variation.id;
  state.mode = 'learn';
  resetRound();
  state.orientation = modeOrientation();
  renderViewChrome();
  board.setOrientation(state.orientation);
  renderAll();
  renderLibrary();
  renderStats();
  runModeSetup();
  closeSidebar();
  scrollToStage();
}

function gotoLearn(ply) {
  hideResult();
  setMode('learn');
  if (ply > 0) learnGo(Math.min(ply, lesson().moves.length));
}

function flipBoard() {
  if (!board) return;
  board.flip();
  state.orientation = board.orientation;
  renderEvalRail();
}

/* ============================================================
   Aprender
   ============================================================ */
function startLearn() {
  renderAll();
}

function learnGo(n, { animate = true } = {}) {
  const t = lesson();
  const target = Math.max(0, Math.min(t.moves.length, n));
  const prev = state.cursor;
  const { game, last } = lineState(target, t);
  state.game = game;
  state.cursor = target;
  state.lastMove = last ? { from: last.from, to: last.to } : null;
  state.lastNote = target > 0 ? t.moves[target - 1] : null;
  state.animateNext = animate && target === prev + 1;
  if (target === 0) state.feedback = null;
  if (target > prev && last) soundFor(last);
  renderAll();
}

function toggleLearnAuto() {
  if (state.mode !== 'learn') return;
  if (state.autoPlay) {
    stopAuto();
    return;
  }
  const t = lesson();
  if (state.cursor >= t.moves.length) learnGo(0);
  state.autoPlay = true;
  const token = ++state.autoToken;
  renderControls();
  (async () => {
    while (state.autoPlay && token === state.autoToken) {
      await sleep(1650);
      if (!state.autoPlay || token !== state.autoToken) return;
      if (state.cursor >= lesson().moves.length) break;
      learnGo(state.cursor + 1);
    }
    if (token === state.autoToken) {
      state.autoPlay = false;
      renderControls();
    }
  })();
}

function stopAuto() {
  if (!state.autoPlay) return;
  state.autoPlay = false;
  state.autoToken++;
  renderControls();
}

/* ============================================================
   Atacar
   ============================================================ */
function startExecute() {
  const side = currentUserSide();
  if (side === 'white') {
    state.busy = false;
    state.feedback = {
      type: 'gold',
      text: state.view === 'openings' ? 'Tu turno. Reproduce la variante.' : 'Tu turno. Ejecuta la primera jugada de la trampa.',
    };
    renderAll();
  } else {
    state.busy = true;
    state.feedback = { type: 'think', text: 'El rival abre la partida…' };
    renderAll();
    scheduleScripted(760);
  }
}

function scheduleScripted(delay) {
  const token = state.run;
  state.busy = true;
  if (!state.feedback) state.feedback = { type: 'think', text: 'El rival responde…' };
  renderAll();
  state.timer = setTimeout(() => {
    if (token !== state.run) return;
    state.timer = null;
    playScripted();
  }, delay);
}

function playScripted() {
  const t = lesson();
  const entry = t.moves[state.ply];
  if (!entry) {
    state.busy = false;
    state.finished = true;
    finishExecute();
    return;
  }
  let mv;
  try {
    mv = state.game.move(entry.san);
  } catch (err) {
    console.error('Jugada de guion ilegal', entry.san, err);
    state.busy = false;
    return;
  }
  if (!mv) return;
  state.ply++;
  state.animateNext = true;
  state.lastMove = { from: mv.from, to: mv.to };
  state.lastNote = entry;
  pushLog(mv, entry, turnAt(state.ply - 1) === currentUserSide(), state.ply - 1);
  state.busy = false;
  state.feedback = {
    type: entry.verdict === 'blunder' ? 'warn' : 'info',
    text: `${entry.san} · ${entry.note}`,
  };
  soundFor(mv);
  renderAll();
  if (state.ply >= t.moves.length) {
    finishExecute();
    return;
  }
  if (colorOf(state.game) !== currentUserSide()) scheduleScripted(540);
}

function handleExecuteMove(mv) {
  const t = lesson();
  const entry = t.moves[state.ply];
  if (!entry) return;

  if (mv.san !== entry.san) {
    state.attempts++;
    state.hintLevel = Math.min(3, state.hintLevel + 1);
    const expected = state.game.moves({ verbose: true }).find((m) => m.san === entry.san);
    let hint = '';
    if (state.hintLevel === 1 && expected) {
      hint = `Pista: la jugada correcta mueve ${article(expected.piece)} ${PIECE_ES[expected.piece]}.`;
    } else if (state.hintLevel === 2 && expected) {
      hint = `Pista: esa pieza sale de ${expected.from}.`;
    } else {
      hint = `La jugada es ${entry.san}. Puedes jugarla o pulsar «Ver solución».`;
    }
    state.feedback = {
      type: 'bad',
      text:
        state.attempts === 1
          ? `Esa no es la jugada de ${state.view === 'openings' ? 'la línea' : 'la trampa'}. Fíjate en las piezas que aún no se han movido.`
          : `Esa no es. Llevas ${state.attempts} intentos fallidos.`,
    };
    sound.play('error');
    renderAll();
    board.flashSquare(mv.to, 'bad');
    showHint(hint);
    if (state.hintLevel >= 2 && expected) board.select(expected.from);
    return;
  }

  state.game.move(mv);
  state.ply++;
  state.animateNext = true;
  state.lastMove = { from: mv.from, to: mv.to };
  state.lastNote = entry;
  pushLog(mv, entry, true, state.ply - 1);
  state.attempts = 0;
  state.hintLevel = 0;
  hideHint();
  state.feedback = { type: 'ok', text: `${mv.san} · ${entry.note}` };
  soundFor(mv);
  if (state.ply >= t.moves.length) {
    renderAll();
    finishExecute();
    return;
  }
  renderAll();
  scheduleScripted(560);
}

function finishExecute() {
  if (state.view === 'openings') {
    finishPractice();
    return;
  }
  hideHint();
  const t = lesson();
  const res = award('executed');
  state.finished = true;
  state.outcome = 'success';
  const all = isDominated(t.id);
  const text = t.finishNote + (all ? ' Los tres sellos son tuyos: esta trampa está dominada.' : '');
  state.outcomeText = text;
  renderAll();
  sound.play('success');
  showResult({
    kind: 'success',
    kicker: 'Modo atacar',
    icon: '♛',
    title: all ? '¡Trampa dominada!' : '¡Trampa ejecutada!',
    text,
    xp: res.xp,
    learnPly: t.moves.length,
  });
}

function finishPractice() {
  hideHint();
  const { opening, variation } = currentVariation();
  const key = openingKey(opening, variation);
  const res = award('practiced');
  state.finished = true;
  state.busy = false;
  state.outcome = 'success';
  const done = variationDone(key);
  const text =
    `Has reproducido «${variation.name}» de la lección «${opening.name}». ${variation.finish}` +
    (done ? ' Lección, práctica y reto completados: variante dominada.' : '');
  state.outcomeText = text;
  renderAll();
  sound.play('success');
  showResult({
    kind: 'success',
    kicker: 'Modo practicar',
    icon: '♛',
    title: done ? '¡Variante dominada!' : '¡Variante practicada!',
    text,
    xp: res.xp,
    learnPly: variation.line.length,
  });
}

function revealSolution() {
  if (state.mode === 'quiz') {
    quizSolution();
    return;
  }
  if (state.mode !== 'execute' || state.busy || state.finished) return;
  const t = lesson();
  state.run++;
  if (state.timer) {
    clearTimeout(state.timer);
    state.timer = null;
  }
  const token = state.run;
  state.attempts = 0;
  state.hintLevel = 0;
  hideHint();
  state.busy = true;
  state.feedback = { type: 'gold', text: 'Solución: mira la línea completa.' };
  renderAll();
  (async () => {
    for (let i = state.ply; i < t.moves.length; i++) {
      await sleep(620);
      if (token !== state.run) return;
      const entry = t.moves[i];
      let mv;
      try {
        mv = state.game.move(entry.san);
      } catch (err) {
        console.error(err);
        break;
      }
      state.ply = i + 1;
      state.animateNext = true;
      state.lastMove = { from: mv.from, to: mv.to };
      state.lastNote = entry;
      pushLog(mv, entry, turnAt(i) === currentUserSide(), i);
      soundFor(mv);
      renderAll();
    }
    if (token !== state.run) return;
    state.busy = false;
    state.finished = true;
    state.outcome = 'solution';
    state.outcomeText = 'Esta es la línea completa. Ahora inténtalo sin ayuda: recordar la idea vale más que memorizar las jugadas.';
    state.feedback = { type: 'gold', text: 'Línea completada. Ahora inténtalo sin ayuda.' };
    renderAll();
    showResult({
      kind: 'solution',
      kicker: state.view === 'openings' ? 'Modo practicar' : 'Modo atacar',
      icon: '◎',
      title: 'Solución mostrada',
      text: state.outcomeText,
      learnPly: t.moves.length,
    });
  })();
}

/* ============================================================
   Defenderte
   ============================================================ */
async function startSurvive() {
  const t = lesson();
  const token = state.run;
  state.busy = true;
  state.waitingDefense = false;
  state.feedback = null;
  renderAll();
  for (let i = 0; i < t.criticalPly; i++) {
    await sleep(i === 0 ? 700 : 380);
    if (token !== state.run) return;
    const entry = t.moves[i];
    let mv;
    try {
      mv = state.game.move(entry.san);
    } catch (err) {
      console.error(err);
      return;
    }
    state.ply = i + 1;
    state.animateNext = true;
    state.lastMove = { from: mv.from, to: mv.to };
    state.lastNote = entry;
    pushLog(mv, null, turnAt(i) === opposite(t.side), i);
    soundFor(mv);
    renderAll();
  }
  if (token !== state.run) return;
  state.busy = false;
  state.waitingDefense = true;
  state.feedback = {
    type: 'warn',
    text: 'Tu turno: el rival te ha tendido una celada. Una sola jugada decide.',
  };
  renderAll();
}

function skipSetup() {
  if (state.mode !== 'survive' || !state.busy) return;
  state.run++;
  if (state.timer) {
    clearTimeout(state.timer);
    state.timer = null;
  }
  const t = lesson();
  const { game, last } = lineState(t.criticalPly, t);
  state.game = game;
  state.ply = t.criticalPly;
  state.lastMove = last ? { from: last.from, to: last.to } : null;
  state.lastNote = t.moves[t.criticalPly - 1] || null;
  state.animateNext = false;
  state.log = [];
  for (let i = 0; i < t.criticalPly; i++) {
    state.log.push({ san: t.moves[i].san, note: '', you: turnAt(i) === opposite(t.side), ply: i });
  }
  state.busy = false;
  state.waitingDefense = true;
  state.finished = false;
  state.feedback = {
    type: 'warn',
    text: 'Tu turno: el rival te ha tendido una celada. Una sola jugada decide.',
  };
  renderAll();
}

function handleSurviveMove(mv) {
  const t = lesson();
  const bait = t.moves[t.criticalPly];
  state.game.move(mv);
  state.ply = t.criticalPly + 1;
  state.animateNext = true;
  state.lastMove = { from: mv.from, to: mv.to };
  state.lastNote = bait;
  state.waitingDefense = false;
  pushLog(mv, null, true, t.criticalPly);
  soundFor(mv);

  if (mv.san === bait.san) {
    state.finished = true;
    state.busy = true;
    state.outcome = 'fallen';
    state.feedback = { type: 'bad', text: '¡Era el anzuelo! La trampa se cierra…' };
    renderAll();
    sound.play('error');
    const token = state.run;
    setTimeout(() => {
      if (token !== state.run) return;
      playRest(true, token);
    }, 620);
  } else {
    finishAvoided(mv);
  }
}

async function playRest(fallen, token) {
  const t = lesson();
  for (let i = state.ply; i < t.moves.length; i++) {
    await sleep(600);
    if (token !== state.run) return;
    const entry = t.moves[i];
    let mv;
    try {
      mv = state.game.move(entry.san);
    } catch (err) {
      console.error(err);
      break;
    }
    state.ply = i + 1;
    state.animateNext = true;
    state.lastMove = { from: mv.from, to: mv.to };
    state.lastNote = entry;
    pushLog(mv, entry, turnAt(i) === opposite(t.side), i);
    soundFor(mv);
    renderAll();
  }
  if (token !== state.run) return;
  state.busy = false;
  if (fallen) finishFallen();
  else finishDemo();
}

function finishFallen() {
  const t = lesson();
  const rec = store.traps[t.id] || (store.traps[t.id] = {});
  rec.fallen = true;
  saveStore();
  state.finished = true;
  state.busy = false;
  state.waitingDefense = false;
  state.outcome = 'fallen';
  const text = `${t.finishNote} La jugada que abrió la celada fue ${t.moves[t.criticalPly].san}.`;
  state.outcomeText = text;
  state.feedback = { type: 'bad', text: 'La trampa se cerró: así se pierde. Reinténtalo y busca la defensa.' };
  renderAll();
  sound.play('fall');
  showResult({
    kind: 'fallen',
    kicker: 'Modo defenderte',
    icon: '✕',
    title: 'Caíste en la trampa',
    text,
    learnPly: t.criticalPly + 1,
  });
}

function finishAvoided(mv) {
  const t = lesson();
  const safe = (t.safe || []).find((s) => s.san === mv.san);
  const res = award('survived');
  state.finished = true;
  state.waitingDefense = false;
  state.outcome = 'avoided';
  const text = safe
    ? `Tu ${mv.san} desactiva la celada. ${safe.note}`
    : `Tu ${mv.san} no permite la celada. La jugada trampa era ${t.moves[t.criticalPly].san}; cualquier jugada que no caiga en el anzuelo evita esta línea concreta.`;
  state.outcomeText = text;
  state.feedback = { type: 'ok', text: '¡Bien! Evitaste la celada. Ese es el reflejo que buscamos.' };
  renderAll();
  sound.play('success');
  showResult({
    kind: 'avoided',
    kicker: 'Modo defenderte',
    icon: '✓',
    title: '¡Evitaste la trampa!',
    text,
    xp: res.xp,
    learnPly: t.criticalPly,
  });
}

function showTrapDemo() {
  if (state.mode !== 'survive' || state.busy || state.finished) return;
  const t = lesson();
  state.run++;
  if (state.timer) {
    clearTimeout(state.timer);
    state.timer = null;
  }
  const token = state.run;
  const entry = t.moves[t.criticalPly];
  let mv;
  try {
    mv = state.game.move(entry.san);
  } catch (err) {
    console.error(err);
    return;
  }
  state.ply = t.criticalPly + 1;
  state.waitingDefense = false;
  state.finished = true;
  state.busy = true;
  state.animateNext = true;
  state.lastMove = { from: mv.from, to: mv.to };
  state.lastNote = entry;
  pushLog(mv, entry, true, t.criticalPly);
  state.feedback = { type: 'bad', text: 'Así cae la trampa…' };
  soundFor(mv);
  renderAll();
  (async () => {
    await sleep(650);
    if (token !== state.run) return;
    await playRest(false, token);
  })();
}

function finishDemo() {
  const t = lesson();
  state.finished = true;
  state.busy = false;
  state.waitingDefense = false;
  state.outcome = 'demo';
  state.outcomeText = `${t.finishNote} Ahora inténtalo tú: la jugada tentadora era ${t.moves[t.criticalPly].san}, pero había defensa.`;
  state.feedback = { type: 'info', text: 'Así cae la trampa. Ahora inténtalo tú y encuentra la defensa.' };
  renderAll();
  showResult({
    kind: 'demo',
    kicker: 'Modo defenderte',
    icon: '◈',
    title: 'Así caía la trampa',
    text: state.outcomeText,
    learnPly: t.criticalPly + 1,
  });
}

/* ============================================================
   Reto: encuentra el error
   ============================================================ */
async function startQuiz() {
  if (state.view !== 'openings') return;
  const { variation } = currentVariation();
  let pool = variation.line.map((m, i) => ({ m, i })).filter((x) => x.m.key && x.i >= 4);
  if (!pool.length) pool = variation.line.map((m, i) => ({ m, i })).filter((x) => x.m.key);
  if (!pool.length) pool = variation.line.map((m, i) => ({ m, i })).filter((x) => x.i >= 2);
  const pick = pool.length
    ? pool[Math.floor(Math.random() * pool.length)]
    : { m: variation.line[variation.line.length - 1], i: variation.line.length - 1 };

  state.quizPly = pick.i;
  state.quizSide = turnAt(pick.i);
  state.quizExpected = pick.m.san;
  state.quizBad = null;
  state.quizReady = false;
  state.busy = true;
  state.finished = false;
  state.outcome = null;
  state.outcomeText = '';
  state.log = [];
  state.attempts = 0;
  state.hintLevel = 0;
  state.ply = 0;
  state.cursor = 0;
  state.game = new Chess();
  state.lastMove = null;
  state.lastNote = null;
  state.animateNext = false;
  state.orientation = state.quizSide;
  board.setOrientation(state.orientation);
  state.feedback = { type: 'think', text: 'Preparando el reto…' };
  renderAll();

  const token = state.run;
  for (let i = 0; i < state.quizPly; i++) {
    await sleep(i === 0 ? 620 : 340);
    if (token !== state.run) return;
    const entry = variation.line[i];
    let mv;
    try {
      mv = state.game.move(entry.san);
    } catch (err) {
      console.error('Jugada de reto ilegal', entry.san, err);
      state.busy = false;
      return;
    }
    state.ply = i + 1;
    state.animateNext = true;
    state.lastMove = { from: mv.from, to: mv.to };
    pushLog(mv, null, false, i);
    soundFor(mv);
    renderAll();
  }
  if (token !== state.run) return;

  const legal = state.game.moves({ verbose: true }).filter((m) => m.san !== state.quizExpected);
  const scored = legal
    .map((m) => ({ m, score: (m.captured ? 2 : 0) + (m.san.includes('+') ? 1 : 0) }))
    .sort((a, b) => b.score - a.score || a.m.san.localeCompare(b.m.san));
  state.quizBad = scored[0]?.m?.san || null;
  state.quizReady = true;
  state.busy = false;
  state.feedback = { type: 'warn', text: 'Tu turno: encuentra la jugada de la teoría.' };
  renderAll();
}

function handleQuizMove(mv) {
  if (!state.quizReady) return;
  const { opening, variation } = currentVariation();
  const entry = variation.line[state.quizPly];
  if (!entry) return;

  if (mv.san === state.quizExpected) {
    state.game.move(mv);
    state.ply = state.quizPly + 1;
    state.animateNext = true;
    state.lastMove = { from: mv.from, to: mv.to };
    state.lastNote = entry;
    pushLog(mv, entry, true, state.quizPly);
    state.quizReady = false;
    state.finished = true;
    state.busy = false;
    state.outcome = 'success';
    hideHint();
    const res = award('quiz');
    const key = openingKey(opening, variation);
    const all = variationDone(key);
    const text =
      `${entry.note} La candidata ${state.quizBad || 'alternativa'} no era la jugada de la teoría.` +
      (all ? ' Los tres sellos son tuyos: variante dominada.' : '');
    state.outcomeText = text;
    state.feedback = { type: 'ok', text: '¡Correcto! Esa es la jugada de la teoría.' };
    renderAll();
    sound.play('success');
    showResult({
      kind: 'success',
      kicker: 'Reto · Encuentra el error',
      icon: '◈',
      title: all ? '¡Variante dominada!' : '¡Error encontrado!',
      text,
      xp: res.xp,
      learnPly: state.quizPly + 1,
    });
    return;
  }

  state.attempts++;
  state.hintLevel = Math.min(3, state.hintLevel + 1);
  const expected = state.game.moves({ verbose: true }).find((m) => m.san === state.quizExpected);
  let hint = '';
  if (state.hintLevel === 1 && expected) {
    hint = `Pista: la jugada correcta mueve ${article(expected.piece)} ${PIECE_ES[expected.piece]}.`;
  } else if (state.hintLevel === 2 && expected) {
    hint = `Pista: esa pieza sale de ${expected.from}.`;
  } else {
    hint = `La jugada es ${state.quizExpected}. Puedes jugarla o pulsar «Ver solución».`;
  }
  state.feedback = {
    type: 'bad',
    text:
      mv.san === state.quizBad
        ? `Ese es el desvío: ${mv.san} no es la jugada de la teoría.`
        : 'Esa no es la jugada de la teoría.',
  };
  sound.play('error');
  renderAll();
  board.flashSquare(mv.to, 'bad');
  showHint(hint);
  if (state.hintLevel >= 2 && expected) board.select(expected.from);
}

function quizSolution() {
  if (state.mode !== 'quiz' || state.busy || state.finished || !state.quizReady) return;
  const { variation } = currentVariation();
  const entry = variation.line[state.quizPly];
  let mv;
  try {
    mv = state.game.move(entry.san);
  } catch (err) {
    console.error(err);
    return;
  }
  state.ply = state.quizPly + 1;
  state.animateNext = true;
  state.lastMove = { from: mv.from, to: mv.to };
  state.lastNote = entry;
  pushLog(mv, entry, true, state.quizPly);
  state.quizReady = false;
  state.finished = true;
  state.busy = false;
  state.outcome = 'solution';
  hideHint();
  const text = `La jugada era ${entry.san}. ${entry.note} La candidata ${state.quizBad || 'alternativa'} no era la de la teoría.`;
  state.outcomeText = text;
  state.feedback = { type: 'gold', text: 'Solución mostrada. Ahora inténtalo sin ayuda.' };
  renderAll();
  showResult({
    kind: 'solution',
    kicker: 'Reto · Encuentra el error',
    icon: '◎',
    title: 'Solución',
    text,
    learnPly: state.quizPly + 1,
  });
}

/* ============================================================
   Interacción del tablero
   ============================================================ */
function onBoardMove(from, to, promotion) {
  if (state.busy || state.finished) return;
  const moves = state.game.moves({ verbose: true });
  const mv = moves.find(
    (m) => m.from === from && m.to === to && (!m.promotion || m.promotion === promotion),
  );
  if (!mv) return;
  if (state.mode === 'execute') {
    if (colorOf(state.game) !== currentUserSide()) return;
    handleExecuteMove(mv);
  } else if (state.mode === 'survive') {
    if (!state.waitingDefense) return;
    if (colorOf(state.game) !== opposite(lesson().side)) return;
    handleSurviveMove(mv);
  } else if (state.mode === 'quiz') {
    if (!state.quizReady) return;
    if (colorOf(state.game) !== state.quizSide) return;
    handleQuizMove(mv);
  }
}

function giveHint() {
  const t = lesson();
  if (state.mode === 'execute' || state.mode === 'quiz') {
    if (state.busy || state.finished || colorOf(state.game) !== currentUserSide()) return;
    const entry = t.moves[state.ply];
    if (!entry) return;
    const expected = state.game.moves({ verbose: true }).find((m) => m.san === entry.san);
    state.hintLevel = Math.min(3, state.hintLevel + 1);
    let hint;
    if (state.hintLevel === 1 && expected) {
      hint = `Pista: la jugada correcta mueve ${article(expected.piece)} ${PIECE_ES[expected.piece]}.`;
    } else if (state.hintLevel === 2 && expected) {
      hint = `Pista: esa pieza sale de ${expected.from}.`;
    } else {
      hint = `La jugada es ${entry.san}. Puedes jugarla o pulsar «Ver solución».`;
    }
    showHint(hint);
    if (state.hintLevel >= 2 && expected) board.select(expected.from);
  } else if (state.mode === 'survive') {
    if (!state.waitingDefense) return;
    state.hintLevel++;
    const safe = (t.safe || [])[0];
    let hint;
    if (state.hintLevel === 1) {
      hint = 'Piensa en el rey: ¿qué pieza del rival está a punto de entrar y cómo la frenas?';
    } else if (safe) {
      hint = `Una defensa segura es ${safe.san}: ${safe.note}`;
    } else {
      hint = `La jugada trampa es ${t.moves[t.criticalPly].san}. Cualquier otra jugada que no permita el golpe sirve para salir de la celada.`;
    }
    showHint(hint);
  }
}

function showHint(text) {
  els.hintLine.hidden = false;
  els.hintLine.innerHTML = `<span class="bulb">✦</span><span>${text}</span>`;
}

function hideHint() {
  els.hintLine.hidden = true;
  els.hintLine.innerHTML = '';
}

/* ============================================================
   Acciones de UI
   ============================================================ */
function handleAction(act) {
  switch (act) {
    case 'first':
      stopAuto();
      learnGo(0);
      break;
    case 'prev':
      stopAuto();
      learnGo(state.cursor - 1);
      break;
    case 'nextMove':
      stopAuto();
      learnGo(state.cursor + 1);
      break;
    case 'last':
      stopAuto();
      learnGo(lesson().moves.length);
      break;
    case 'next':
      nextLesson();
      break;
    case 'play':
      toggleLearnAuto();
      break;
    case 'reset':
    case 'retry':
      resetCurrent();
      break;
    case 'solution':
      revealSolution();
      break;
    case 'hint':
      giveHint();
      break;
    case 'demo':
      showTrapDemo();
      break;
    case 'skip':
      skipSetup();
      break;
    case 'markLearned':
      markLearned();
      break;
    default:
      break;
  }
}

function markLearned() {
  if (state.view === 'openings') {
    const { opening, variation } = currentVariation();
    if (state.cursor < variation.line.length) return;
    const key = openingKey(opening, variation);
    if (variationRecord(key).learned) return;
    const res = award('learned');
    state.outcome = 'learned';
    renderAll();
    sound.play('success');
    if (variationDone(key)) {
      showResult({
        kind: 'success',
        kicker: 'Variante dominada',
        icon: '♛',
        title: '¡Los tres sellos!',
        text: `Has completado la lección, la práctica y el reto de ${variation.name}.`,
        xp: res.xp,
        learnPly: variation.line.length,
      });
    }
    return;
  }
  const t = lesson();
  if (state.cursor < t.moves.length) return;
  const rec = record(t.id);
  if (rec.learned) return;
  const res = award('learned');
  state.outcome = 'learned';
  renderAll();
  sound.play('success');
  if (isDominated(t.id)) {
    showResult({
      kind: 'success',
      kicker: 'Trampa dominada',
      icon: '♛',
      title: '¡Los tres sellos!',
      text: `Has aprendido, ejecutado y sobrevivido a ${t.name}. Esta celada ya es tuya.`,
      xp: res.xp,
      learnPly: t.moves.length,
    });
  }
}

function award(kind) {
  if (state.view === 'openings') {
    const { opening, variation } = currentVariation();
    const key = openingKey(opening, variation);
    const rec = store.openings[key] || (store.openings[key] = {});
    if (rec[kind]) return { awarded: false, xp: 0 };
    const before = rankFor(totalXp()).index;
    rec[kind] = true;
    saveStore();
    const after = rankFor(totalXp()).index;
    renderLibrary();
    renderStats();
    toast(`+${OPENING_XP[kind]} XP · ${awardLabel(kind)}`);
    if (after > before) {
      setTimeout(() => toast(`¡Nuevo rango: ${RANKS[after].name}!`), 1700);
    }
    return { awarded: true, xp: OPENING_XP[kind] };
  }
  const t = lesson();
  const rec = store.traps[t.id] || (store.traps[t.id] = {});
  if (rec[kind]) return { awarded: false, xp: 0 };
  const before = rankFor(totalXp()).index;
  rec[kind] = true;
  saveStore();
  const after = rankFor(totalXp()).index;
  renderLibrary();
  renderStats();
  const label = AWARD_LABEL[kind];
  toast(`+${XP[kind]} XP · sello de ${label}`);
  if (after > before) {
    setTimeout(() => toast(`¡Nuevo rango: ${RANKS[after].name}!`), 1700);
  }
  return { awarded: true, xp: XP[kind] };
}

function resetProgress() {
  if (!confirm('¿Borrar todo el progreso y los sellos? Esta acción no se puede deshacer.')) return;
  store = { traps: {}, openings: {}, sound: store.sound, welcomed: true };
  saveStore();
  hideResult();
  resetCurrent();
  renderStats();
  renderLibrary();
  els.helpDialog.close();
  toast('Progreso borrado');
}

/* ============================================================
   Resultado
   ============================================================ */
function showResult({ kind, kicker, icon, title, text, xp = 0, learnPly = null }) {
  let actions = '';
  const nextLabel = state.view === 'openings' ? 'Siguiente variante' : 'Siguiente trampa';
  const learnBtn =
    learnPly != null
      ? `<button class="btn secondary" data-act="learn" data-ply="${learnPly}">Ver la línea</button>`
      : '';
  if (kind === 'success') {
    actions = `<button class="btn" data-act="next">${nextLabel}</button>${learnBtn}<button class="btn ghost" data-act="retry">Repetir</button>`;
  } else if (kind === 'fallen') {
    actions = `<button class="btn" data-act="retry">Reintentar</button>${learnBtn}<button class="btn ghost" data-act="next">Siguiente</button>`;
  } else if (kind === 'avoided') {
    actions = `<button class="btn" data-act="next">${nextLabel}</button>${learnBtn}<button class="btn ghost" data-act="retry">Repetir</button>`;
  } else if (kind === 'demo') {
    actions = `<button class="btn" data-act="retry">Intentarlo yo</button>${learnBtn}<button class="btn ghost" data-act="close">Cerrar</button>`;
  } else {
    actions = `<button class="btn" data-act="retry">Intentarlo sin ayuda</button><button class="btn secondary" data-act="next">${nextLabel}</button><button class="btn ghost" data-act="close">Cerrar</button>`;
  }
  state.result = { kind, kicker, icon, title, text, xp, learnPly, actions };
  renderResult();
}

function hideResult() {
  state.result = null;
  els.resultLayer.hidden = true;
  els.resultLayer.innerHTML = '';
}

function renderResult() {
  const r = state.result;
  if (!r) {
    els.resultLayer.hidden = true;
    els.resultLayer.innerHTML = '';
    return;
  }
  const cls = r.kind === 'success' || r.kind === 'avoided' ? 'good' : r.kind === 'fallen' ? 'bad' : '';
  els.resultLayer.hidden = false;
  els.resultLayer.innerHTML = `<div class="result-card ${cls}">
    <div class="result-icon">${r.icon || '♛'}</div>
    <div class="result-kicker">${r.kicker || ''}</div>
    <h3 class="result-title">${r.title}</h3>
    <p class="result-text">${r.text}</p>
    ${r.xp ? `<div class="result-xp">+${r.xp} XP</div>` : ''}
    <div class="result-actions">${r.actions}</div>
  </div>`;
}

/* ============================================================
   Render
   ============================================================ */
function renderAll() {
  renderStage();
  renderStats();
  updateModeTabs();
  renderBoard();
  renderControls();
  renderPanel();
  renderStatus();
  renderResult();
}

function updateModeTabs() {
  $$('.mode-tab', els.modeTabs).forEach((b) => {
    const on = b.dataset.mode === state.mode;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
  });
}

function syncAnalyzeLink() {
  if (els.analyzeLink) {
    try {
      els.analyzeLink.href = analysisUrl(state.game.fen());
    } catch {
      /* posición no válida */
    }
  }
  updateStageEval();
}

function updateStageEval() {
  const el = $('#stageEval');
  if (!el) return;
  const info = evalInfo(getNode(state.game.fen())?.e || null);
  if (!info) {
    el.hidden = true;
    return;
  }
  el.hidden = false;
  el.textContent = info.text;
  el.className = `badge eval-badge ${info.side}`;
  el.title = `Evaluación Stockfish (nube, desde el punto de vista de las blancas): ${info.text}`;
}

function renderEvalRail() {
  const rail = $('#evalRail');
  if (!rail) return;
  const fill = $('#evalFill');
  const fen = state.game.fen();
  const ev = getNode(fen)?.e || null;
  const info = evalInfo(ev);
  rail.classList.toggle('empty', !info);
  rail.classList.toggle('flipped', state.orientation === 'black');
  if (info) {
    if (fill) fill.style.height = `${Math.max(2, Math.min(98, info.whitePct))}%`;
    rail.title = `Stockfish (nube, desde el punto de vista de las blancas): ${info.text}${ev?.d ? ` · profundidad ${ev.d}` : ''}`;
    rail.setAttribute('aria-label', `Evaluación Stockfish: ${info.text}`);
  } else {
    if (fill) fill.style.height = '50%';
    rail.title = 'Sin evaluación en la nube para esta posición';
    rail.setAttribute('aria-label', 'Evaluación de Stockfish no disponible');
  }
}

function renderStage() {
  syncAnalyzeLink();
  if (state.view === 'openings') {
    const { opening, variation } = currentVariation();
    els.stageEco.textContent = variation.eco;
    els.stageFamily.textContent = famName(opening.family);
    const userSide = currentUserSide();
    els.stageSideBadge.textContent = sideName(userSide);
    els.stageSideBadge.title = `Juegas con ${sideName(userSide)} en ${state.mode === 'quiz' ? 'el reto' : state.mode === 'execute' ? 'la práctica' : 'la lección'}`;
    els.stageResult.textContent = variation.name;
    els.stageStars.textContent = starsFor(variation);
    els.stageStars.setAttribute('aria-label', `Dificultad ${variation.difficulty} de 3`);
    els.stageTitle.textContent = opening.name;
    els.stageTagline.textContent = opening.tagline;
    document.title = `${variation.name} · ${opening.name} · Trampas de Apertura`;
    return;
  }
  const t = lesson();
  els.stageEco.textContent = t.eco;
  els.stageFamily.textContent = famName(t.family);
  const userSide = state.mode === 'survive' ? opposite(t.side) : t.side;
  els.stageSideBadge.textContent = sideName(userSide);
  els.stageSideBadge.title = `Juegas con ${sideName(userSide)} en el modo ${MODE_LABEL[state.mode]}`;
  els.stageResult.textContent = resultLabel(t);
  els.stageStars.textContent = starsFor(t);
  els.stageStars.setAttribute('aria-label', `Dificultad ${t.difficulty} de 3`);
  els.stageTitle.textContent = t.name;
  els.stageTagline.textContent = t.tagline;
  document.title = `${t.name} · Trampas de Apertura`;
}

function renderStats() {
  const xp = totalXp();
  const r = rankFor(xp);
  els.rankName.textContent = r.name;
  els.xpText.textContent = `${xp} XP`;
  els.xpFill.style.width = `${r.pct}%`;
  els.xpWidget.title = r.next
    ? `${r.name} · ${xp} XP · faltan ${r.next.at - xp} XP para ${r.next.name}`
    : `${r.name} · rango máximo`;
  const total = state.view === 'openings' ? totalVariations : TRAPS.length;
  const done = state.view === 'openings' ? openingsDone() : dominatedCount();
  const pct = total ? Math.round((done / total) * 100) : 0;
  els.progressRing.style.setProperty('--p', pct);
  els.ringLabel.textContent = `${pct}%`;
  els.sideDominated.textContent = `${done} de ${total}`;
}

function renderChips() {
  const families = state.view === 'openings' ? FAMILIES : FAMILIES.filter((f) => TRAPS.some((t) => t.family === f.id));
  const chips = [{ id: 'all', name: 'Todas' }, ...families];
  els.familyChips.innerHTML = chips
    .map(
      (f) =>
        `<button class="chip ${state.family === f.id ? 'active' : ''}" data-family="${f.id}">${f.name}</button>`,
    )
    .join('');
}

function renderLibrary() {
  if (state.view === 'openings') {
    renderOpeningsList();
    return;
  }
  const q = state.query.trim().toLowerCase();
  const pop = popularity();
  let list = TRAPS.filter((t) => {
    if (state.family !== 'all' && t.family !== state.family) return false;
    if (state.pendingOnly && isDominated(t.id)) return false;
    if (state.popularOnly && !isTrapPopular(t)) return false;
    if (!q) return true;
    return `${t.name} ${t.eco} ${t.tagline} ${famName(t.family)}`.toLowerCase().includes(q);
  });
  if (state.popularOnly) list = list.slice().sort((a, b) => pop.traps[b.id].weight - pop.traps[a.id].weight);
  els.resultCount.textContent = `${list.length} trampa${list.length === 1 ? '' : 's'}`;
  if (!list.length) {
    els.trapList.innerHTML = `<div class="trap-empty">No hay trampas con esos filtros.<br />Prueba a quitar el filtro.</div>`;
    return;
  }
  els.trapList.innerHTML = list
    .map((t) => {
      const i = TRAPS.indexOf(t);
      const r = record(t.id);
      const active = t.id === state.trapId;
      const p = pop.traps[t.id];
      const popular = isTrapPopular(t);
      const popTitle = p.weight
        ? `Maestros: ${fmtNum(p.weight)} partidas llegan a la posición crítica · ${fmtPct(p.fallPct)} juega el error`
        : 'Sin partidas de maestros en la posición crítica';
      return `<button class="trap-card ${active ? 'active' : ''}" data-id="${t.id}" ${active ? 'aria-current="true"' : ''}>
        <span class="trap-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="trap-main">
          <span class="trap-name">${t.name}${popular ? `<span class="pop-mark" title="${popTitle}">🔥</span>` : ''}</span>
          <span class="trap-sub" title="${popTitle}"><span class="eco">${t.eco}</span><span class="dot">·</span>${resultLabel(t)}<span class="dot">·</span>${sideName(t.side)}</span>
        </span>
        <span class="pips" title="Aprender · Atacar · Defenderte">
          <i class="pip ${r.learned ? 'on learned' : ''}"></i>
          <i class="pip ${r.executed ? 'on executed' : ''}"></i>
          <i class="pip ${r.survived ? 'on survived' : ''}"></i>
        </span>
      </button>`;
    })
    .join('');
  scrollActiveCard();
}

function renderOpeningsList() {
  const q = state.query.trim().toLowerCase();
  const pop = popularity();
  let list = OPENINGS.filter((o) => {
    if (state.family !== 'all' && o.family !== state.family) return false;
    if (state.pendingOnly && openingDoneCount(o) === o.variations.length) return false;
    if (state.popularOnly && !isOpeningPopular(o)) return false;
    if (!q) return true;
    const hay = `${o.name} ${o.eco} ${o.tagline} ${famName(o.family)} ${o.variations
      .map((v) => `${v.name} ${v.eco}`)
      .join(' ')}`.toLowerCase();
    return hay.includes(q);
  });
  if (state.popularOnly) list = list.slice().sort((a, b) => pop.openings[b.id].weight - pop.openings[a.id].weight);
  els.resultCount.textContent = `${list.length} apertura${list.length === 1 ? '' : 's'}`;
  if (!list.length) {
    els.trapList.innerHTML = `<div class="trap-empty">No hay aperturas con esos filtros.<br />Prueba a quitar el filtro.</div>`;
    return;
  }
  els.trapList.innerHTML = list
    .map((o) => {
      const i = OPENINGS.indexOf(o);
      const done = openingDoneCount(o);
      const active = o.id === state.openingId;
      const p = pop.openings[o.id];
      const popular = isOpeningPopular(o);
      const popTitle = p.weight
        ? `Maestros: ${fmtNum(p.weight)} partidas llegan al final de ${p.variation?.name || 'la línea'}`
        : 'Sin partidas de maestros al final de la línea';
      return `<button class="trap-card ${active ? 'active' : ''}" data-id="${o.id}" ${active ? 'aria-current="true"' : ''}>
        <span class="trap-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="trap-main">
          <span class="trap-name">${o.name}${popular ? `<span class="pop-mark" title="${popTitle}">🔥</span>` : ''}</span>
          <span class="trap-sub" title="${popTitle}"><span class="eco">${o.eco}</span><span class="dot">·</span>${o.variations.length} variantes<span class="dot">·</span>${sideName(o.side)}</span>
        </span>
        <span class="open-count ${done ? '' : 'zero'}" title="${done} de ${o.variations.length} variantes completadas">${done}/${o.variations.length}</span>
      </button>`;
    })
    .join('');
  scrollActiveCard();
}

function scrollActiveCard() {
  const active = els.trapList.querySelector('.trap-card.active');
  if (!active) return;
  const listRect = els.trapList.getBoundingClientRect();
  const rect = active.getBoundingClientRect();
  if (rect.top < listRect.top || rect.bottom > listRect.bottom) {
    els.trapList.scrollTop += rect.top - listRect.top - 8;
  }
}

function canUserMove() {
  if (!board || state.busy || state.finished) return false;
  if (state.mode === 'execute') return colorOf(state.game) === currentUserSide();
  if (state.mode === 'quiz') return state.quizReady && colorOf(state.game) === state.quizSide;
  if (state.mode === 'survive') {
    return state.waitingDefense && colorOf(state.game) === opposite(lesson().side);
  }
  return false;
}

function renderBoard() {
  const t = lesson();
  const game = state.game;
  const checkSq = game.isCheck() ? kingSquare(game, game.turn()) : null;
  board.setPosition(game.fen(), {
    lastMove: state.lastMove,
    checkSq,
    animate: state.animateNext,
  });
  state.animateNext = false;
  board.setLegalMoves(state.mode === 'learn' ? [] : game.moves({ verbose: true }));
  const can = canUserMove();
  board.setInteractive(can, can ? game.turn() : null);
  const annotation = state.mode === 'learn' && state.cursor > 0 ? t.moves[state.cursor - 1] : null;
  board.setAnnotations(annotation?.arrows || [], annotation?.circles || []);
  renderEvalRail();
}

function renderStatus() {
  let type = '';
  let text = '';
  if (state.feedback) {
    type = state.feedback.type || '';
    text = state.feedback.text;
  } else if (state.view === 'openings') {
    const { variation } = currentVariation();
    if (state.mode === 'learn') {
      if (state.cursor === 0) text = `Lección: ${variation.name}. Pulsa reproducir o avanza jugada a jugada.`;
      else if (state.cursor >= variation.line.length) text = 'Lección completada. Márcala como aprendida.';
      else text = `Jugada ${state.cursor} de ${variation.line.length}.`;
    } else if (state.mode === 'quiz') {
      if (state.finished) text = 'Reto completado.';
      else if (state.busy) {
        text = 'Preparando el reto…';
        type = 'think';
      } else text = 'Tu turno: encuentra la jugada de la teoría.';
    } else {
      if (state.finished) text = 'Variante completada.';
      else if (state.busy) {
        text = 'El rival responde…';
        type = 'think';
      } else text = 'Tu turno: reproduce la variante.';
    }
  } else if (state.mode === 'learn') {
    if (state.cursor === 0) text = 'Pulsa reproducir o avanza jugada a jugada.';
    else if (state.cursor >= lesson().moves.length) text = 'Línea completada. Marca la trampa como aprendida.';
    else text = `Jugada ${state.cursor} de ${lesson().moves.length}.`;
  } else if (state.mode === 'execute') {
    if (state.finished) text = 'Trampa completada.';
    else if (state.busy) {
      text = 'El rival responde…';
      type = 'think';
    } else text = 'Tu turno: ejecuta la trampa.';
  } else {
    if (state.finished) text = 'Ronda terminada.';
    else if (state.busy) {
      text = 'La celada se está preparando…';
      type = 'think';
    } else if (state.waitingDefense) {
      text = 'Tu turno: una jugada decide si caes o te salvas.';
      type = 'warn';
    }
  }
  els.statusBar.className = `status-bar ${type}`.trim();
  els.statusText.textContent = text;
}

function renderControls() {
  const t = lesson();
  const nextLabel = state.view === 'openings' ? 'Siguiente variante' : 'Siguiente trampa';
  let html = '';
  if (state.mode === 'learn') {
    const atStart = state.cursor === 0;
    const atEnd = state.cursor >= t.moves.length;
    html = `<div class="ctrl-group">
      <button class="ctrl-btn" data-act="first" ${atStart ? 'disabled' : ''} title="Ir al inicio (←)">«</button>
      <button class="ctrl-btn" data-act="prev" ${atStart ? 'disabled' : ''} title="Jugada anterior (←)">‹</button>
      <button class="ctrl-btn ${state.autoPlay ? 'active' : ''}" data-act="play" title="Reproducir (Espacio)">${state.autoPlay ? '❚❚ Pausa' : '▶ Reproducir'}</button>
      <button class="ctrl-btn" data-act="nextMove" ${atEnd ? 'disabled' : ''} title="Jugada siguiente (→)">›</button>
      <button class="ctrl-btn" data-act="last" ${atEnd ? 'disabled' : ''} title="Ir al final">»</button>
    </div>
    <span class="ctrl-label">${state.cursor} / ${t.moves.length}</span>`;
  } else if (state.mode === 'execute' || state.mode === 'quiz') {
    if (state.finished) {
      html = `<button class="ctrl-btn" data-act="retry">↺ Repetir</button><button class="ctrl-btn primary" data-act="next">${nextLabel} →</button>`;
    } else {
      html = `<button class="ctrl-btn" data-act="reset">↺ Reiniciar</button>
        <button class="ctrl-btn" data-act="hint" ${state.busy ? 'disabled' : ''}>✦ Pista</button>
        <button class="ctrl-btn" data-act="solution" ${state.busy ? 'disabled' : ''}>Ver solución</button>
        ${state.attempts ? `<span class="ctrl-label">Fallos: ${state.attempts}</span>` : ''}`;
    }
  } else {
    if (state.busy) {
      html = `<button class="ctrl-btn primary" data-act="skip">Saltar animación</button><button class="ctrl-btn" data-act="reset">↺ Reiniciar</button>`;
    } else if (state.waitingDefense) {
      html = `<button class="ctrl-btn" data-act="reset">↺ Reiniciar</button>
        <button class="ctrl-btn" data-act="hint">✦ Pista</button>
        <button class="ctrl-btn" data-act="demo">Ver cómo cae</button>`;
    } else if (state.finished) {
      html = `<button class="ctrl-btn" data-act="retry">↺ Repetir</button><button class="ctrl-btn primary" data-act="next">${nextLabel} →</button>`;
    }
  }
  els.boardControls.innerHTML = html;
}

function renderPanel() {
  const t = lesson();
  const scrollTop = els.panelContent.scrollTop;
  if (state.view === 'openings') {
    if (state.mode === 'learn') els.panelContent.innerHTML = openingLessonHTML(t);
    else if (state.mode === 'quiz') els.panelContent.innerHTML = openingQuizHTML(t);
    else els.panelContent.innerHTML = openingPracticeHTML(t);
  } else if (state.mode === 'learn') {
    els.panelContent.innerHTML = learnHTML(t);
  } else if (state.mode === 'execute') {
    els.panelContent.innerHTML = executeHTML(t);
  } else {
    els.panelContent.innerHTML = surviveHTML(t);
  }
  els.panelContent.scrollTop = scrollTop;
  const log = els.panelContent.querySelector('.log');
  if (log) log.scrollTop = log.scrollHeight;
  renderPanelFoot(t);
  syncLichessLive();
}

function renderPanelFoot(t) {
  if (state.view === 'openings') {
    const { opening, variation } = currentVariation();
    if (state.mode === 'learn') {
      const done = state.cursor >= variation.line.length;
      const learned = !!variationRecord(openingKey(opening, variation)).learned;
      els.panelFoot.innerHTML = `<button class="btn ghost sm" data-act="reset">Reiniciar</button>
        <button class="btn sm" data-act="markLearned" ${done && !learned ? '' : 'disabled'}>${learned ? 'Lección ✓' : 'Marcar lección'}</button>`;
    } else if (state.finished) {
      els.panelFoot.innerHTML = `<button class="btn ghost sm" data-act="retry">Repetir</button>
        <button class="btn sm" data-act="next">Siguiente variante</button>`;
    } else {
      els.panelFoot.innerHTML = '';
    }
    return;
  }
  if (state.mode === 'learn') {
    const done = state.cursor >= t.moves.length;
    const learned = !!record(t.id).learned;
    els.panelFoot.innerHTML = `<button class="btn ghost sm" data-act="reset">Reiniciar</button>
      <button class="btn sm" data-act="markLearned" ${done && !learned ? '' : 'disabled'}>${learned ? 'Aprendida ✓' : 'Marcar como aprendida'}</button>`;
  } else if (state.finished) {
    els.panelFoot.innerHTML = `<button class="btn ghost sm" data-act="retry">Repetir</button>
      <button class="btn sm" data-act="next">Siguiente trampa</button>`;
  } else {
    els.panelFoot.innerHTML = '';
  }
}

/* ============================================================
   HTML de los paneles
   ============================================================ */
function annotationHTML(entry, ply) {
  if (!entry) return '';
  const v = VERDICT[entry.verdict] || (entry.key ? VERDICT.key : VERDICT.book);
  const cls = entry.verdict === 'blunder' ? 'bad' : entry.verdict === 'best' || entry.key ? 'good' : '';
  return `<div class="annotation ${cls}">
    <div class="annot-head">
      <span class="annot-move">${moveLabel(ply, entry.san)}</span>
      ${v.sym ? `<span class="annot-badge ${v.cls}">${v.sym} ${v.label}</span>` : ''}
      <span class="annot-turn">${ply % 2 === 0 ? 'Blancas' : 'Negras'}</span>
    </div>
    <p class="annot-note">${entry.note}</p>
  </div>`;
}

function moveListHTML(t) {
  let html = '<div class="moves">';
  for (let i = 0; i < t.moves.length; i += 2) {
    html += `<div class="mv-num">${i / 2 + 1}</div>`;
    for (const j of [i, i + 1]) {
      const m = t.moves[j];
      if (!m) {
        html += '<div></div>';
        continue;
      }
      const v = VERDICT[m.verdict] || (m.key ? VERDICT.key : VERDICT.book);
      const current = j === state.cursor - 1;
      const future = j >= state.cursor;
      html += `<button class="mv ${future ? 'future' : ''} ${current ? 'current' : ''}" data-move="${j + 1}" title="${v.label}">
        ${m.san}${v.sym ? `<span class="v ${v.cls}">${v.sym}</span>` : ''}
      </button>`;
    }
  }
  return html + '</div>';
}

function logHTML(t, withNotes = true) {
  if (!state.log.length) return '';
  const rows = state.log
    .map(
      (e) => `<div class="log-row ${e.you ? 'you' : ''}">
        <span class="log-num">${e.ply % 2 === 0 ? `${Math.floor(e.ply / 2) + 1}.` : `${Math.floor(e.ply / 2) + 1}…`}</span>
        <span class="log-san">${e.san}</span>
        <span class="log-note">${withNotes ? e.note || '' : ''}</span>
      </div>`,
    )
    .join('');
  return `<div class="log">${rows}</div>`;
}

function badgesHTML() {
  if (state.view === 'openings') {
    const { opening, variation } = currentVariation();
    const r = variationRecord(openingKey(opening, variation));
    const item = (key, cls, label) =>
      `<span class="seal ${cls} ${r[key] ? '' : 'off'}" title="${r[key] ? 'Conseguido' : 'Pendiente'}">${label}</span>`;
    return `<div class="badge-row">${item('learned', 'learned', 'Lección')}${item('practiced', 'executed', 'Práctica')}${item('quiz', 'survived', 'Reto')}</div>`;
  }
  const r = record();
  const item = (k, label) =>
    `<span class="seal ${k} ${r[k] ? '' : 'off'}" title="${r[k] ? 'Conseguido' : 'Pendiente'}">${label}</span>`;
  return `<div class="badge-row">${item('learned', 'Aprender')}${item('executed', 'Atacar')}${item('survived', 'Defenderte')}</div>`;
}

function learnHTML(t) {
  const last = state.cursor > 0 ? t.moves[state.cursor - 1] : null;
  const finished = state.cursor >= t.moves.length;
  const intro = last
    ? annotationHTML(last, state.cursor - 1)
    : `<div class="annotation">
        <div class="annot-head"><span class="annot-move">La celada</span><span class="annot-turn">${t.eco}</span></div>
        <p class="annot-note">${t.intro}</p>
      </div>`;
  return `<div class="panel-kicker">Modo aprender</div>
    ${intro}
    <div class="idea"><h4>La idea</h4><p>${t.keyIdea}</p></div>
    <div class="move-list">
      <div class="move-list-head"><span>La línea</span><span>${state.cursor} / ${t.moves.length}</span></div>
      ${moveListHTML(t)}
    </div>
    ${finished ? `<div class="finish-card"><h4>Final de la línea</h4><p>${t.finishNote}</p></div>` : ''}
    ${lichessPanelHTML(t)}
    ${badgesHTML()}`;
}

function executeHTML(t) {
  const userIndices = t.moves.map((_, i) => i).filter((i) => turnAt(i) === t.side);
  const done = userIndices.filter((i) => i < state.ply).length;
  const total = userIndices.length;
  const finished = state.finished;
  const last = state.lastNote;
  return `<div class="panel-kicker">Modo atacar</div>
    <h3 class="panel-title">Tú tiendes la celada</h3>
    <p class="panel-text">Juegas con <strong>${sideName(t.side)}</strong>. El rival cometerá los errores de la línea: tú tienes que encontrar cada golpe.</p>
    <div class="mission">
      <div class="mission-row">
        <div class="mission-icon"><img src="${pieceSrc(t.side[0], 'k')}" alt="" /></div>
        <div><strong>${finished ? 'Trampa completada' : `Golpe ${Math.min(done + 1, total)} de ${total}`}</strong><small>${finished ? 'Revisa la línea o repítela sin ayuda.' : 'Encuentra la jugada exacta de la trampa.'}</small></div>
      </div>
      <div class="progress-dots">${userIndices
        .map((_, k) => `<i class="pdot ${k < done ? 'done' : k === done && !finished ? 'now' : ''}"></i>`)
        .join('')}</div>
    </div>
    ${last ? annotationHTML(last, state.ply - 1) : ''}
    ${logHTML(t, true)}
    ${finished ? `<div class="finish-card"><h4>Final</h4><p>${t.finishNote}</p></div>` : ''}
    ${badgesHTML()}`;
}

function surviveHTML(t) {
  const waiting = state.waitingDefense;
  const finished = state.finished;
  const victim = opposite(t.side);
  const status = waiting
    ? `<div class="mission">
        <div class="mission-row">
          <div class="mission-icon"><img src="${pieceSrc(victim[0], 'k')}" alt="" /></div>
          <div><strong>Tu turno</strong><small>Una jugada decide: ¿caes en la celada o te salvas?</small></div>
        </div>
      </div>`
    : '';
  const outcome = finished
    ? `<div class="finish-card"><h4>${state.outcome === 'avoided' ? 'Sobreviviste' : state.outcome === 'fallen' ? 'Caíste' : 'La trampa'}</h4><p>${state.outcomeText || t.finishNote}</p></div>`
    : '';
  return `<div class="panel-kicker">Modo defenderte</div>
    <h3 class="panel-title">La celada va contra ti</h3>
    <p class="panel-text">Juegas con <strong>${sideName(victim)}</strong>. La app ha jugado la línea hasta el momento crítico. Ahora la decisión es tuya.</p>
    ${status}
    ${logHTML(t, false)}
    ${outcome}
    ${badgesHTML()}`;
}

function varChipsHTML() {
  const { opening, variation } = currentVariation();
  return `<div class="var-chips">${opening.variations
    .map((v) => {
      const key = openingKey(opening, v);
      const rec = variationRecord(key);
      const done = variationDone(key);
      const active = v.id === variation.id;
      const mark = done ? '✓' : rec.learned || rec.practiced || rec.quiz ? '·' : '';
      return `<button class="var-chip ${active ? 'active' : ''}" data-var="${v.id}" title="${v.name} (${v.eco})">${v.name}${mark ? `<span class="tick">${mark}</span>` : ''}</button>`;
    })
    .join('')}</div>`;
}

function openingLessonHTML(t) {
  const { opening, variation } = currentVariation();
  const last = state.cursor > 0 ? variation.line[state.cursor - 1] : null;
  const finished = state.cursor >= variation.line.length;
  const intro = last
    ? annotationHTML(last, state.cursor - 1)
    : `<div class="annotation">
        <div class="annot-head"><span class="annot-move">${variation.name}</span><span class="annot-badge trap">${variation.eco}</span><span class="annot-turn">${sideName(opening.side)}</span></div>
        <p class="annot-note">${variation.idea}</p>
      </div>`;
  return `<div class="panel-kicker">Lección de apertura</div>
    ${varChipsHTML()}
    ${intro}
    <div class="idea"><h4>El plan</h4><p>${variation.plan}</p></div>
    <details class="about-opening">
      <summary>Más sobre esta apertura</summary>
      <div class="about-body">
        <p>${opening.intro}</p>
        <p class="about-key">${opening.keyIdea}</p>
        <h5>Plan típico</h5>
        <ul>${opening.plans.map((p) => `<li>${p}</li>`).join('')}</ul>
        <p class="about-structure">${opening.structure}</p>
      </div>
    </details>
    <div class="move-list">
      <div class="move-list-head"><span>La línea</span><span>${state.cursor} / ${variation.line.length}</span></div>
      ${moveListHTML(t)}
    </div>
    ${finished ? `<div class="finish-card"><h4>Posición resultante</h4><p>${variation.finish}</p></div>` : ''}
    ${lichessPanelHTML(t)}
    ${badgesHTML()}`;
}

function practiceSideToggleHTML() {
  const side = currentUserSide();
  return `<div class="practice-side-wrap">
    <span>Practicar con</span>
    <div class="practice-side" role="group" aria-label="Elegir bando de práctica">
      <button class="side-btn ${side === 'white' ? 'active' : ''}" data-practice-side="white">Blancas</button>
      <button class="side-btn ${side === 'black' ? 'active' : ''}" data-practice-side="black">Negras</button>
    </div>
  </div>`;
}

function openingQuizHTML(t) {
  const { variation } = currentVariation();
  const side = currentUserSide();
  const bad = state.quizBad;
  const finished = state.finished;
  return `<div class="panel-kicker">Reto · Encuentra el error</div>
    ${varChipsHTML()}
    <h3 class="panel-title">¿Cuál es la jugada de la teoría?</h3>
    <p class="panel-text">Juegas con <strong>${sideName(side)}</strong>. Un jugador dudó y jugó <strong class="quiz-bad">${bad || '…'}</strong>. Si esa no es la jugada de la línea, demuéstralo en el tablero.</p>
    <div class="mission">
      <div class="mission-row">
        <div class="mission-icon"><img src="${pieceSrc(side[0], 'k')}" alt="" /></div>
        <div><strong>${finished ? 'Reto completado' : state.busy ? 'Preparando…' : 'Tu turno'}</strong><small>${finished ? 'Puedes repetir o pasar a la siguiente variante.' : 'Encuentra la jugada que juega la línea en esta posición.'}</small></div>
      </div>
    </div>
    ${bad ? `<div class="quiz-card"><div class="quiz-card-head"><span class="quiz-label">Candidata</span><span class="quiz-san">${bad}</span></div><p>No es la jugada de la variante. Encuentra la correcta.</p></div>` : ''}
    ${logHTML(t, false)}
    ${finished ? `<div class="finish-card"><h4>La jugada de la teoría</h4><p>${state.outcomeText || ''}</p></div>` : ''}
    ${badgesHTML()}`;
}

function openingPracticeHTML(t) {
  const { opening, variation } = currentVariation();
  const side = currentUserSide();
  const userIndices = variation.line.map((_, i) => i).filter((i) => turnAt(i) === side);
  const done = userIndices.filter((i) => i < state.ply).length;
  const total = userIndices.length;
  const last = state.lastNote;
  return `<div class="panel-kicker">Modo practicar</div>
    ${varChipsHTML()}
    ${practiceSideToggleHTML()}
    <h3 class="panel-title">Reproduce la variante</h3>
    <p class="panel-text">Juegas con <strong>${sideName(side)}</strong>. La app responde por el otro bando: intenta recordar la línea sin mirar la lista.</p>
    <div class="mission">
      <div class="mission-row">
        <div class="mission-icon"><img src="${pieceSrc(side[0], 'k')}" alt="" /></div>
        <div><strong>${state.finished ? 'Variante completada' : `Jugada ${Math.min(done + 1, total)} de ${total}`}</strong><small>${state.finished ? 'Puedes repetirla o pasar a la siguiente.' : 'Encuentra la jugada exacta de la apertura.'}</small></div>
      </div>
      <div class="progress-dots">${userIndices
        .map((_, k) => `<i class="pdot ${k < done ? 'done' : k === done && !state.finished ? 'now' : ''}"></i>`)
        .join('')}</div>
    </div>
    ${last ? annotationHTML(last, state.ply - 1) : ''}
    ${logHTML(t, true)}
    ${state.finished ? `<div class="finish-card"><h4>Posición resultante</h4><p>${variation.finish}</p></div>` : ''}
    ${badgesHTML()}`;
}

/* ============================================================
   Datos de Lichess en el panel de lección
   ============================================================ */
const escHTML = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const liveState = { key: null, status: 'idle', data: null, error: null, errorCode: null, timer: null, seq: 0 };

function resetLiveState() {
  if (liveState.timer) clearTimeout(liveState.timer);
  liveState.timer = null;
  liveState.seq++;
  liveState.key = null;
  liveState.status = 'idle';
  liveState.data = null;
  liveState.error = null;
  liveState.errorCode = null;
}

function sourceSelectHTML() {
  return `<label class="ls-source"><span>Base de datos</span><select id="lsSource" aria-label="Base de datos del explorador">${LI_LEVELS.map(
    (l) => `<option value="${l.id}" ${lsSettings.source === l.id ? 'selected' : ''}>${escHTML(l.label)}</option>`,
  ).join('')}</select></label>`;
}

function wdlBarHTML(st) {
  if (!st.total) return '';
  return `<div class="wdl-bar" aria-hidden="true"><i class="wdl-w" style="width:${st.wPct}%"></i><i class="wdl-d" style="width:${st.dPct}%"></i><i class="wdl-b" style="width:${st.bPct}%"></i></div>
    <div class="wdl-legend"><span><b class="dot-w"></b>Blancas ${fmtPct(st.wPct)}</span><span><b class="dot-d"></b>Tablas ${fmtPct(st.dPct)}</span><span><b class="dot-b"></b>Negras ${fmtPct(st.bPct)}</span></div>`;
}

function movesRowsHTML(exp, nextSan) {
  const st = statsOf(exp);
  if (!st.total || !exp?.mv?.length) return '';
  const rows = exp.mv.slice(0, 4).map((m) => {
    const tot = m.w + m.d + m.b;
    const share = (tot / st.total) * 100;
    const w = tot ? (m.w / tot) * 100 : 0;
    const d = tot ? (m.d / tot) * 100 : 0;
    const b = Math.max(0, 100 - w - d);
    const isNext = m.san === nextSan;
    return `<div class="ls-mv ${isNext ? 'is-next' : ''}">
      <span class="ls-mv-san">${escHTML(m.san)}${isNext ? '<em>línea</em>' : ''}</span>
      <span class="ls-mv-share">${fmtPct(share)}</span>
      <span class="ls-mv-res" title="Con ${escHTML(m.san)}: blancas ${fmtPct(w)} · tablas ${fmtPct(d)} · negras ${fmtPct(b)}"><i class="w" style="width:${w}%"></i><i class="d" style="width:${d}%"></i><i class="b" style="width:${b}%"></i></span>
    </div>`;
  });
  return `<div class="ls-moves"><div class="ls-sub">Jugadas más frecuentes <span class="ls-legend"><i class="dot-w"></i>B <i class="dot-d"></i>T <i class="dot-b"></i>N</span></div>${rows.join('')}</div>`;
}

function evalHTML(ev, fen) {
  const info = evalInfo(ev);
  if (!info) {
    return `<div class="ls-eval missing"><span>Sin evaluación en la nube para esta posición.</span> <a href="${analysisUrl(fen)}" target="_blank" rel="noopener">Analizar en Lichess ↗</a></div>`;
  }
  const pv = pvToSan(fen, ev.pv);
  return `<div class="ls-eval">
    <div class="ls-eval-head"><span class="ls-sub">Stockfish · nube</span><strong class="ls-eval-score ${info.side}">${info.text}</strong></div>
    <div class="eval-track" title="Evaluación desde el punto de vista de las blancas"><i style="width:${info.whitePct}%"></i></div>
    <div class="ls-eval-pv">${pv.slice(0, 6).map(escHTML).join(' ')}${ev.d ? `<span class="muted"> · profundidad ${ev.d}</span>` : ''}</div>
  </div>`;
}

function gamesHTML(exp) {
  if (!exp?.tg?.length) return '';
  return `<div class="ls-games"><div class="ls-sub">Partidas reales</div>${exp.tg
    .slice(0, 3)
    .map((g) => {
      const res = g.winner === 'draw' ? '½–½' : g.winner === 'white' ? '1–0' : '0–1';
      return `<a class="ls-game" href="https://lichess.org/${encodeURIComponent(g.id)}" target="_blank" rel="noopener" title="Ver la partida en Lichess">
        <span class="ls-game-p"><b>${escHTML(g.white)}</b>${g.whiteRating ? `<small>${g.whiteRating}</small>` : ''}</span>
        <span class="ls-game-r">${res}</span>
        <span class="ls-game-p right">${g.blackRating ? `<small>${g.blackRating}</small>` : ''}<b>${escHTML(g.black)}</b></span>
        <span class="ls-game-y">${g.year || ''}</span>
      </a>`;
    })
    .join('')}</div>`;
}

function thermometerHTML(t, exp, who = 'los maestros') {
  const st = statsOf(exp);
  if (!st.total || t.criticalPly == null) return '';
  const blunder = t.moves[t.criticalPly];
  const ms = moveStats(exp, blunder.san);
  const safes = (t.safe || []).map((s) => ({ san: s.san, pct: moveStats(exp, s.san).pct }));
  const hot = ms.pct >= 10 ? 'hot' : ms.pct >= 3 ? 'warm' : '';
  return `<div class="ls-thermo ${hot}">
    <div class="ls-thermo-main"><span class="ls-thermo-fire" aria-hidden="true">🔥</span>
      <div><strong>${fmtPct(ms.pct)}</strong><span>de ${who} que llegan aquí juegan <b>${escHTML(blunder.san)}</b> y caen en la trampa</span></div>
    </div>
    ${safes.length ? `<div class="ls-thermo-safe"><span class="ls-sub">Se salvan con</span>${safes.map((s) => `<span class="safe-pill">${escHTML(s.san)} <b>${s.pct > 0 ? fmtPct(s.pct) : '—'}</b></span>`).join('')}</div>` : ''}
  </div>`;
}

function lineFrequencyHTML(t, exp) {
  const st = statsOf(exp);
  const next = t.moves[state.cursor];
  if (!st.total || !next) return '';
  const ms = moveStats(exp, next.san);
  if (!ms.found) {
    return `<div class="ls-note">La jugada de la línea, <b>${escHTML(next.san)}</b>, no está entre las más jugadas en esta posición.</div>`;
  }
  return `<div class="ls-note">La jugada de la línea, <b>${escHTML(next.san)}</b>, la elige el <b>${fmtPct(ms.pct)}</b> de las partidas que llegan a esta posición.</div>`;
}

function explorerBodyHTML(exp, { fen, t, who = 'los maestros', emptyMsg = 'Sin partidas de maestros en esta posición.' }) {
  const st = statsOf(exp);
  if (!exp || !st.total) return `<div class="ls-note muted">${escHTML(emptyMsg)}</div>`;
  const nextSan = t?.moves?.[state.cursor]?.san;
  const isTrapCritical = !t?.isOpening && state.mode === 'learn' && state.cursor === t?.criticalPly;
  return `<div class="ls-stats">
      <div class="ls-stats-head"><span><b>${fmtNum(st.total)}</b> partidas</span><span class="muted">desde la posición actual</span></div>
      ${wdlBarHTML(st)}
    </div>
    ${isTrapCritical ? thermometerHTML(t, exp, who) : ''}
    ${!isTrapCritical ? lineFrequencyHTML(t, exp) : ''}
    ${movesRowsHTML(exp, nextSan)}
    ${gamesHTML(exp)}`;
}

function lsFooterHTML() {
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  return `<div class="ls-foot">Datos actualizados ${timeAgo(DATA_GENERATED_AT)} <span class="muted">(${formatDateTime(DATA_GENERATED_AT)}${offline ? ' · sin conexión' : ''})</span> · <a href="https://lichess.org" target="_blank" rel="noopener">Lichess</a></div>`;
}

function tokenBoxHTML() {
  return `<div class="ls-token-box">
    <p><b>El explorador de partidas de Lichess pide autenticación</b> desde 2026. Pega un token personal para ver estadísticas por nivel. Se guarda solo en este navegador; la web no tiene servidor propio.</p>
    <div class="ls-token-row">
      <input id="lsTokenInput" type="password" placeholder="Token personal de Lichess" autocomplete="off" spellcheck="false" aria-label="Token de Lichess" />
      <button class="btn sm" data-ls="saveToken">Guardar</button>
    </div>
    <p class="muted small">Créalo en <a href="${tokenCreateUrl}" target="_blank" rel="noopener">lichess.org/account/oauth/token</a> y vuelve aquí. Sin token puedes seguir usando la base de maestros (sin cuenta).</p>
  </div>`;
}

function liveInnerHTML(key, fen, t) {
  if (liveState.key === key && liveState.status === 'ok') {
    return explorerBodyHTML(liveState.data, {
      fen,
      t,
      who: 'los jugadores de este nivel',
      emptyMsg: 'Sin partidas en esta base de datos para esta posición.',
    });
  }
  if (liveState.key === key && liveState.status === 'error') {
    return `<div class="ls-error">${escHTML(liveState.error)} <button class="btn ghost sm" data-ls="retry">Reintentar</button></div>`;
  }
  return `<div class="ls-loading"><i class="spinner"></i> Consultando el explorador de Lichess…</div>`;
}

function liveSourceBodyHTML(fen, t, level) {
  if (!lsSettings.token) return `${tokenBoxHTML()}${lsFooterHTML()}`;
  const key = `${level.ratings || 'all'}|${fen}`;
  const live = liveInnerHTML(key, fen, t);
  const inner = liveState.key === key && liveState.status === 'error' ? live : `<div id="lsLiveBody" class="ls-live-body">${live}</div>`;
  const ev = getNode(fen)?.e || null;
  return `<div class="ls-origin"><span>Explorador de Lichess · ${escHTML(level.label.replace('Lichess · ', ''))}</span><a href="${analysisUrl(fen)}" target="_blank" rel="noopener">Analizar en Lichess ↗</a></div>
    ${inner}
    ${evalHTML(ev, fen)}
    <div class="ls-token-manage"><button class="link-btn" data-ls="forgetToken">Olvidar token</button> · <span class="muted">20 peticiones/minuto; resultados en caché 12 h</span></div>
    ${lsFooterHTML()}`;
}

function mastersBodyHTML(fen, t) {
  const node = getNode(fen);
  const exp = node?.m || null;
  const ev = node?.e || null;
  return `<div class="ls-origin"><span>Explorador de maestros (Lichess)</span><a href="${analysisUrl(fen)}" target="_blank" rel="noopener">Analizar en Lichess ↗</a></div>
    ${explorerBodyHTML(exp, { fen, t })}
    ${evalHTML(ev, fen)}
    ${lsSettings.token ? '<div class="ls-token-manage"><button class="link-btn" data-ls="forgetToken">Olvidar token guardado</button></div>' : ''}
    ${lsFooterHTML()}`;
}

function lichessPanelHTML(t) {
  const fen = state.game.fen();
  const level = levelById(lsSettings.source);
  const body = level.id === 'masters' ? mastersBodyHTML(fen, t) : liveSourceBodyHTML(fen, t, level);
  return `<section class="ls-card" id="lsCard" data-fen="${escHTML(fen)}">
    <div class="ls-head">
      <div class="ls-title"><span class="ls-mark" aria-hidden="true">♞</span> Datos de Lichess</div>
      <span class="ls-fresh" title="Última actualización de los datos precalculados (${escHTML(formatDateTime(DATA_GENERATED_AT))})">${timeAgo(DATA_GENERATED_AT)}</span>
    </div>
    ${sourceSelectHTML()}
    <div id="lsStatsBody">${body}</div>
  </section>`;
}

function updateLiveBodyDOM() {
  const box = document.getElementById('lsLiveBody');
  if (!box) return;
  const t = lesson();
  const fen = state.game.fen();
  const level = levelById(lsSettings.source);
  const key = `${level.ratings || 'all'}|${fen}`;
  box.innerHTML = liveInnerHTML(key, fen, t);
}

function syncLichessLive() {
  const box = document.getElementById('lsLiveBody');
  const level = levelById(lsSettings.source);
  if (!box || level.id === 'masters' || !lsSettings.token) {
    if (liveState.key !== null) resetLiveState();
    if (liveState.timer) {
      clearTimeout(liveState.timer);
      liveState.timer = null;
    }
    return;
  }
  const fen = state.game.fen();
  const key = `${level.ratings || 'all'}|${fen}`;
  if (liveState.key === key) return; // ya cargado, cargando o en error
  if (liveState.timer) clearTimeout(liveState.timer);
  const seq = ++liveState.seq;
  liveState.key = key;
  liveState.status = 'loading';
  liveState.data = null;
  liveState.error = null;
  liveState.errorCode = null;
  const ratings = level.ratings || '';
  liveState.timer = setTimeout(async () => {
    liveState.timer = null;
    try {
      const data = await queryLichessExplorer({ fen, ratings, token: lsSettings.token });
      if (liveState.seq !== seq) return;
      liveState.status = 'ok';
      liveState.data = data;
    } catch (err) {
      if (liveState.seq !== seq) return;
      liveState.status = 'error';
      liveState.error = err?.message || 'Error al consultar el explorador de Lichess.';
      liveState.errorCode = err?.code || 'http';
    }
    updateLiveBodyDOM();
  }, 420);
}

function saveTokenFromInput() {
  const input = document.getElementById('lsTokenInput');
  const token = input?.value?.trim() || '';
  if (!token) {
    toast('Pega primero un token de Lichess');
    return;
  }
  lsSettings.token = token;
  saveLichessSettings();
  resetLiveState();
  renderPanel();
  toast('Token guardado en este navegador');
}

function copyText(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}
function fallbackCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  } catch {
    /* nada */
  }
}

/* ============================================================
   Radar de celadas
   ============================================================ */
const radarState = { tab: lsSettings.liveTab, busy: false, result: null, mode: null, username: null };

function radarEls() {
  return {
    dialog: $('#radarDialog'),
    tabs: $('#radarTabs'),
    user: $('#radarUser'),
    count: $('#radarCount'),
    perf: $('#radarPerf'),
    run: $('#radarRun'),
    pgn: $('#pgnText'),
    pgnRun: $('#pgnRun'),
    pgnFile: $('#pgnFile'),
    pgnDrop: $('#pgnDrop'),
    status: $('#radarStatus'),
    results: $('#radarResults'),
  };
}

function openRadar() {
  const r = radarEls();
  if (!r.dialog) return;
  setRadarTab(radarState.tab || 'user');
  if (!r.dialog.open) r.dialog.showModal();
  setTimeout(() => {
    if (radarState.tab === 'user') r.user?.focus();
    else r.pgn?.focus();
  }, 60);
}

function setRadarTab(tab) {
  radarState.tab = tab === 'pgn' ? 'pgn' : 'user';
  lsSettings.liveTab = radarState.tab;
  saveLichessSettings();
  const r = radarEls();
  if (!r.dialog) return;
  $$('.radar-tab', r.dialog).forEach((b) => {
    const on = b.dataset.radarTab === radarState.tab;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
  });
  $$('.radar-pane', r.dialog).forEach((p) => {
    p.hidden = p.dataset.radarPane !== radarState.tab;
  });
}

function setRadarStatus(html, type = '') {
  const el = radarEls().status;
  if (!el) return;
  el.className = `radar-status ${type}`.trim();
  el.innerHTML = html || '';
}

function setRadarBusy(busy) {
  radarState.busy = busy;
  const r = radarEls();
  [r.run, r.pgnRun].forEach((b) => {
    if (b) b.disabled = busy;
  });
  [r.user, r.count, r.perf, r.pgn, r.pgnFile].forEach((el) => {
    if (el) el.disabled = busy;
  });
}

async function runRadarUser() {
  if (radarState.busy) return;
  const r = radarEls();
  const username = r.user.value.trim();
  if (!username) {
    setRadarStatus('Escribe tu usuario de Lichess para empezar.', 'warn');
    r.user.focus();
    return;
  }
  setRadarBusy(true);
  r.results.innerHTML = '';
  setRadarStatus(`<i class="spinner"></i> Descargando las últimas partidas de <b>${escHTML(username)}</b>…`, 'loading');
  try {
    const { games } = await fetchUserGames(username, {
      max: Number(r.count.value) || 50,
      perf: r.perf.value,
    });
    if (!games.length) {
      setRadarStatus('No se encontraron partidas rated con esos filtros. Prueba con más partidas o con otro ritmo.', 'warn');
      return;
    }
    const res = analyzeGames(games, { username });
    renderRadarResults(res, { mode: 'user', username });
    setRadarStatus(`Análisis listo: <b>${res.totalGames}</b> partidas de <b>${escHTML(username)}</b>.`, 'ok');
  } catch (err) {
    setRadarStatus(escHTML(err?.message || 'No se pudieron descargar las partidas.'), 'bad');
  } finally {
    setRadarBusy(false);
  }
}

async function runRadarPgn() {
  if (radarState.busy) return;
  const r = radarEls();
  const text = r.pgn.value.trim();
  if (!text) {
    setRadarStatus('Pega un PGN o elige un archivo .pgn.', 'warn');
    r.pgn.focus();
    return;
  }
  setRadarBusy(true);
  r.results.innerHTML = '';
  setRadarStatus('<i class="spinner"></i> Leyendo y analizando el PGN…', 'loading');
  try {
    await sleep(30);
    const { games, skipped, total } = parsePgnGames(text);
    if (!games.length) {
      setRadarStatus(
        total
          ? 'No se pudo leer ninguna partida estándar del PGN (revisa que las jugadas sean legales y no sean de variantes).'
          : 'No se encontraron partidas en el texto.',
        'bad',
      );
      return;
    }
    const res = analyzeGames(games, { username: null });
    renderRadarResults(res, { mode: 'pgn', skipped, total });
    setRadarStatus(`Análisis listo: <b>${res.totalGames}</b> ${res.totalGames === 1 ? 'partida' : 'partidas'} analizadas.`, 'ok');
  } catch (err) {
    setRadarStatus(escHTML(err?.message || 'No se pudo analizar el PGN.'), 'bad');
  } finally {
    setRadarBusy(false);
  }
}

function radarRefHTML(ref) {
  const resTxt = ref.result === '1/2-1/2' ? '½–½' : ref.result === '*' ? '—' : ref.result;
  const date = ref.createdAt ? new Date(ref.createdAt).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) : '';
  const players = `${escHTML(ref.white)}${ref.whiteRating ? ` <small>${ref.whiteRating}</small>` : ''} – ${escHTML(ref.black)}${ref.blackRating ? ` <small>${ref.blackRating}</small>` : ''}`;
  const inner = `<span class="radar-game-res">${resTxt}</span><span class="radar-game-players">${players}</span>${date ? `<span class="radar-game-date">${date}</span>` : ''}`;
  return ref.url
    ? `<a class="radar-game" href="${escHTML(ref.url)}" target="_blank" rel="noopener" title="Ver la partida en Lichess">${inner}<span class="rg-link">↗</span></a>`
    : `<div class="radar-game">${inner}</div>`;
}

function radarTrapCardHTML(s, mode) {
  const t = s.trap;
  const pill = (n, cls, label) => (n ? `<span class="radar-pill ${cls}">${label} ${n}</span>` : '');
  const pills =
    mode === 'user'
      ? `${pill(s.fallen.length, 'bad', 'Caíste')}${pill(s.tended.length, 'gold', 'La tendiste')}${pill(s.avoided.length, 'good', 'Esquivaste')}${pill(s.opponentAvoided.length, 'muted', 'Tu rival esquivó')}`
      : `${pill(s.fallen.length, 'bad', 'Cayeron')}${pill(s.avoided.length, 'good', 'Se salvaron')}`;
  const refs = mode === 'user' ? [...s.fallen, ...s.tended, ...s.avoided].slice(0, 3) : [...s.fallen, ...s.avoided].slice(0, 3);
  let tip = '';
  if (mode === 'user') {
    if (s.fallen.length) {
      tip = `<p class="radar-tip">Caíste en la celada tras <b>${escHTML(s.fallen[0].played || t.moves[t.criticalPly].san)}</b>. Aprende a detectarla y practica cómo salvarte.</p>`;
    } else if (s.tended.length) {
      tip = `<p class="radar-tip">Reconociste la línea y tendiste la celada. Buen ojo.</p>`;
    } else if (s.avoided.length) {
      tip = `<p class="radar-tip">Te enfrentaste a la celada y encontraste la defensa.</p>`;
    } else if (s.opponentAvoided.length) {
      tip = `<p class="radar-tip">Tu rival esquivó la celada.</p>`;
    }
  } else if (s.fallen.length) {
    const victim = s.fallen[0].victimColor || 'white';
    tip = `<p class="radar-tip">Las <b>${sideName(victim)}</b> cayeron en la trampa tras <b>${escHTML(t.moves[t.criticalPly].san)}</b>.</p>`;
  }
  const practiceMode = s.fallen.length ? 'survive' : 'execute';
  const practiceLabel = s.fallen.length ? 'Practicar defensa' : 'Practicar ataque';
  return `<article class="radar-card" data-trap="${s.id}">
    <div class="radar-card-head">
      <div><span class="radar-card-kicker">${escHTML(t.eco)} · ${resultLabel(t)}</span><h4>${escHTML(t.name)}</h4></div>
      <div class="radar-pills">${pills}</div>
    </div>
    ${tip}
    ${refs.length ? `<div class="radar-games">${refs.map(radarRefHTML).join('')}</div>` : ''}
    <div class="radar-card-actions">
      <button class="btn sm" data-radar-practice="${s.id}" data-radar-mode="${practiceMode}">${practiceLabel}</button>
      <button class="btn ghost sm" data-radar-study="${s.id}">Estudiar celada</button>
    </div>
  </article>`;
}

function radarOpeningCardHTML(o, mode) {
  const total = o.wins + o.draws + o.losses;
  const wdl = total
    ? `<div class="radar-wdl" title="${o.wins} victorias, ${o.draws} tablas, ${o.losses} derrotas"><span class="win">${o.wins}V</span><span class="draw">${o.draws}E</span><span class="loss">${o.losses}D</span></div>`
    : '';
  return `<article class="radar-card">
    <div class="radar-card-head">
      <div><span class="radar-card-kicker">${escHTML(o.eco)} · ${o.count} ${o.count === 1 ? 'partida' : 'partidas'}</span><h4>${escHTML(o.name)}</h4></div>
      ${wdl}
    </div>
    <p class="radar-tip">${o.variations
      .slice(0, 3)
      .map((v) => `${escHTML(v.name)} <small>(${v.count})</small>`)
      .join(' · ')}</p>
    <div class="radar-card-actions"><button class="btn ghost sm" data-radar-opening="${o.id}">Estudiar apertura</button></div>
  </article>`;
}

function radarGameRowHTML(g) {
  const tags = [];
  if (g.trap) {
    const t = getTrap(g.trap.id);
    const cls = g.trap.type === 'fell' ? 'bad' : g.trap.type === 'avoided' ? 'good' : 'muted';
    const label = g.trap.type === 'fell' ? 'celada' : g.trap.type === 'avoided' ? 'esquivó' : 'se desvió';
    tags.push(`<span class="rg-tag ${cls}">${escHTML(t?.name || g.trap.id)} · ${label}</span>`);
  }
  if (g.opening) tags.push(`<span class="rg-tag">${escHTML(g.opening.variationName)}</span>`);
  const res = g.result === '1/2-1/2' ? '½–½' : g.result === '*' ? '—' : g.result;
  const names = `${escHTML(g.white)}${g.whiteRating ? ` (${g.whiteRating})` : ''} – ${escHTML(g.black)}${g.blackRating ? ` (${g.blackRating})` : ''}`;
  const inner = `<span class="rg-res ${g.userResult ? `res-${g.userResult}` : ''}">${res}</span><span class="rg-names">${names}</span><span class="rg-tags">${tags.join('')}</span>`;
  return g.url
    ? `<a class="radar-game-row" href="${escHTML(g.url)}" target="_blank" rel="noopener">${inner}<span class="rg-link">↗</span></a>`
    : `<div class="radar-game-row">${inner}</div>`;
}

function renderRadarResults(res, { mode, username = null, skipped = 0 }) {
  radarState.result = res;
  radarState.mode = mode;
  radarState.username = username;
  const el = radarEls().results;
  if (!el) return;
  if (!res.totalGames) {
    el.innerHTML = `<div class="radar-empty">No hay partidas para analizar.</div>`;
    return;
  }
  let html = `<div class="radar-summary">
      <div><strong>${res.totalGames}</strong><span>partidas analizadas</span></div>
      <div><strong>${res.totals.trapGames}</strong><span>con celada detectada</span></div>
      <div><strong>${res.openings.length}</strong><span>aperturas reconocidas</span></div>
    </div>`;
  if (skipped) html += `<p class="radar-note">Se ignoraron ${skipped} partidas no estándar o con posición inicial personalizada.</p>`;

  const traps = res.traps
    .slice()
    .sort((a, b) => b.fallen.length * 10 + b.tended.length * 3 + b.avoided.length - (a.fallen.length * 10 + a.tended.length * 3 + a.avoided.length));
  if (traps.length) {
    html += `<h3 class="radar-h">Celadas detectadas</h3><div class="radar-grid">${traps.map((s) => radarTrapCardHTML(s, mode)).join('')}</div>`;
  } else {
    html += `<div class="radar-empty">No se detectó ninguna de las ${TRAPS.length} celadas en estas partidas.${mode === 'user' ? ' Prueba con más partidas o con otro ritmo.' : ''}</div>`;
  }

  if (res.openings.length) {
    html += `<h3 class="radar-h">Aperturas reconocidas</h3><div class="radar-grid">${res.openings
      .slice(0, 8)
      .map((o) => radarOpeningCardHTML(o, mode))
      .join('')}</div>`;
  }

  html += `<details class="radar-details"><summary>Ver las ${res.games.length} ${res.games.length === 1 ? 'partida analizada' : 'partidas analizadas'}</summary>
      <div class="radar-games-list">${res.games.map(radarGameRowHTML).join('')}</div></details>`;
  el.innerHTML = html;
}

function handleRadarResultsClick(e) {
  const practice = e.target.closest('[data-radar-practice]');
  if (practice) {
    const id = practice.dataset.radarPractice;
    const mode = practice.dataset.radarMode === 'execute' ? 'execute' : 'survive';
    $('#radarDialog')?.close();
    selectTrap(id);
    setMode(mode);
    return;
  }
  const study = e.target.closest('[data-radar-study]');
  if (study) {
    $('#radarDialog')?.close();
    selectTrap(study.dataset.radarStudy);
    return;
  }
  const opening = e.target.closest('[data-radar-opening]');
  if (opening) {
    $('#radarDialog')?.close();
    selectOpening(opening.dataset.radarOpening);
  }
}

async function handlePgnFile(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const r = radarEls();
    setRadarTab('pgn');
    r.pgn.value = text;
    await runRadarPgn();
  } catch {
    setRadarStatus('No se pudo leer el archivo.', 'bad');
  }
}

/* ============================================================
   Puzzle del día, Lichess TV y retransmisiones
   ============================================================ */
const THEME_ES = {
  mateIn1: 'Mate en 1',
  mateIn2: 'Mate en 2',
  mateIn3: 'Mate en 3',
  mateIn4: 'Mate en 4',
  mateIn5: 'Mate en 5',
  mate: 'Mate',
  fork: 'Horquilla',
  pin: 'Clavada',
  skewer: 'Rayos X',
  discoveredAttack: 'Ataque a la descubierta',
  doubleCheck: 'Jaque doble',
  sacrifice: 'Sacrificio',
  deflection: 'Desviación',
  decoy: 'Cebo',
  clearance: 'Despeje',
  interference: 'Interferencia',
  quietMove: 'Jugada tranquila',
  defensiveMove: 'Jugada defensiva',
  attraction: 'Atracción',
  promotion: 'Coronación',
  underPromotion: 'Subpromoción',
  smotheredMate: 'Mate de la coz',
  backRankMate: 'Mate del pasillo',
  operaMate: 'Mate de la ópera',
  arabianMate: 'Mate árabe',
  anastasiaMate: 'Mate de Anastasia',
  bodenMate: 'Mate de Boden',
  doubleBishopMate: 'Mate de alfiles',
  hookMate: 'Mate del gancho',
  xRayAttack: 'Ataque de rayos X',
  trappedPiece: 'Pieza atrapada',
  hangingPiece: 'Pieza colgada',
  advancedPawn: 'Peón avanzado',
  endgame: 'Final',
  middlegame: 'Medio juego',
  opening: 'Apertura',
  crushing: 'Victoria decisiva',
  advantage: 'Ventaja',
  equality: 'Igualdad',
  enPassant: 'Al paso',
  castling: 'Enroque',
  zugzwang: 'Zugzwang',
  intermezzo: 'Jugada intermedia',
  capturingDefender: 'Capturar al defensor',
  kingsideAttack: 'Ataque en el flanco de rey',
  queensideAttack: 'Ataque en el flanco de dama',
  exposedKing: 'Rey expuesto',
  short: 'Solución corta',
  long: 'Solución larga',
  oneMove: 'Una jugada',
  pawnEndgame: 'Final de peones',
  rookEndgame: 'Final de torres',
  bishopEndgame: 'Final de alfiles',
  knightEndgame: 'Final de caballos',
  queenEndgame: 'Final de damas',
  queenRookEndgame: 'Final de dama y torre',
  rookPawnEndgame: 'Final de torre y peón',
};
const themeName = (t) => THEME_ES[t] || t;

let dailyPuzzle = null;
const liveExtras = { at: 0, channels: null, broadcasts: null, loading: false };

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function openLive() {
  const dlg = $('#liveDialog');
  if (!dlg) return;
  if (!dlg.open) dlg.showModal();
  const frame = $('#tvFrame');
  if (frame && !frame.getAttribute('src')) frame.src = tvEmbedUrl;
  ensureDailyPuzzle();
  loadLiveExtras();
}

async function ensureDailyPuzzle() {
  const box = $('#dailyPuzzle');
  if (!box) return;
  if (dailyPuzzle && dailyPuzzle.date === todayISO() && !dailyPuzzle.stale) {
    renderDailyPuzzle(dailyPuzzle);
    return;
  }
  if (!box.dataset.loading) box.innerHTML = `<div class="ls-loading"><i class="spinner"></i> Cargando puzzle del día…</div>`;
  box.dataset.loading = '1';
  try {
    dailyPuzzle = await fetchDailyPuzzle();
    renderDailyPuzzle(dailyPuzzle);
  } catch (err) {
    box.innerHTML = `<div class="ls-error">No se pudo cargar el puzzle del día. <a href="${puzzleUrl}" target="_blank" rel="noopener">Abrirlo en Lichess ↗</a></div>`;
  } finally {
    delete box.dataset.loading;
  }
}

function renderDailyPuzzle(p) {
  const box = $('#dailyPuzzle');
  if (!box) return;
  const themes = (p.themes || []).slice(0, 5).map((t) => `<span class="theme-tag">${escHTML(themeName(t))}</span>`).join('');
  box.innerHTML = `<div class="daily-board">${miniBoardHTML(p.fen, { lastMove: p.lastMove })}</div>
    <div class="daily-info">
      <div class="daily-meta">
        ${p.rating ? `<span class="chip-static">Rating ${p.rating}</span>` : ''}
        ${p.plays ? `<span class="chip-static">${fmtNum(p.plays)} intentos</span>` : ''}
        ${p.stale ? '<span class="chip-static warn">Guardado sin conexión</span>' : ''}
      </div>
      <div class="daily-themes">${themes}</div>
      <p class="muted small">${p.stale ? 'Sin conexión: mostrando el último puzzle guardado.' : 'Blancas juegan y ganan. Resuélvelo en Lichess para sumar tu intento.'}</p>
      <div class="daily-actions">
        <a class="btn sm" href="${puzzleUrl}" target="_blank" rel="noopener">Resolver en Lichess ↗</a>
        <a class="btn ghost sm" href="${analysisUrl(p.fen)}" target="_blank" rel="noopener">Analizar posición ↗</a>
      </div>
    </div>`;
}

const TV_NAMES = {
  best: 'Top',
  bullet: 'Bullet',
  blitz: 'Blitz',
  rapid: 'Rapid',
  classical: 'Clásicas',
  chess960: 'Chess960',
  antichess: 'Antichess',
  atomic: 'Atomic',
  crazyhouse: 'Crazyhouse',
  horde: 'Horde',
  kingOfTheHill: 'King of the Hill',
  racingKings: 'Racing Kings',
  threeCheck: 'Three-check',
  bughouse: 'Bughouse',
};

async function loadLiveExtras() {
  if (liveExtras.at && Date.now() - liveExtras.at < 60000 && liveExtras.channels && liveExtras.broadcasts) {
    renderTvChannels(liveExtras.channels);
    renderBroadcasts(liveExtras.broadcasts, false);
    return;
  }
  if (liveExtras.loading) return;
  liveExtras.loading = true;
  const chEl = $('#tvChannels');
  const bcEl = $('#broadcasts');
  if (chEl && !liveExtras.channels) chEl.innerHTML = `<div class="ls-loading"><i class="spinner"></i> Cargando canales…</div>`;
  if (bcEl) bcEl.innerHTML = `<div class="ls-loading"><i class="spinner"></i> Cargando retransmisiones…</div>`;
  const [ch, bc] = await Promise.allSettled([fetchTvChannels(), fetchTopBroadcasts()]);
  liveExtras.channels = ch.status === 'fulfilled' ? ch.value : [];
  liveExtras.broadcasts = bc.status === 'fulfilled' ? bc.value : [];
  liveExtras.at = Date.now();
  liveExtras.loading = false;
  renderTvChannels(liveExtras.channels);
  renderBroadcasts(liveExtras.broadcasts, bc.status !== 'fulfilled');
}

function renderTvChannels(channels) {
  const el = $('#tvChannels');
  if (!el) return;
  if (!channels?.length) {
    el.innerHTML = '';
    return;
  }
  el.innerHTML = channels
    .slice(0, 6)
    .map(
      (c) => `<a class="tv-chip" href="https://lichess.org/${encodeURIComponent(c.gameId)}" target="_blank" rel="noopener" title="Ver la partida en Lichess">
        <span class="tv-channel">${escHTML(TV_NAMES[c.channel] || c.channel)}</span>
        <span class="tv-user">${c.title ? `<b>${escHTML(c.title)}</b> ` : ''}${escHTML(c.user)}${c.rating ? ` <small>${c.rating}</small>` : ''}</span>
      </a>`,
    )
    .join('');
}

function renderBroadcasts(list, failed) {
  const el = $('#broadcasts');
  if (!el) return;
  if (failed || !list?.length) {
    el.innerHTML = `<p class="muted small">No hay retransmisiones disponibles ahora mismo. <a href="https://lichess.org/broadcasts" target="_blank" rel="noopener">Verlas en Lichess ↗</a></p>`;
    return;
  }
  el.innerHTML = list
    .map(
      (b) => `<a class="broadcast-row" href="${escHTML(b.url)}" target="_blank" rel="noopener">
        <span class="broadcast-name">${escHTML(b.name)}</span>
        ${b.tc ? `<span class="broadcast-tc">${escHTML(b.tc)}</span>` : ''}
      </a>`,
    )
    .join('');
}

/* ============================================================
   Compartir progreso (tarjeta PNG con canvas)
   ============================================================ */
function shareRoundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function shareUrl() {
  return /^https?:$/.test(location.protocol) ? `${location.origin}${location.pathname}` : 'amedgit.github.io/chess_academy';
}

function buildShareText() {
  const xp = totalXp();
  const rank = rankFor(xp);
  const dom = dominatedCount();
  const od = openingsDone();
  return `♞ Trampas de Apertura — Soy ${rank.name} con ${xp} XP: ${dom}/${TRAPS.length} celadas dominadas y ${od}/${totalVariations} variantes de apertura. Entrena gratis: ${shareUrl()}`;
}

function drawShareCard(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const xp = totalXp();
  const rank = rankFor(xp);
  const dom = dominatedCount();
  const od = openingsDone();
  const sans = 'Georgia, "Times New Roman", serif';
  const ui = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  const ink = '#1b1813';
  const paper = '#f4efe4';
  const paper2 = '#fbf8f1';
  const muted = '#5f5748';
  const tomato = '#d2472b';
  const forest = '#17453a';

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);

  // Papel cuadriculado + luces cálidas
  ctx.strokeStyle = 'rgba(27,24,19,0.045)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }
  let glow = ctx.createRadialGradient(1040, 40, 10, 1040, 40, 560);
  glow.addColorStop(0, 'rgba(239,177,74,0.4)');
  glow.addColorStop(1, 'rgba(239,177,74,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  glow = ctx.createRadialGradient(40, 630, 10, 40, 630, 520);
  glow.addColorStop(0, 'rgba(23,69,58,0.18)');
  glow.addColorStop(1, 'rgba(23,69,58,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.5;
  shareRoundRect(ctx, 16, 16, W - 32, H - 32, 26);
  ctx.stroke();

  // Marca: sello de tinta con sombra tomate
  ctx.fillStyle = tomato;
  shareRoundRect(ctx, 79, 63, 84, 84, 18);
  ctx.fill();
  ctx.fillStyle = ink;
  shareRoundRect(ctx, 72, 56, 84, 84, 18);
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = paper2;
  ctx.font = `bold 58px ${sans}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('♞', 114, 100);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ink;
  ctx.font = `700 27px ${sans}`;
  ctx.fillText('TRAMPAS DE APERTURA', 180, 92);
  ctx.fillStyle = muted;
  ctx.font = `600 19px ${ui}`;
  ctx.fillText('Aperturas y celadas · Entrenador de ajedrez', 180, 122);

  // Rango
  ctx.fillStyle = tomato;
  ctx.font = `800 18px ${ui}`;
  ctx.fillText('MI RANGO ACTUAL', 74, 214);
  let rankSize = 104;
  ctx.font = `700 ${rankSize}px ${sans}`;
  while (ctx.measureText(rank.name).width > 590 && rankSize > 54) {
    rankSize -= 6;
    ctx.font = `700 ${rankSize}px ${sans}`;
  }
  ctx.fillStyle = ink;
  ctx.fillText(rank.name, 70, 318);

  // Etiqueta de XP
  const xpText = `${xp} XP`;
  ctx.font = `700 24px ${ui}`;
  const xpW = ctx.measureText(xpText).width + 40;
  ctx.fillStyle = ink;
  shareRoundRect(ctx, 72, 346, xpW, 44, 10);
  ctx.fill();
  ctx.fillStyle = paper2;
  ctx.textAlign = 'center';
  ctx.fillText(xpText, 72 + xpW / 2, 375);
  ctx.textAlign = 'left';

  // Progreso de celadas
  ctx.fillStyle = muted;
  ctx.font = `800 16px ${ui}`;
  ctx.fillText('CELADAS DOMINADAS', 74, 438);
  ctx.textAlign = 'right';
  ctx.fillStyle = ink;
  ctx.font = `700 17px ${ui}`;
  ctx.fillText(`${dom} / ${TRAPS.length}`, 636, 438);
  ctx.textAlign = 'left';
  shareRoundRect(ctx, 74, 452, 562, 16, 8);
  ctx.fillStyle = '#e3d9c7';
  ctx.fill();
  const domW = Math.max(0, Math.min(1, dom / TRAPS.length)) * 562;
  if (domW > 4) {
    shareRoundRect(ctx, 74, 452, domW, 16, 8);
    const barGrad = ctx.createLinearGradient(74, 0, 636, 0);
    barGrad.addColorStop(0, forest);
    barGrad.addColorStop(1, '#2f7d63');
    ctx.fillStyle = barGrad;
    ctx.fill();
  }
  ctx.fillStyle = muted;
  ctx.font = `600 18px ${ui}`;
  ctx.fillText(`Variantes de apertura completadas: ${od} / ${totalVariations}`, 74, 506);
  ctx.fillStyle = '#8b8171';
  ctx.font = `500 17px ${ui}`;
  ctx.fillText('Entrena gratis, sin cuentas y también sin conexión.', 74, 540);

  // Tarjetas de estadísticas con sombra de imprenta
  const cards = [
    [`${dom} / ${TRAPS.length}`, 'Celadas dominadas'],
    [`${od} / ${totalVariations}`, 'Variantes de apertura'],
    [`${xp}`, 'Experiencia total'],
  ];
  cards.forEach(([value, label], i) => {
    const x = 716;
    const y = 190 + i * 126;
    const w = 412;
    const h = 108;
    ctx.fillStyle = ink;
    shareRoundRect(ctx, x + 6, y + 6, w, h, 16);
    ctx.fill();
    ctx.fillStyle = paper2;
    shareRoundRect(ctx, x, y, w, h, 16);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.font = `700 46px ${sans}`;
    ctx.textAlign = 'right';
    ctx.fillText(value, x + w - 28, y + 62);
    ctx.fillStyle = muted;
    ctx.font = `700 17px ${ui}`;
    ctx.fillText(label, x + w - 28, y + 90);
    ctx.textAlign = 'left';
  });

  // Pie
  ctx.strokeStyle = 'rgba(27,24,19,0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(72, 566);
  ctx.lineTo(1128, 566);
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = `700 18px ${ui}`;
  ctx.fillText(shareUrl(), 72, 596);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8b8171';
  ctx.font = `600 17px ${ui}`;
  ctx.fillText('Datos de Lichess · Hecho con ♞', 1128, 596);
  ctx.textAlign = 'left';
}

async function shareBlob() {
  const canvas = $('#shareCanvas');
  if (!canvas) return null;
  return new Promise((resolve) => {
    try {
      canvas.toBlob((b) => resolve(b), 'image/png');
    } catch {
      resolve(null);
    }
  });
}

function openShare() {
  const help = $('#helpDialog');
  if (help?.open) help.close();
  const dlg = $('#shareDialog');
  if (!dlg) return;
  if (!dlg.open) dlg.showModal();
  drawShareCard($('#shareCanvas'));
  const copyImg = $('#shareCopyImg');
  const nativeBtn = $('#shareNative');
  if (copyImg) copyImg.hidden = !(navigator.clipboard && window.ClipboardItem);
  if (nativeBtn) {
    nativeBtn.hidden = true;
    nativeBtn._file = null;
  }
  shareBlob().then((blob) => {
    if (!blob || !navigator.canShare || !navigator.share) return;
    try {
      const file = new File([blob], 'trampas-de-apertura.png', { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        nativeBtn.hidden = false;
        nativeBtn._file = file;
      }
    } catch {
      /* sin compartir nativo */
    }
  });
}

async function downloadShare() {
  const blob = await shareBlob();
  if (!blob) {
    toast('No se pudo generar la imagen');
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'trampas-de-apertura.png';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
  toast('Tarjeta descargada');
}

async function copyShareImage() {
  const blob = await shareBlob();
  if (!blob || !navigator.clipboard || !window.ClipboardItem) {
    toast('Tu navegador no permite copiar imágenes');
    return;
  }
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    toast('Imagen copiada al portapapeles');
  } catch {
    toast('No se pudo copiar la imagen; prueba a descargarla');
  }
}

async function nativeShare() {
  const btn = $('#shareNative');
  let file = btn?._file || null;
  if (!file) {
    const blob = await shareBlob();
    if (!blob) return;
    file = new File([blob], 'trampas-de-apertura.png', { type: 'image/png' });
  }
  try {
    await navigator.share({ files: [file], title: 'Trampas de Apertura', text: buildShareText() });
  } catch (err) {
    if (err?.name !== 'AbortError') toast('No se pudo compartir');
  }
}

/* ============================================================
   Jugar la posición contra Stockfish (WASM local)
   ============================================================ */
const ENGINE_LEVELS = {
  easy: { skill: 1, depth: 4, label: 'Fácil' },
  medium: { skill: 8, depth: 9, label: 'Medio' },
  hard: { skill: 15, depth: 13, label: 'Difícil' },
  expert: { skill: 20, depth: 16, label: 'Experto' },
};
let engineBoard = null;
let sf = null;
const engineState = {
  open: false,
  startFen: null,
  userSide: 'white',
  level: 'medium',
  game: null,
  history: [],
  sanHistory: [],
  busy: false,
  finished: false,
  engineReady: false,
  token: 0,
  lastMove: null,
};

function engineColor() {
  return engineState.userSide === 'white' ? 'w' : 'b';
}

function engineEls() {
  return {
    dialog: $('#engineDialog'),
    status: $('#engineStatus'),
    statusText: $('#engineStatusText'),
    eval: $('#engineEval'),
    evalText: $('#engineEvalText'),
    evalFill: $('#engineEvalFill'),
    side: $('#engineSide'),
    level: $('#engineLevel'),
    moves: $('#engineMoves'),
  };
}

function setEngineStatus(type, text) {
  const e = engineEls();
  if (!e.status) return;
  e.status.className = `engine-status ${type || ''}`.trim();
  e.statusText.textContent = text;
}

function openEngine() {
  const e = engineEls();
  if (!e.dialog || !e.status) return;
  if (!engineBoard) engineBoard = new Board($('#engineBoard'), { onMove: onEngineBoardMove });
  engineState.startFen = state.game.fen();
  engineState.userSide = colorOf(state.game);
  engineState.level = e.level?.value || 'medium';
  engineState.open = true;
  if (e.level) e.level.value = engineState.level;
  if (!e.dialog.open) e.dialog.showModal();
  startEngineGame();
  ensureEngine();
}

async function ensureEngine() {
  if (!sf) sf = new Stockfish('js/engine/stockfish.js');
  try {
    await sf.init();
    if (!engineState.open) return;
    engineState.engineReady = true;
    maybeEngineMove();
  } catch (err) {
    if (!engineState.open) return;
    engineState.engineReady = false;
    setEngineStatus('error', err?.message || 'No se pudo cargar Stockfish. Abre la web por HTTP/HTTPS.');
  }
}

function engineEndText() {
  const g = engineState.game;
  if (!g) return '';
  if (g.isCheckmate()) {
    const loser = g.turn() === 'w' ? 'white' : 'black';
    return loser === engineState.userSide ? 'Jaque mate. Gana Stockfish.' : '¡Jaque mate! Ganas tú.';
  }
  if (g.isStalemate()) return 'Tablas por ahogado.';
  if (g.isThreefoldRepetition()) return 'Tablas por triple repetición.';
  if (g.isInsufficientMaterial()) return 'Tablas por material insuficiente.';
  if (g.isDraw()) return 'Tablas.';
  return 'Fin de la partida.';
}

function startEngineGame() {
  const e = engineEls();
  engineState.token++;
  sf?.stop();
  engineState.game = new Chess(engineState.startFen);
  engineState.history = [{ fen: engineState.game.fen(), lastMove: null }];
  engineState.sanHistory = [];
  engineState.lastMove = null;
  engineState.busy = false;
  engineState.finished = false;
  if (e.moves) e.moves.innerHTML = '';
  if (e.eval) e.eval.hidden = true;
  if (e.side) {
    $$('[data-engine-side]', e.side).forEach((b) => b.classList.toggle('active', b.dataset.engineSide === engineState.userSide));
  }
  engineBoard.setOrientation(engineState.userSide);
  if (engineState.game.isGameOver()) {
    engineState.finished = true;
    renderEngineBoard(false);
    setEngineStatus('warn', 'La posición ya está terminada. Retrocede en la lección para jugar desde otra.');
    return;
  }
  renderEngineBoard(true);
  if (engineState.game.turn() !== engineColor()) {
    if (engineState.engineReady) engineThink();
    else setEngineStatus('think', 'Cargando Stockfish…');
  } else {
    setEngineStatus('', 'Tu turno');
  }
}

function renderEngineBoard(allowInteractive = true) {
  const g = engineState.game;
  if (!g || !engineBoard) return;
  const checkSq = g.isCheck() ? kingSquare(g, g.turn()) : null;
  engineBoard.setPosition(g.fen(), { lastMove: engineState.lastMove, checkSq });
  engineBoard.setLegalMoves(g.moves({ verbose: true }));
  const can = allowInteractive && !engineState.busy && !engineState.finished && g.turn() === engineColor();
  engineBoard.setInteractive(can, can ? g.turn() : null);
  const side = engineEls().side;
  if (side) $$('[data-engine-side]', side).forEach((b) => b.classList.toggle('active', b.dataset.engineSide === engineState.userSide));
}

function renderEngineMoves() {
  const box = engineEls().moves;
  if (!box) return;
  const parts = [];
  for (let i = 0; i < engineState.sanHistory.length; i += 2) {
    const opp = engineState.sanHistory[i + 1];
    parts.push(`<span class="em-pair"><b>${i / 2 + 1}.</b> ${escHTML(engineState.sanHistory[i])}${opp ? ` ${escHTML(opp)}` : ''}</span>`);
  }
  box.innerHTML = parts.join('') || '<span class="muted small">Sin jugadas todavía.</span>';
  box.scrollTop = box.scrollHeight;
}

function updateEngineEval(score) {
  const e = engineEls();
  if (!e.eval || !e.evalText || !e.evalFill) return;
  const info = evalInfo(score);
  if (!info) return;
  e.eval.hidden = false;
  e.evalText.textContent = info.text;
  e.evalText.className = `engine-eval-score ${info.side}`;
  e.evalFill.style.width = `${info.whitePct}%`;
}

function maybeEngineMove() {
  if (!engineState.open || !engineState.engineReady || !engineState.game) return;
  if (engineState.finished || engineState.busy) return;
  if (engineState.game.turn() !== engineColor()) engineThink();
}

async function engineThink() {
  const g = engineState.game;
  if (!g || engineState.finished || !engineState.engineReady || !sf) return;
  engineState.busy = true;
  const token = ++engineState.token;
  const sideTurn = g.turn();
  const level = ENGINE_LEVELS[engineState.level] || ENGINE_LEVELS.medium;
  renderEngineBoard(false);
  setEngineStatus('think', 'Stockfish pensando…');
  let best = null;
  try {
    best = await sf.go({
      fen: g.fen(),
      skill: level.skill,
      depth: level.depth,
      onInfo: (info) => {
        if (token !== engineState.token || !engineState.open) return;
        let cp = typeof info.cp === 'number' ? info.cp : null;
        let mate = typeof info.mate === 'number' ? info.mate : null;
        if (sideTurn === 'b') {
          if (cp !== null) cp = -cp;
          if (mate !== null) mate = -mate;
        }
        updateEngineEval(mate !== null ? { mate } : { cp });
      },
    });
  } catch {
    best = null;
  }
  if (token !== engineState.token || !engineState.open) return;
  engineState.busy = false;
  if (!best) {
    if (engineState.engineReady) {
      engineState.finished = true;
      renderEngineBoard(false);
      setEngineStatus('warn', 'Stockfish no encontró jugada.');
    }
    return;
  }
  let mv = null;
  try {
    mv = g.move({ from: best.from, to: best.to, promotion: best.promotion || 'q' });
  } catch {
    mv = null;
  }
  if (!mv) {
    engineState.finished = true;
    renderEngineBoard(false);
    setEngineStatus('bad', 'Stockfish devolvió una jugada no válida.');
    return;
  }
  engineState.lastMove = { from: mv.from, to: mv.to };
  engineState.sanHistory.push(mv.san);
  engineState.history.push({ fen: g.fen(), lastMove: engineState.lastMove });
  soundFor(mv);
  renderEngineMoves();
  if (g.isGameOver()) {
    engineState.finished = true;
    renderEngineBoard(false);
    const mate = g.isCheckmate();
    const userWins = mate && g.turn() !== engineColor();
    setEngineStatus(mate ? (userWins ? 'ok' : 'bad') : '', engineEndText());
    return;
  }
  renderEngineBoard(true);
  setEngineStatus('', 'Tu turno');
}

function onEngineBoardMove(from, to, promotion) {
  const g = engineState.game;
  if (!g || engineState.busy || engineState.finished) return;
  if (g.turn() !== engineColor()) return;
  const legal = g.moves({ verbose: true }).find((m) => m.from === from && m.to === to && (!m.promotion || m.promotion === promotion));
  if (!legal) return;
  let mv = null;
  try {
    mv = legal.promotion ? g.move({ from, to, promotion: legal.promotion }) : g.move({ from, to });
  } catch {
    mv = null;
  }
  if (!mv) return;
  engineState.lastMove = { from: mv.from, to: mv.to };
  engineState.sanHistory.push(mv.san);
  engineState.history.push({ fen: g.fen(), lastMove: engineState.lastMove });
  soundFor(mv);
  renderEngineMoves();
  if (g.isGameOver()) {
    engineState.finished = true;
    renderEngineBoard(false);
    const mate = g.isCheckmate();
    const userWins = mate && g.turn() !== engineColor();
    setEngineStatus(mate ? (userWins ? 'ok' : 'bad') : '', engineEndText());
    return;
  }
  if (!engineState.engineReady) {
    setEngineStatus('think', 'Cargando Stockfish…');
    renderEngineBoard(false);
    ensureEngine().then(maybeEngineMove);
    return;
  }
  renderEngineBoard(false);
  engineThink();
}

function engineUndo() {
  const g = engineState.game;
  if (!g || engineState.history.length <= 1) return;
  engineState.token++;
  sf?.stop();
  engineState.busy = false;
  engineState.finished = false;
  const user = engineColor();
  do {
    engineState.history.pop();
    engineState.sanHistory.pop();
  } while (engineState.history.length > 1 && new Chess(engineState.history[engineState.history.length - 1].fen).turn() !== user);
  const top = engineState.history[engineState.history.length - 1];
  engineState.game = new Chess(top.fen);
  engineState.lastMove = top.lastMove || null;
  const e = engineEls();
  if (e.eval) e.eval.hidden = true;
  renderEngineMoves();
  renderEngineBoard(true);
  if (engineState.game.turn() !== engineColor()) {
    // Si juegas con negras, al deshacer hasta el inicio le toca abrir a Stockfish.
    if (engineState.engineReady) engineThink();
    else {
      setEngineStatus('think', 'Cargando Stockfish…');
      renderEngineBoard(false);
      ensureEngine().then(maybeEngineMove);
    }
  } else {
    setEngineStatus('', 'Tu turno');
  }
}

function engineSetSide(side) {
  if (!['white', 'black'].includes(side) || engineState.userSide === side) return;
  engineState.userSide = side;
  startEngineGame();
  maybeEngineMove();
}

function closeEngine() {
  engineState.open = false;
  engineState.token++;
  engineState.busy = false;
  engineState.finished = false;
  engineState.engineReady = false;
  sf?.quit();
  sf = null;
}

/* ============================================================
   Eventos de las funciones Lichess
   ============================================================ */
let extraEventsBound = false;
function bindExtraEvents() {
  if (extraEventsBound) return;
  extraEventsBound = true;

  /* --- panel de datos de Lichess --- */
  els.panelContent.addEventListener('change', (e) => {
    if (e.target?.id === 'lsSource') {
      lsSettings.source = e.target.value;
      saveLichessSettings();
      resetLiveState();
      renderPanel();
    }
  });
  els.panelContent.addEventListener('keydown', (e) => {
    if (e.target?.id === 'lsTokenInput' && e.key === 'Enter') {
      e.preventDefault();
      saveTokenFromInput();
    }
  });
  els.panelContent.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ls]');
    if (!btn) return;
    const act = btn.dataset.ls;
    if (act === 'saveToken') saveTokenFromInput();
    else if (act === 'forgetToken') {
      lsSettings.token = '';
      saveLichessSettings();
      resetLiveState();
      renderPanel();
      toast('Token olvidado');
    } else if (act === 'retry') {
      resetLiveState();
      renderPanel();
    }
  });

  /* --- radar --- */
  const r = radarEls();
  if (r.dialog) {
    r.tabs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-radar-tab]');
      if (b) setRadarTab(b.dataset.radarTab);
    });
    r.run.addEventListener('click', runRadarUser);
    r.pgnRun.addEventListener('click', runRadarPgn);
    r.user.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runRadarUser();
      }
    });
    r.results.addEventListener('click', handleRadarResultsClick);
    r.pgnFile.addEventListener('change', () => {
      const file = r.pgnFile.files?.[0];
      if (file) handlePgnFile(file);
      r.pgnFile.value = '';
    });
    const dropTargets = [r.pgnDrop, r.pgn];
    dropTargets.forEach((el) => {
      if (!el) return;
      el.addEventListener('dragover', (e) => {
        e.preventDefault();
        r.pgnDrop?.classList.add('drag');
      });
      el.addEventListener('dragleave', () => r.pgnDrop?.classList.remove('drag'));
      el.addEventListener('drop', (e) => {
        e.preventDefault();
        r.pgnDrop?.classList.remove('drag');
        const file = e.dataTransfer?.files?.[0];
        if (file) handlePgnFile(file);
      });
    });
  }

  /* --- live --- */
  const tvDlg = $('#liveDialog');
  if (tvDlg) {
    tvDlg.addEventListener('close', () => {
      const frame = $('#tvFrame');
      /* se deja cargado para la próxima apertura; no reproduce audio si no está visible */
    });
  }

  /* --- compartir --- */
  const shareDlg = $('#shareDialog');
  if (shareDlg) {
    $('#shareDownload')?.addEventListener('click', downloadShare);
    $('#shareCopyImg')?.addEventListener('click', copyShareImage);
    $('#shareNative')?.addEventListener('click', nativeShare);
    $('#shareTextBtn')?.addEventListener('click', () => {
      copyText(buildShareText());
      toast('Texto copiado');
    });
  }

  /* --- motor --- */
  const e = engineEls();
  if (e.dialog) {
    e.dialog.addEventListener('close', closeEngine);
    $('#engineReset')?.addEventListener('click', () => {
      startEngineGame();
      maybeEngineMove();
    });
    $('#engineUndo')?.addEventListener('click', engineUndo);
    $('#engineFlip')?.addEventListener('click', () => engineBoard?.flip());
    if (e.level) {
      e.level.addEventListener('change', () => {
        engineState.level = e.level.value;
      });
    }
    if (e.side) {
      e.side.addEventListener('click', (ev) => {
        const b = ev.target.closest('[data-engine-side]');
        if (b) engineSetSide(b.dataset.engineSide);
      });
    }
  }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (!/^https?:$/.test(location.protocol)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {
      /* SW no disponible: la app sigue funcionando */
    });
  });
}

/* ============================================================
   UI auxiliar
   ============================================================ */
function openSidebar() {
  if (!isMobile()) {
    document.body.classList.remove('sidebar-collapsed');
    els.menuBtn.setAttribute('aria-expanded', 'true');
    saveViewSettings();
    return;
  }
  els.sidebar.classList.add('open');
  els.scrim.hidden = false;
  els.menuBtn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  els.sidebar.classList.remove('open');
  els.scrim.hidden = true;
  document.body.style.overflow = '';
  els.menuBtn.setAttribute(
    'aria-expanded',
    String(isMobile() ? false : !document.body.classList.contains('sidebar-collapsed')),
  );
}

function collapseSidebar() {
  if (isMobile()) {
    closeSidebar();
    return;
  }
  document.body.classList.add('sidebar-collapsed');
  els.menuBtn.setAttribute('aria-expanded', 'false');
  saveViewSettings();
}

function toggleSidebar() {
  if (isMobile()) {
    if (els.sidebar.classList.contains('open')) closeSidebar();
    else openSidebar();
    return;
  }
  if (document.body.classList.contains('sidebar-collapsed')) openSidebar();
  else collapseSidebar();
}

function toggleSound() {
  store.sound = !store.sound;
  sound.enabled = store.sound;
  saveStore();
  document.body.classList.toggle('muted', !store.sound);
  if (store.sound) sound.play('click');
}

function toast(text) {
  clearTimeout(toastTimer);
  els.toast.textContent = text;
  els.toast.classList.add('show');
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2800);
}

/* ============================================================
   Arranque
   ============================================================ */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
