{
const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };

/* ---- hero: trails gather into a road (an illustration, drawn from a fixed seed) ---- */
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const N = 72, REST = .74;             // where the opening drive stops
const trails = Array.from({length: N}, (_, i) => ({
  w: [1, 2, 3, 5].map(k => [k, (rnd() * 2 - 1) / Math.pow(k, .75), rnd() * 6.28]),
  end: .24 + rnd() * .64,              // where it gives up, if it fails
  luck: i / N,                         // small numbers fail longest
}));
const stops = [['Settle', .2], ['Explore', .43], ['Review', .66], ['Submit', .89]];
const signs = [.315, .545, .775];
const map = $('map'), slider = $('train');
const road = (u, H) => H * (.53 + .17 * Math.sin(u * 5.6 + .5) - .05 * u);

function drawMap(t) {
  const W = map.clientWidth, H = map.clientHeight;
  if (!W || !H) return;
  map.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const x = u => W * (.035 + .93 * u), spread = H * .5 * (1 - .93 * ease(t));
  let lines = '', dots = '';
  for (const r of trails) {
    const saved = ease((t - r.luck * .92) / .16), fails = r.luck > .1;
    const end = fails ? r.end + (1 - r.end) * saved : 1;
    let d = '';
    for (let k = 0; k <= 56; k++) {
      const u = end * k / 56;
      let off = 0;
      for (const [f, a, p] of r.w) off += a * (Math.sin(f * 3.1 * u + p) - Math.sin(p));
      const mid = road(u, H), v = off * spread * Math.min(1, u * 2.4) * (1 - .55 * u * saved);
      const room = (v < 0 ? mid : H - mid) - 10, y = mid + room * Math.tanh(v / room);   // bends before the edge
      d += (k ? 'L' : 'M') + x(u).toFixed(1) + ' ' + y.toFixed(1);
      if (k === 56 && end < .985) dots += `<circle cx="${x(u).toFixed(1)}" cy="${y.toFixed(1)}" r="5"/>`;
    }
    lines += `<path d="${d}"/>`;
  }
  let d = '';
  for (let k = 0; k <= 90; k++) d += (k ? 'L' : 'M') + x(k / 90).toFixed(1) + ' ' + road(k / 90, H).toFixed(1);
  const r = ease((t - .08) / .66), small = W < 700, wide = (small ? 16 : 26) * r;
  let marks = '';
  signs.forEach((u, i) => {
    const s = ease((t - .28 - i * .13) / .14) * (small ? 9 : 15), X = x(u), Y = road(u, H) - (small ? 32 : 52);
    if (s > .3) marks += `<path d="M${X} ${Y}V${road(u, H) - wide / 2}" stroke="#fff" stroke-width="3"/>` +
      `<rect x="${X - s}" y="${Y - s}" width="${2 * s}" height="${2 * s}" rx="3" transform="rotate(45 ${X} ${Y})" fill="#ffcb05" stroke="#17191d" stroke-width="2.5"/>`;
  });
  for (const [name, u] of stops) {
    const X = x(u), Y = road(u, H), R = (small ? 11 : 18) * (.45 + .55 * r);
    marks += `<circle cx="${X}" cy="${Y}" r="${R}" fill="#0552c4" stroke="#fff" stroke-width="${small ? 5 : 8}"/>` +
      `<text x="${X}" y="${Y + (small ? 38 : 56)}" text-anchor="middle" paint-order="stroke" stroke="#0552c4" stroke-width="7" stroke-linejoin="round">${name}</text>`;
  }
  map.innerHTML = `<g fill="none" stroke="#8cc6ff" stroke-width="1.7" stroke-opacity=".72" stroke-linejoin="round">${lines}</g>` +
    `<path d="${d}" fill="none" stroke="#fff" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<g fill="#ff5b1f">${dots}</g>${marks}`;
}
let playing = 0;
slider.addEventListener('input', () => { cancelAnimationFrame(playing); drawMap(slider.value / 100); });
const sizeMap = new ResizeObserver(() => drawMap(slider.value / 100));
sizeMap.observe(map);
if (!still) {
  const t0 = performance.now() + 500;
  slider.value = 0;
  const tick = now => {
    const k = clamp((now - t0) / 3400), t = REST * ease(k);
    slider.value = Math.round(t * 100);
    drawMap(t);
    if (k < 1) playing = requestAnimationFrame(tick);
  };
  playing = requestAnimationFrame(tick);
}

/* ---- a recorded BIRD-Interact run, first question ---- */
const lanes = ['Settle', 'Explore', 'Review', 'Submit'];
const run = [
  [0, 'step 3, rules 2, 5 and 6', 'Identify bot ranking criteria', 'It lists the names in the knowledge base, keeping coins back for two submissions.', 13.5],
  [0, 'step 3, rules 2 and 6', 'Distinguish bot measures', 'Multiple definitions match, and reading them in bulk costs 1.', 12.5],
  [0, 'step 4, rules 1, 4, 6 and 10', 'Set the result fields', 'The request does not identify a score or row unit, so it asks the user what each row should show.', 10.5],
  [0, 'step 4, rules 6, 7 and 8', 'Resolve input selection', 'Scores may vary by observation and scale, so it asks the user how to derive them.', 8.5],
  [1, 'step 1, rule 6', 'Locate account and score fields', 'Only now does it look at the database schema.', 7.5],
  [1, 'step 3, rules 2, 3 and 6', 'Verify coverage and highest scores', 'One joined check tests JSON casts, missing inputs and ties.', 6.5],
  [2, 'reading the stage', 'Check for unresolved gaps', 'All accounts match and the leader is unique. Nothing is missing, so it moves on.', 6.5],
  [3, 'step 3, rules 4, 6 and 8', 'Submit the top account', 'One row, ranked by the unrounded score. Accepted at the first try.', 3.5],
];
let at = 0;
const box = $('stops'), svg = $('lanes');
box.innerHTML = run.map((_, i) => `<button type="button" aria-label="Action ${i + 1}, ${lanes[run[i][0]]}">${i + 1}</button>`).join('');
const buttons = [...box.children];
function drawRun() {
  const W = box.parentElement.clientWidth, H = box.parentElement.clientHeight;
  const narrow = W < 700, left = narrow ? 32 : 150, right = narrow ? 32 : 60;
  // Keep actions on the same lane a full tap target apart on narrow screens.
  const span = W - left - right, gap = Math.max(50, span / (run.length - 1));
  const laneGap = (span - gap * (run.length - lanes.length)) / (lanes.length - 1);
  const X = i => left + (i - run[i][0]) * gap + run[i][0] * laneGap;
  const Y = s => H * (.19 + .23 * s);
  let out = lanes.map((n, s) => `<path d="M0 ${Y(s)}H${W}" stroke="#bcd8f3" stroke-width="2" stroke-dasharray="14 12"/>` +
    `<text x="${narrow ? 12 : 30}" y="${Y(s) - (narrow ? (s ? 18 : 34) : 9)}">${n}</text>`).join('');
  const line = n => run.slice(0, n).map((r, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(r[0])).join('');
  out += `<path d="${line(run.length)}" fill="none" stroke="#fff" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="${line(at + 1)}" fill="none" stroke="#0552c4" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>`;
  svg.innerHTML = out;
  buttons.forEach((b, i) => { b.style.left = X(i) + 'px'; b.style.top = Y(run[i][0]) + 'px'; b.setAttribute('aria-pressed', i === at); });
}
function show(i) {
  at = (i + run.length) % run.length;
  const [s, pos, purpose, reason, coins] = run[at];
  $('p-stage').textContent = lanes[s];
  $('p-pos').textContent = pos;
  $('p-purpose').textContent = purpose;
  $('p-reason').textContent = reason;
  $('p-coins').textContent = coins;
  $('prev').disabled = !at;
  $('next').textContent = at === run.length - 1 ? 'Start again' : 'Next action';
  drawRun();
}
buttons.forEach((b, i) => b.addEventListener('click', () => show(i)));
$('prev').addEventListener('click', () => show(at - 1));
$('next').addEventListener('click', () => show(at + 1));
const sizeRun = new ResizeObserver(drawRun);
sizeRun.observe(box.parentElement);
show(at);

/* ---- example of version selection during training ---- */
const gates = [
  ['v0', .193, 'Start', 'the first draft of the skill', 1, 0],
  ['v1', .300, 'Kept', '9 tasks better, 0 worse', 1, 1],
  ['v2', .288, 'Turned away', '5 tasks better, 7 worse', 0, 0],
  ['v3', .257, 'Turned away', '3 tasks better, 7 worse', 0, 0],
];
const barrier = up => `<svg viewBox="0 0 92 64" aria-hidden="true"><g transform="rotate(${up ? -48 : 0} 14 34)">` +
  `<rect x="6" y="29" width="86" height="10" rx="2" fill="#fff"/>` +
  [18, 42, 66].map(x => `<path d="M${x} 39l6-10h12l-6 10z" fill="#ff5b1f"/>`).join('') +
  `</g><rect x="5" y="24" width="18" height="40" rx="3" fill="#c9ced6"/><circle cx="14" cy="34" r="4.5" fill="#23262b"/></svg>`;
$('gates').innerHTML = gates.map(([v, s, word, why, up, kept]) =>
  `<div class="gate${kept ? ' kept' : ''}"><b>${v}</b><div class="bar"><i style="--w:${(s / .35 * 100).toFixed(1)}%"></i><span>${s.toFixed(3)}</span></div>` +
  `<div class="verdict">${barrier(up)}<div><b>${word}</b><span>${why}</span></div></div></div>`).join('');

/* ---- the roundabout ---- */
const car = $('car');
if (!still) {
  let seen = false;
  const watch = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) requestAnimationFrame(turn); });
  const turn = now => {
    const a = now / 1900;
    car.setAttribute('cx', 280 + 120 * Math.cos(a));
    car.setAttribute('cy', 280 + 120 * Math.sin(a));
    if (seen) requestAnimationFrame(turn);
  };
  watch.observe(car.ownerSVGElement);
}
}
