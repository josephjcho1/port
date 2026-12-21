// Your links. Fill these in and every button on the site updates.
const LINKS = {
  email: "",      // you@example.com
  linkedin: "",   // https://www.linkedin.com/in/...
  github: "",     // https://github.com/...
  resume: ""      // assets/resume.pdf  (put the PDF in the assets folder)
};

const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const root = document.body.dataset.root || "";
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

for (const a of $$("[data-link]")) {
  const kind = a.dataset.link, v = LINKS[kind];
  if (!v) { a.classList.add("missing"); a.title = `Add your ${kind} in assets/js/site.js`; a.addEventListener("click", e => e.preventDefault()); continue; }
  a.href = kind === "email" ? `mailto:${v}` : /^https?:/.test(v) ? v : root + v;
  if (kind === "resume") a.setAttribute("download", "");
}

// Filters: the buttons above the grid and the three gears do the same thing
const items = $$("[data-kind]"), controls = $$("[data-filter]");
function show(kind) {
  const apply = () => {
    for (const i of items) i.hidden = kind !== "all" && i.dataset.kind !== kind;
    for (const c of controls) c.setAttribute("aria-pressed", c.dataset.filter === kind);
  };
  if (document.startViewTransition && !still) document.startViewTransition(apply).finished.then(drawBelt, drawBelt);
  else { apply(); drawBelt(); }
}
for (const c of controls) c.addEventListener("click", () => {
  show(c.dataset.filter);
  if (c.classList.contains("gear")) document.getElementById("projects").scrollIntoView();
});

// The belt runs from the software gear down the page, turning between sections
const belt = document.querySelector(".belt");
let ticks, wheels = [];
function drawBelt() {
  if (!belt) return;
  const y = el => el.getBoundingClientRect().top + scrollY, W = document.documentElement.clientWidth;
  const wrap = document.querySelector("#projects .wrap").getBoundingClientRect(), small = W < 1000;
  const r = small ? 8 : 25, w = small ? 3 : 5;
  const right = small ? W - 9 : Math.min(W - 16, wrap.right + 54), left = small ? 9 : Math.max(16, wrap.left - 54);
  const g = document.querySelector(".gear.ink").getBoundingClientRect(), gx = g.left + g.width / 2, gy = g.top + scrollY + g.height / 2;
  const a = y(document.getElementById("about")), b = y(document.getElementById("resume")), end = y(document.querySelector("footer"));
  const out = gy + g.height * .62;
  const d = `M${gx} ${gy + g.height * .2}C${right} ${gy + g.height * .27} ${right} ${out - 20} ${right} ${out + 60}V${a - r}Q${right} ${a} ${right - r} ${a}H${left + r}Q${left} ${a} ${left} ${a + r}V${b - r}Q${left} ${b} ${left + r} ${b}H${right - r}Q${right} ${b} ${right} ${b + r}V${end + 10}`;
  const wheel = (x, y, c) => `<g class="wheel" data-c="${x} ${y}"><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>` +
    [0, 1, 2].map(i => `<circle cx="${x + Math.cos(i * 2.094) * r * .6}" cy="${y + Math.sin(i * 2.094) * r * .6}" r="${r * .13}" fill="#24232B"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r * .22}" fill="#24232B"/></g>`;
  belt.setAttribute("height", end); belt.style.height = end + "px";
  belt.innerHTML = `<path d="${d}" fill="none" stroke="#24232B" stroke-width="${w}"/><path class="ticks" d="${d}" fill="none" stroke="#E8EAEB" stroke-width="${w * .36}" stroke-dasharray="6 30"/>` +
    wheel(right - r, a - r, "#F2BE4B") + wheel(left + r, a + r, "#2A64B3") + wheel(left + r, b - r, "#F2BE4B") + wheel(right - r, b + r, "#2A64B3");
  ticks = belt.querySelector(".ticks"); wheels = $$(".wheel", belt); turn();
}

// Scrolling turns everything. Clicking the gear gives it a spin.
let spin = 0, queued = false;
function turn() {
  queued = false;
  if (still) return;
  const t = scrollY + spin;
  document.documentElement.style.setProperty("--turn", (t * .12).toFixed(2) + "deg");
  ticks?.setAttribute("stroke-dashoffset", (-t * .4).toFixed(1));
  wheels.forEach((w, i) => w.setAttribute("transform", `rotate(${(t * .9 * (i % 3 ? -1 : 1)).toFixed(1)} ${w.dataset.c})`));
}
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(turn); } }, { passive: true });
let spinning = false;
for (const b of $$("[data-spin]")) b.addEventListener("click", () => {
  if (still || spinning) return;
  spinning = true;
  const from = spin, start = performance.now();
  requestAnimationFrame(function step(now) {
    const p = Math.min(1, Math.max(0, now - start) / 1400);
    spin = from + 1500 * (1 - (1 - p) ** 3); turn();
    if (p < 1) requestAnimationFrame(step); else spinning = false;
  });
});

// Eyes follow the pointer
const faces = $$(".face");
if (!still) addEventListener("pointermove", e => {
  for (const f of faces) {
    const b = f.getBoundingClientRect();
    if (b.bottom < 0 || b.top > innerHeight) continue;
    const x = e.clientX - (b.left + b.width / 2), y = e.clientY - (b.top + b.height / 2), d = Math.hypot(x, y) || 1, m = Math.min(1, d / (b.width * .5));
    f.querySelector(".pupils").setAttribute("transform", `translate(${(x / d * 17 * m).toFixed(1)} ${(y / d * 26 * m).toFixed(1)})`);
  }
}, { passive: true });

// Drawings with numbered parts
const parts = $$("[data-part]");
for (const p of parts) p.addEventListener("click", () => {
  const n = p.dataset.part, off = p.classList.contains("on") || p.getAttribute("aria-pressed") === "true";
  for (const q of parts) {
    const on = !off && q.dataset.part === n;
    if (q.matches("button")) q.setAttribute("aria-pressed", on); else q.classList.toggle("on", on);
  }
});

if (belt) { new ResizeObserver(drawBelt).observe(document.querySelector("main")); document.fonts?.ready.then(drawBelt); }
turn();
