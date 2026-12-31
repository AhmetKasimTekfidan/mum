// Klavye, fare ve dokunmatik tek bir arayüzde toplanır.
const TUS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  Space: 'a', ShiftLeft: 'c', ShiftRight: 'c',
  KeyE: 'ok', Enter: 'ok', Escape: 'esc',
};

const held = new Set();
const hit = new Set();
const stick = { x: 0, y: 0 };

export const input = {
  touch: matchMedia('(pointer: coarse)').matches,
  ptr: { x: 0, y: 0, down: false, hit: false, up: false, dx: 0, dy: 0, sx: 0, sy: 0 },
  get x() { return clamp1(stick.x + (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0)); },
  get y() { return clamp1(stick.y + (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0)); },
  held: (n) => held.has(n),
  hit: (n) => hit.has(n),
  press(n) { if (!held.has(n)) hit.add(n); held.add(n); },
  release(n) { held.delete(n); },
  setStick(x, y) { stick.x = x; stick.y = y; },
  endFrame() {
    hit.clear();
    const p = input.ptr; p.hit = p.up = false; p.dx = p.dy = 0;
  },
  reset() { held.clear(); hit.clear(); stick.x = stick.y = 0; input.ptr.down = false; },
};
const clamp1 = (v) => Math.max(-1, Math.min(1, v));

addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLButtonElement && (e.code === 'Enter' || e.code === 'Space')) return;
  const n = TUS[e.code];
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (n) input.press(n);
});
addEventListener('keyup', (e) => { const n = TUS[e.code]; if (n) input.release(n); });
addEventListener('blur', () => input.reset());

export function bindPointer(el) {
  const at = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  let main = null;
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') input.touch = true;
    const [x, y] = at(e);
    if (main !== null) return;
    main = e.pointerId;
    try { el.setPointerCapture(e.pointerId); } catch { /* sentetik olay */ }
    const p = input.ptr; p.x = p.sx = x; p.y = p.sy = y; p.down = p.hit = true;
  });
  el.addEventListener('pointermove', (e) => {
    if (main !== null && e.pointerId !== main) return;
    const [x, y] = at(e); const p = input.ptr;
    p.dx += x - p.x; p.dy += y - p.y; p.x = x; p.y = y;
  });
  const end = (e) => { if (e.pointerId !== main) return; main = null; input.ptr.down = false; input.ptr.up = true; };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}

// Dokunmatik yürüme çubuğu: { stick: true }
const layer = document.getElementById('dokun');
export function setPad(cfg) {
  layer.innerHTML = ''; stick.x = stick.y = 0;
  const on = !!(cfg && input.touch && (cfg.stick));
  layer.classList.toggle('acik', on);
  if (!on) return false;
  if (cfg.stick) {
    const zone = document.createElement('div'); zone.className = 'cubuk-alan';
    const base = document.createElement('div'); base.className = 'cubuk';
    const nub = document.createElement('i'); base.append(nub); zone.append(base); layer.append(zone);
    let id = null, cx = 0, cy = 0;
    const move = (e) => {
      const R = 46; let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / R); dx = dx / d * k; dy = dy / d * k;
      nub.style.transform = `translate(${dx * R}px,${dy * R}px)`;
      stick.x = Math.abs(dx) < 0.22 ? 0 : dx; stick.y = Math.abs(dy) < 0.22 ? 0 : dy;
    };
    zone.addEventListener('pointerdown', (e) => {
      if (id !== null) return; id = e.pointerId; zone.setPointerCapture(id);
      const r = zone.getBoundingClientRect();
      cx = Math.max(r.left + 62, Math.min(r.right - 62, e.clientX)); cy = Math.max(r.top + 62, Math.min(r.bottom - 62, e.clientY));
      base.style.left = `${cx - r.left}px`; base.style.top = `${cy - r.top}px`; base.classList.add('aktif'); move(e);
    });
    zone.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
    const off = (e) => { if (e.pointerId !== id) return; id = null; stick.x = stick.y = 0; nub.style.transform = ''; base.classList.remove('aktif'); base.style.left = base.style.top = ''; };
    zone.addEventListener('pointerup', off); zone.addEventListener('pointercancel', off);
  }
  return true;
}
