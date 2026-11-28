import { Chess } from './vendor/chess.js';
import { TRAPS, FAMILIES, getTrap, sideName, opposite } from './data.js';
import { OPENINGS, getOpening, getVariation, openingKey, totalVariations, allVariations } from './openings.js';
import { Board, pieceSrc } from './board.js';
import { Sound } from './sound.js';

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
  els.menuBtn.addEventListener('click', openSidebar);
  els.closeSidebar.addEventListener('click', closeSidebar);
  els.scrim.addEventListener('click', closeSidebar);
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
    if (isMobile()) openSidebar();
  });
  els.resetBtn.addEventListener('click', resetProgress);

  document.addEventListener('keydown', onKeydown);
  window.addEventListener('resize', () => {
    if (!isMobile()) closeSidebar();
  });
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
  els.searchInput.value = '';
  els.pendingBtn.setAttribute('aria-pressed', 'false');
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

function renderStage() {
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
  const list = TRAPS.filter((t) => {
    if (state.family !== 'all' && t.family !== state.family) return false;
    if (state.pendingOnly && isDominated(t.id)) return false;
    if (!q) return true;
    return `${t.name} ${t.eco} ${t.tagline} ${famName(t.family)}`.toLowerCase().includes(q);
  });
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
      return `<button class="trap-card ${active ? 'active' : ''}" data-id="${t.id}" ${active ? 'aria-current="true"' : ''}>
        <span class="trap-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="trap-main">
          <span class="trap-name">${t.name}</span>
          <span class="trap-sub"><span class="eco">${t.eco}</span><span class="dot">·</span>${resultLabel(t)}<span class="dot">·</span>${sideName(t.side)}</span>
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
  const list = OPENINGS.filter((o) => {
    if (state.family !== 'all' && o.family !== state.family) return false;
    if (state.pendingOnly && openingDoneCount(o) === o.variations.length) return false;
    if (!q) return true;
    const hay = `${o.name} ${o.eco} ${o.tagline} ${famName(o.family)} ${o.variations
      .map((v) => `${v.name} ${v.eco}`)
      .join(' ')}`.toLowerCase();
    return hay.includes(q);
  });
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
      return `<button class="trap-card ${active ? 'active' : ''}" data-id="${o.id}" ${active ? 'aria-current="true"' : ''}>
        <span class="trap-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="trap-main">
          <span class="trap-name">${o.name}</span>
          <span class="trap-sub"><span class="eco">${o.eco}</span><span class="dot">·</span>${o.variations.length} variantes<span class="dot">·</span>${sideName(o.side)}</span>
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
   UI auxiliar
   ============================================================ */
function openSidebar() {
  if (!isMobile()) return;
  els.sidebar.classList.add('open');
  els.scrim.hidden = false;
  els.menuBtn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  els.sidebar.classList.remove('open');
  els.scrim.hidden = true;
  els.menuBtn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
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
