/* ============================================================
   Stockfish 10 (WASM) en un Web Worker — js/engine/stockfish.js
   ------------------------------------------------------------
   Se usa para "Jugar la posición": partidas desde cualquier FEN
   contra el motor, sin salir de la página y sin servidor.
   ============================================================ */

function parseInfo(line) {
  if (!line.includes(' score ')) return null;
  const depthM = line.match(/ depth (\d+)/);
  const scoreM = line.match(/ score (cp|mate) (-?\d+)/);
  if (!scoreM) return null;
  const pvM = line.match(/ pv (.+?)(?: bmc |$)/);
  const info = {
    depth: depthM ? Number(depthM[1]) : 0,
    pv: pvM ? pvM[1].trim().split(/\s+/).slice(0, 8) : [],
  };
  if (scoreM[1] === 'mate') info.mate = Number(scoreM[2]);
  else info.cp = Number(scoreM[2]);
  return info;
}

export class Stockfish {
  constructor(url = 'js/engine/stockfish.js') {
    this.url = url;
    this.worker = null;
    this.readyPromise = null;
    this._readyResolve = null;
    this._ready = false;
    this._readyReject = null;
    this.onInfo = null;
    this.bestResolve = null;
    this._pendingPromise = null;
  }

  get available() {
    return typeof Worker !== 'undefined';
  }

  init() {
    if (this.readyPromise) return this.readyPromise;
    this.readyPromise = new Promise((resolve, reject) => {
      let settled = false;
      this._readyResolve = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve();
      };
      this._readyReject = (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(err);
      };
      const timer = setTimeout(() => this._readyReject(new Error('Stockfish tardó demasiado en cargar.')), 20000);
      try {
        if (typeof Worker === 'undefined') throw new Error('sin Web Worker');
        this.worker = new Worker(this.url);
      } catch {
        this._readyReject(new Error('No se pudo iniciar el motor. Abre la web por HTTP/HTTPS.'));
        return;
      }
      this.worker.onerror = () => {
        this._readyReject(new Error('No se pudo cargar Stockfish. Abre la web por HTTP/HTTPS.'));
      };
      this.worker.onmessage = (e) => {
        const text = typeof e.data === 'string' ? e.data : String(e.data ?? '');
        for (const raw of text.split('\n')) this._line(raw.trim());
      };
      this.post('uci');
    });
    return this.readyPromise;
  }

  post(cmd) {
    try {
      this.worker?.postMessage(cmd);
    } catch {
      /* worker cerrado */
    }
  }

  _line(line) {
    if (!line) return;
    if (line === 'uciok') {
      this.post('setoption name Move Overhead value 30');
      this.post('isready');
      return;
    }
    if (line === 'readyok') {
      if (!this._ready) {
        this._ready = true;
        this._readyResolve?.();
      }
      return;
    }
    if (line.startsWith('info ') && line.includes(' score ')) {
      const info = parseInfo(line);
      if (info && this.onInfo) this.onInfo(info);
      return;
    }
    if (line.startsWith('bestmove')) {
      const token = line.split(/\s+/)[1];
      const resolve = this.bestResolve;
      this.bestResolve = null;
      if (!resolve) return;
      if (!token || token === '(none)' || token.length < 4) resolve(null);
      else resolve({ from: token.slice(0, 2), to: token.slice(2, 4), promotion: token[4] || undefined });
    }
  }

  /** Pide la mejor jugada para un FEN. Devuelve {from,to,promotion} o null. */
  async go({ fen, skill = 20, depth = 10, onInfo = null }) {
    await this.init();
    if (this._pendingPromise) {
      this.stop();
      await this._pendingPromise;
    }
    this.onInfo = onInfo;
    this.post('setoption name Skill Level value ' + Math.max(0, Math.min(20, Math.round(skill))));
    this.post('ucinewgame');
    this.post('isready');
    this.post(`position fen ${fen}`);
    this.post(`go depth ${Math.max(1, Math.round(depth))}`);
    let resolveOuter;
    let resolvePending;
    const result = new Promise((resolve) => {
      resolveOuter = resolve;
    });
    this._pendingPromise = new Promise((resolve) => {
      resolvePending = resolve;
    });
    this.bestResolve = (mv) => {
      this.bestResolve = null;
      this._pendingPromise = null;
      resolvePending(mv);
      resolveOuter(mv);
    };
    return result;
  }

  stop() {
    this.post('stop');
  }

  quit() {
    this.bestResolve = null;
    this._pendingPromise = null;
    this.onInfo = null;
    try {
      this.post('quit');
      this.worker?.terminate();
    } catch {
      /* nada */
    }
    this.worker = null;
    this.readyPromise = null;
    this._ready = false;
    this._readyResolve = null;
    this._readyReject = null;
  }
}
