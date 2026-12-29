// The playable jump over the homepage photo. The generator imports the same functions,
// so the curve in the HTML and the one in the browser always agree.
// Units are feet and seconds. No air drag. The lip and the top of the landing are level, and the
// landing slopes down from there.
const G = 32.174;
const rad = (deg) => (deg * Math.PI) / 180;

export function flight({ gap, lip, zone, landingSlope = 0 }, mph) {
  const v = (mph * 5280) / 3600;
  const vy = v * Math.sin(rad(lip));
  const distance = (v * v * Math.sin(2 * rad(lip))) / G;
  // Where the flight path meets the landing: x tan(lip) (1 - x / distance) = -(x - gap) tan(slope).
  let touchdown = distance;
  if (distance > gap) {
    const down = Math.tan(rad(landingSlope));
    const b = Math.tan(rad(lip)) + down;
    const a = Math.tan(rad(lip)) / distance;
    touchdown = (b + Math.sqrt(b * b - 4 * a * gap * down)) / (2 * a);
  }
  const outcome = touchdown < gap ? 'short' : touchdown > gap + zone ? 'long' : 'clean';
  return { mph, v, distance, touchdown, airtime: touchdown / (v * Math.cos(rad(lip))), height: (vy * vy) / (2 * G), outcome };
}

const heightAt = (jump, f, x) => x * Math.tan(rad(jump.lip)) * (1 - x / f.distance);

// Side view (feet) to photo pixels. The line from takeoff to landing sets the direction, and the
// vertical scale is whatever puts the rider on the curve at the starting speed.
export function project(jump, x, y) {
  const { takeoff: [tx, ty], landing: [lx, ly], rider: [rx, ry] } = jump.photo;
  const at = (rx - tx) / (lx - tx);
  const start = flight(jump, jump.mph);
  const scale = (ty + at * (ly - ty) - ry) / heightAt(jump, start, at * jump.gap);
  const u = x / jump.gap;
  return [tx + u * (lx - tx), ty + u * (ly - ty) - scale * y];
}

const pt = (p) => p.map((n) => Math.round(n * 10) / 10).join(' ');

// A quadratic Bézier is exactly a parabola when its middle point is where the two end tangents meet.
export function curve(jump, f) {
  const mid = f.touchdown / 2;
  return `M${pt(project(jump, 0, 0))}Q${pt(project(jump, mid, mid * Math.tan(rad(jump.lip))))} ${pt(project(jump, f.touchdown, heightAt(jump, f, f.touchdown)))}`;
}

export const landingZone = (jump) => `M${pt(project(jump, jump.gap, 0))}L${pt(project(jump, jump.gap + jump.zone, -jump.zone * Math.tan(rad(jump.landingSlope || 0))))}`;

const feet = (n) => (Math.round(n) < 1 ? 'less than a foot' : Math.round(n) === 1 ? '1 foot' : `${Math.round(n)} feet`);

export function verdict(jump, f) {
  if (f.outcome === 'short') return `Short by ${feet(jump.gap - f.touchdown)}.`;
  if (f.outcome === 'long') return `Too long by ${feet(f.touchdown - jump.gap - jump.zone)}.`;
  return 'Clean.';
}
export const stats = (f) => `${f.airtime.toFixed(1)} s in the air, ${Math.round(f.height)} ft up.`;

export function working(jump, f) {
  const v = f.v.toFixed(1);
  return {
    speed: `v = ${f.mph} mph = ${v} ft/s`,
    distance: `v² × sin(2 × ${jump.lip}°) ÷ g = ${f.distance.toFixed(1)} ft`,
    airtime: `${f.touchdown.toFixed(1)} ft ÷ (v × cos(${jump.lip}°)) = ${f.airtime.toFixed(2)} s`,
    height: `(v × sin(${jump.lip}°))² ÷ 2g = ${f.height.toFixed(1)} ft`,
  };
}

function start(root) {
  const jump = JSON.parse(root.dataset.jump);
  const arc = document.querySelector('.arc');
  const path = arc.querySelector('.arc-path');
  const dot = arc.querySelector('.arc-dot');
  const slider = root.querySelector('input');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  const place = (f, t) => {
    const x = (t / f.airtime) * f.touchdown;
    const [cx, cy] = project(jump, x, heightAt(jump, f, x));
    dot.setAttribute('cx', cx);
    dot.setAttribute('cy', cy);
  };

  const update = () => {
    const f = flight(jump, Number(slider.value));
    cancelAnimationFrame(frame);
    dot.removeAttribute('data-on');
    path.setAttribute('d', curve(jump, f));
    arc.dataset.outcome = f.outcome;
    root.querySelector('[data-mph]').textContent = `${f.mph} mph`;
    root.querySelector('[data-verdict]').textContent = verdict(jump, f);
    root.querySelector('[data-stats]').textContent = stats(f);
    slider.setAttribute('aria-valuetext', `${f.mph} miles per hour. ${verdict(jump, f)}`);
    for (const [key, text] of Object.entries(working(jump, f))) root.querySelector(`[data-work="${key}"]`).textContent = text;
    return f;
  };

  // Letting go of the slider flies the jump, in real time.
  const fly = () => {
    const f = update();
    dot.setAttribute('data-on', '');
    if (still.matches) return place(f, f.airtime);
    let t0;
    const step = (now) => {
      t0 ??= now;
      const t = Math.min((now - t0) / 1000, f.airtime);
      place(f, t);
      if (t < f.airtime) frame = requestAnimationFrame(step);
    };
    place(f, 0);
    frame = requestAnimationFrame(step);
  };

  slider.addEventListener('input', update);
  slider.addEventListener('change', fly);
  update();
  root.hidden = false;
}

if (typeof document !== 'undefined') document.querySelectorAll('[data-jump]').forEach(start);
