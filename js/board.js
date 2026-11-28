const FILES = 'abcdefgh';

export const pieceSrc = (color, type) => `js/pieces/${color}${type.toUpperCase()}.svg`;

export class Board {
  constructor(el, { onMove, onSelect } = {}) {
    this.el = el;
    this.onMove = onMove || (() => {});
    this.onSelect = onSelect || (() => {});
    this.orientation = 'white';
    this.interactive = false;
    this.movable = null;
    this.fen = null;
    this.pos = new Map();
    this.legalMoves = [];
    this.selected = null;
    this.targets = [];
    this.lastMove = null;
    this.checkSq = null;
    this.annotations = { arrows: [], circles: [] };
    this.sqEls = new Map();
    this.pieceEls = new Map();
    this._placement = null;
    this._animate = null;
    this._drag = null;
    this._promo = null;
    this._flashTimers = new Map();

    this.squaresEl = document.createElement('div');
    this.squaresEl.className = 'board-squares';
    this.piecesEl = document.createElement('div');
    this.piecesEl.className = 'board-pieces';

    this.svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svgEl.classList.add('board-svg');
    this.svgEl.setAttribute('viewBox', '0 0 100 100');
    this.svgEl.setAttribute('aria-hidden', 'true');

    this.promoEl = document.createElement('div');
    this.promoEl.className = 'promo';
    this.promoEl.hidden = true;

    el.append(this.squaresEl, this.piecesEl, this.svgEl, this.promoEl);
    this._buildSquares();
    this._bind();
  }

  /* ------------------------------ geometry ------------------------------ */
  squareFR(sq) {
    const fi = sq.charCodeAt(0) - 97;
    const ri = sq.charCodeAt(1) - 49;
    if (this.orientation === 'white') return { col: fi, row: 7 - ri };
    return { col: 7 - fi, row: ri };
  }

  frSquare(col, row) {
    if (this.orientation === 'white') return FILES[col] + (8 - row);
    return FILES[7 - col] + (row + 1);
  }

  _squareFromEvent(e) {
    const r = this.el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (x < 0 || y < 0 || x >= r.width || y >= r.height) return null;
    const col = Math.min(7, Math.floor((x / r.width) * 8));
    const row = Math.min(7, Math.floor((y / r.height) * 8));
    return this.frSquare(col, row);
  }

  /* ------------------------------ build ------------------------------ */
  _buildSquares() {
    this.squaresEl.innerHTML = '';
    this.sqEls.clear();
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const sq = this.frSquare(col, row);
        const fi = sq.charCodeAt(0) - 97;
        const rank = Number(sq[1]);
        const d = document.createElement('div');
        d.className = `sq ${(fi + rank) % 2 === 0 ? 'light' : 'dark'}`;
        d.dataset.square = sq;
        if (row === 7) {
          const f = document.createElement('span');
          f.className = 'coord coord-file';
          f.textContent = sq[0];
          d.append(f);
        }
        if (col === 0) {
          const r = document.createElement('span');
          r.className = 'coord coord-rank';
          r.textContent = sq[1];
          d.append(r);
        }
        this.squaresEl.append(d);
        this.sqEls.set(sq, d);
      }
    }
  }

  _bind() {
    this.el.addEventListener('pointerdown', (e) => this._onDown(e));
    this.el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /* ------------------------------ public API ------------------------------ */
  setOrientation(o) {
    if (o === this.orientation) return;
    this.orientation = o;
    this._buildSquares();
    this._renderPieces(this._placement, null);
    this._renderHighlights();
    if (this.annotations) this._renderAnnotations();
  }

  flip() {
    this.setOrientation(this.orientation === 'white' ? 'black' : 'white');
  }

  setInteractive(on, movable = null) {
    this.interactive = !!on;
    this.movable = movable;
    this.el.classList.toggle('interactive', this.interactive);
    if (!on) this.clearSelection();
    else this._renderHighlights();
  }

  setPosition(fen, { lastMove = null, checkSq = null, animate = false } = {}) {
    this.fen = fen;
    this.lastMove = lastMove;
    this.checkSq = checkSq;
    const placement = fen.split(' ')[0];
    this.pos = parsePlacement(placement);
    if (placement !== this._placement) {
      this._placement = placement;
      this._renderPieces(placement, animate ? lastMove : null);
    }
    this.clearSelection();
    this._renderHighlights();
    if (this._promo) this._hidePromo();
  }

  setLegalMoves(moves) {
    this.legalMoves = moves || [];
  }

  setAnnotations(arrows = [], circles = []) {
    this.annotations = { arrows, circles };
    this._renderAnnotations();
  }

  clearAnnotations() {
    this.annotations = { arrows: [], circles: [] };
    this._renderAnnotations();
  }

  clearSelection() {
    this.selected = null;
    this.targets = [];
    this._renderHighlights();
  }

  select(square) {
    if (!square) return this.clearSelection();
    if (this.selected === square) return this.clearSelection();
    this.selected = square;
    this.targets = this.legalMoves
      .filter((m) => m.from === square)
      .map((m) => ({ to: m.to, capture: !!m.captured, promotion: m.promotion || null }));
    this._renderHighlights();
  }

  flashSquare(square, type = 'bad') {
    const el = this.sqEls.get(square);
    if (!el) return;
    el.classList.remove('flash-bad', 'flash-good');
    void el.offsetWidth;
    el.classList.add(type === 'bad' ? 'flash-bad' : 'flash-good');
    clearTimeout(this._flashTimers.get(square));
    const t = setTimeout(() => el.classList.remove('flash-bad', 'flash-good'), 480);
    this._flashTimers.set(square, t);
  }

  /* ------------------------------ pieces ------------------------------ */
  _renderPieces(placement, animateMove) {
    this.piecesEl.innerHTML = '';
    this.pieceEls.clear();
    if (!placement) return;
    const rows = placement.split('/');
    for (let r = 0; r < 8; r++) {
      let file = 0;
      for (const ch of rows[r]) {
        if (ch >= '1' && ch <= '8') {
          file += Number(ch);
          continue;
        }
        const lower = ch.toLowerCase();
        const color = ch === lower ? 'b' : 'w';
        const sq = FILES[file] + (8 - r);
        const { col, row } = this.squareFR(sq);
        const el = document.createElement('div');
        el.className = 'piece';
        el.dataset.square = sq;
        el.style.left = `${col * 12.5}%`;
        el.style.top = `${row * 12.5}%`;
        const img = document.createElement('img');
        img.src = pieceSrc(color, lower);
        img.alt = '';
        img.draggable = false;
        el.append(img);
        if (animateMove && animateMove.to === sq) {
          const from = this.squareFR(animateMove.from);
          el.style.setProperty('--dx', from.col - col);
          el.style.setProperty('--dy', from.row - row);
          el.classList.add('slide');
        }
        if (this.movable && color === this.movable) el.classList.add('movable');
        this.piecesEl.append(el);
        this.pieceEls.set(sq, el);
        file++;
      }
    }
  }

  /* ------------------------------ highlights ------------------------------ */
  _renderHighlights() {
    for (const [sq, el] of this.sqEls) {
      el.classList.toggle('selected', sq === this.selected);
      el.classList.toggle('last', !!this.lastMove && (this.lastMove.from === sq || this.lastMove.to === sq));
      el.classList.toggle('check', sq === this.checkSq);
      const t = this.targets.find((m) => m.to === sq);
      el.classList.toggle('legal', !!t && !t.capture);
      el.classList.toggle('legal-capture', !!t && t.capture);
    }
    for (const [sq, el] of this.pieceEls) {
      el.classList.toggle('movable', !!this.movable && this.pos.get(sq)?.color === this.movable);
    }
    this.el.classList.toggle('movable-turn', this.interactive && !!this.movable);
  }

  /* ------------------------------ annotations ------------------------------ */
  _renderAnnotations() {
    const NS = 'http://www.w3.org/2000/svg';
    this.svgEl.innerHTML = '';
    const center = (sq) => {
      const { col, row } = this.squareFR(sq);
      return [(col + 0.5) * 12.5, (row + 0.5) * 12.5];
    };
    for (const [from, to] of this.annotations.arrows || []) {
      const [x1, y1] = center(from);
      const [x2, y2] = center(to);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const sx = x1 + ux * 5.2;
      const sy = y1 + uy * 5.2;
      const bx = x2 - ux * 6.8;
      const by = y2 - uy * 6.8;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', sx);
      line.setAttribute('y1', sy);
      line.setAttribute('x2', bx);
      line.setAttribute('y2', by);
      line.setAttribute('class', 'arrow-line');
      this.svgEl.append(line);

      const px = -uy;
      const py = ux;
      const tipX = x2 - ux * 1.2;
      const tipY = y2 - uy * 1.2;
      const poly = document.createElementNS(NS, 'polygon');
      poly.setAttribute(
        'points',
        `${tipX},${tipY} ${bx + px * 2.7},${by + py * 2.7} ${bx - px * 2.7},${by - py * 2.7}`,
      );
      poly.setAttribute('class', 'arrow-head');
      this.svgEl.append(poly);
    }
    for (const sq of this.annotations.circles || []) {
      const [cx, cy] = center(sq);
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', cx);
      c.setAttribute('cy', cy);
      c.setAttribute('r', '5.2');
      c.setAttribute('class', 'mark-circle');
      this.svgEl.append(c);
    }
  }

  /* ------------------------------ interaction ------------------------------ */
  _onDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (this._promo) return;
    if (!this.interactive) return;
    const sq = this._squareFromEvent(e);
    if (!sq) return;

    if (this.selected) {
      const target = this.targets.find((m) => m.to === sq);
      if (target) {
        e.preventDefault();
        const from = this.selected;
        this._clearGhostHover();
        this.clearSelection();
        this._attemptMove(from, sq);
        return;
      }
    }

    const p = this.pos.get(sq);
    if (!p || p.color !== this.movable) {
      if (this.selected) this.clearSelection();
      return;
    }

    e.preventDefault();
    this.select(sq);
    this.onSelect(sq);
    this._startDrag(e, sq);
  }

  _startDrag(e, from) {
    this._drag = {
      from,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      id: e.pointerId,
      ghost: null,
      color: this.pos.get(from).color,
      type: this.pos.get(from).type,
    };
    const onMove = (ev) => this._onDragMove(ev);
    const onUp = (ev) => this._onDragUp(ev);
    this._drag.onMove = onMove;
    this._drag.onUp = onUp;
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  _onDragMove(e) {
    const d = this._drag;
    if (!d) return;
    const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
    if (!d.moved && dist > 5) {
      d.moved = true;
      this._createGhost(d, e);
      const el = this.pieceEls.get(d.from);
      if (el) el.classList.add('dragging');
    }
    if (!d.moved) return;
    e.preventDefault();
    if (d.ghost) {
      d.ghost.style.left = `${e.clientX}px`;
      d.ghost.style.top = `${e.clientY}px`;
    }
    const sq = this._squareFromEvent(e);
    this._clearGhostHover();
    if (sq && this.targets.some((m) => m.to === sq)) {
      this.sqEls.get(sq)?.classList.add('ghost-hover');
    }
  }

  _createGhost(d, e) {
    const r = this.el.getBoundingClientRect();
    const size = (r.width / 8) * 0.92;
    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    ghost.style.width = `${size}px`;
    ghost.style.height = `${size}px`;
    ghost.style.left = `${e.clientX}px`;
    ghost.style.top = `${e.clientY}px`;
    const img = document.createElement('img');
    img.src = pieceSrc(d.color, d.type);
    img.draggable = false;
    ghost.append(img);
    document.body.append(ghost);
    d.ghost = ghost;
  }

  _onDragUp(e) {
    const d = this._drag;
    if (!d) return;
    window.removeEventListener('pointermove', d.onMove);
    window.removeEventListener('pointerup', d.onUp);
    window.removeEventListener('pointercancel', d.onUp);
    this._drag = null;
    this._clearGhostHover();
    if (d.ghost) d.ghost.remove();
    const el = this.pieceEls.get(d.from);
    if (el) el.classList.remove('dragging');
    if (!d.moved) return;
    const sq = this._squareFromEvent(e);
    if (!sq) return;
    if (sq === d.from) return;
    const target = this.targets.find((m) => m.to === sq);
    if (target) {
      this.clearSelection();
      this._attemptMove(d.from, sq);
    } else {
      const p = this.pos.get(sq);
      if (p && p.color === this.movable) {
        this.select(sq);
        this.onSelect(sq);
      }
    }
  }

  _clearGhostHover() {
    for (const el of this.sqEls.values()) el.classList.remove('ghost-hover');
  }

  _attemptMove(from, to) {
    const promo = this.targets.find((m) => m.to === to && m.promotion);
    const isPromo = promo || this.legalMoves.some((m) => m.from === from && m.to === to && m.promotion);
    if (isPromo) {
      const color = this.pos.get(from)?.color || 'w';
      this.showPromotion(color, to, (piece) => {
        if (piece) this.onMove(from, to, piece);
      });
      return;
    }
    this.onMove(from, to);
  }

  /* ------------------------------ promotion ------------------------------ */
  showPromotion(color, square, cb) {
    this._hidePromo();
    this._promo = { cb };
    const size = this.el.clientWidth;
    const s = size / 8;
    const { col, row } = this.squareFR(square);
    let left = col * s + s / 2 - 28;
    left = Math.max(4, Math.min(left, size - 60));
    this.promoEl.style.left = `${left}px`;
    this.promoEl.style.top = '';
    this.promoEl.style.bottom = '';
    if (row >= 4) this.promoEl.style.bottom = `${(8 - row) * s + 4}px`;
    else this.promoEl.style.top = `${(row + 1) * s + 4}px`;

    this.promoEl.innerHTML = '';
    for (const t of ['q', 'n', 'r', 'b']) {
      const b = document.createElement('button');
      b.type = 'button';
      b.title = { q: 'Dama', n: 'Caballo', r: 'Torre', b: 'Alfil' }[t];
      const img = document.createElement('img');
      img.src = pieceSrc(color, t);
      img.alt = b.title;
      b.append(img);
      b.addEventListener('pointerdown', (ev) => ev.stopPropagation());
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this._hidePromo();
        cb(t);
      });
      this.promoEl.append(b);
    }
    this.promoEl.hidden = false;
    setTimeout(() => {
      const close = (ev) => {
        if (!this.promoEl.contains(ev.target)) {
          this._hidePromo();
          document.removeEventListener('pointerdown', close, true);
        }
      };
      document.addEventListener('pointerdown', close, true);
    }, 10);
  }

  _hidePromo() {
    this.promoEl.hidden = true;
    this.promoEl.innerHTML = '';
    this._promo = null;
  }
}

function parsePlacement(placement) {
  const map = new Map();
  const rows = placement.split('/');
  for (let r = 0; r < 8; r++) {
    let file = 0;
    for (const ch of rows[r]) {
      if (ch >= '1' && ch <= '8') {
        file += Number(ch);
        continue;
      }
      const lower = ch.toLowerCase();
      map.set(FILES[file] + (8 - r), { type: lower, color: ch === lower ? 'b' : 'w' });
      file++;
    }
  }
  return map;
}
