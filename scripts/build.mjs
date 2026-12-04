// Generates the profile SVGs in ../assets (light + dark variants).
// Edit the CONTENT section below, then run:  node scripts/build.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets");

/* ───────────────────────────── CONTENT ───────────────────────────── */

const HANDLE = "bhax1";
const ROLE = "Web, mobile & game developer.";
const BIO = "I like creating whatever I want — web, mobile, games, and more.";
const STATUS = "OPEN TO COLLABS";

const STACK = [
  ["Web & Full-Stack", ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Tailwind", "Bootstrap", "Node.js", "PHP"]],
  ["Mobile", ["React Native", "Expo", "Flutter", "Dart"]],
  ["Data & Cloud", ["Supabase", "Firebase", "Cloudflare Workers", "MySQL", "MariaDB", "MongoDB", "SQLite"]],
  ["Core & Game Dev", ["C", "C++", "Java", "Python", "Unity", "Godot", "Figma"]],
];

// [icon id, label, small text under it] — the URLs live in README.md
const LINKS = [
  ["linkedin", "LinkedIn", "/in/bobandreongoy"],
  ["repos", "Repositories", "browse my work"],
];

const NOW = {
  status: "IN DEVELOPMENT",
  name: "Tetromino Stack",
  tagline: "Falling blocks on graph paper — with cards to sabotage your rival.",
  desc: "Real-time 1v1, 2v2 & free-for-all in the browser. A Worker checks every move.",
  stack: ["Svelte", "Three.js", "TypeScript", "Cloudflare Workers"],
};

// Dot colors on the stack pills (GitHub language colors where they exist). "fg" = theme text color.
const TOOL_COLORS = {
  HTML: "#e34c26", CSS: "#663399", JavaScript: "#f1e05a", TypeScript: "#3178c6", React: "#61dafb",
  Tailwind: "#38bdf8", Bootstrap: "#7952b3", "Node.js": "#5fa04e", PHP: "#4f5d95",
  "React Native": "#61dafb", Expo: "fg", Flutter: "#42a5f5", Dart: "#00b4ab",
  Supabase: "#3ecf8e", Firebase: "#ffca28", "Cloudflare Workers": "#f38020", MySQL: "#4479a1",
  MariaDB: "#c0765a", MongoDB: "#47a248", SQLite: "#44a8e0",
  C: "#8a8a8a", "C++": "#f34b7d", Java: "#b07219", Python: "#3572a5", Unity: "fg", Godot: "#478cbf", Figma: "#f24e1e",
  Svelte: "#ff3e00", "Three.js": "fg",
};

/* ───────────────────────────── THEMES ────────────────────────────── */
// Flat colors only. Greens are GitHub's own contribution-graph scale.

const THEMES = {
  dark: {
    bg: "#0d1117", panel: "#161b22", border: "#30363d",
    fg: "#e6edf3", muted: "#7d8590", accent: "#39d353",
    levels: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
    groups: ["#ffa657", "#79c0ff", "#d2a8ff", "#39d353"], pink: "#f778ba",
  },
  light: {
    bg: "#ffffff", panel: "#f6f8fa", border: "#d0d7de",
    fg: "#1f2328", muted: "#656d76", accent: "#1a7f37",
    levels: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
    groups: ["#bc4c00", "#0969da", "#8250df", "#1a7f37"], pink: "#bf3989",
  },
};

/* ───────────────────────────── HELPERS ───────────────────────────── */

const W = 900;
const PAD = 32;
const MONO = `ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace`;
const SANS = `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif`;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const monoWidth = (text, size, spacing = 0) => text.length * (size * 0.6 + spacing);

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const svg = (h, label, style, body, w = W) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>
  .m { font-family: ${MONO}; }
  .s { font-family: ${SANS}; }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
${style}
</style>
${body}
</svg>
`;

const frame = (t, h) =>
  `<rect x="0.5" y="0.5" width="${W - 1}" height="${h - 1}" rx="12" fill="${t.bg}" stroke="${t.border}"/>`;

// Top bar shared by every card: prompt on the left, label on the right, rule below.
function topBar(t, left, right, { dot = false } = {}) {
  const rw = monoWidth(right, 11, 1.2);
  const dotX = W - PAD - rw - 14;
  return `
  <text x="${PAD}" y="36" class="m" font-size="13" fill="${t.muted}"><tspan fill="${t.accent}">$</tspan> ${esc(left)}</text>
  ${dot ? `<circle class="pulse" cx="${dotX}" cy="32" r="4" fill="${t.accent}"/>` : ""}
  <text x="${W - PAD}" y="36" text-anchor="end" class="m" font-size="11" letter-spacing="1.2" fill="${t.muted}">${esc(right)}</text>
  <line x1="0" y1="60.5" x2="${W}" y2="60.5" stroke="${t.border}"/>`;
}

/* ─────────────────────────── PIXEL FONT ──────────────────────────── */
// 5×7 glyphs for the wordmark. Add more if you change HANDLE.

const GLYPHS = {
  b: ["1....", "1....", "1111.", "1...1", "1...1", "1...1", "1111."],
  h: ["1....", "1....", "1111.", "1...1", "1...1", "1...1", "1...1"],
  a: [".....", ".....", ".111.", "....1", ".1111", "1...1", ".1111"],
  x: [".....", ".....", "1...1", ".1.1.", "..1..", ".1.1.", "1...1"],
  1: ["..1..", ".11..", "..1..", "..1..", "..1..", "..1..", ".111."],
};

/* ────────────────────────────── HERO ─────────────────────────────── */

function hero(t) {
  const H = 312;
  const CELL = 14, STEP = 16, TOP = 92;

  // Wordmark
  let pixels = "";
  let col = 0;
  for (const ch of HANDLE) {
    const g = GLYPHS[ch];
    if (!g) throw new Error(`No pixel glyph for "${ch}"`);
    g.forEach((row, r) =>
      [...row].forEach((on, c) => {
        if (on !== "1") return;
        const x = PAD + (col + c) * STEP, y = TOP + r * STEP;
        const d = (col + c) * 28 + r * 10;
        pixels += `<rect class="px" style="animation-delay:${d}ms" x="${x}" y="${y}" width="${CELL}" height="${CELL}" fill="${t.fg}"/>`;
      })
    );
    col += 6;
  }
  const cursorX = PAD + col * STEP;
  const cursor = `<rect class="blink" x="${cursorX}" y="${TOP + 6 * STEP}" width="${STEP * 3 - 2}" height="${CELL}" fill="${t.accent}"/>`;

  // Contribution-style grid
  const COLS = 13, ROWS = 7, G = 12;
  const gx = W - PAD - (COLS * STEP - (STEP - G));
  const rand = rng(1337);
  let grid = "";
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) {
      const v = rand();
      const lvl = v < 0.42 ? 0 : v < 0.66 ? 1 : v < 0.82 ? 2 : v < 0.93 ? 3 : 4;
      const live = rand() < 0.16;
      const x = gx + c * STEP, y = TOP + 1 + r * STEP;
      grid += live
        ? `<rect class="live" style="animation-delay:${Math.round(rand() * 4000)}ms" x="${x}" y="${y}" width="${G}" height="${G}" rx="2" fill="${t.levels[lvl]}"/>`
        : `<rect x="${x}" y="${y}" width="${G}" height="${G}" rx="2" fill="${t.levels[lvl]}"/>`;
    }
  }

  // "Less ▢▢▢▢▢ More" legend
  const ly = TOP + ROWS * STEP + 16;
  const moreW = monoWidth("More", 11);
  const cellsEnd = W - PAD - moreW - 6;
  const cellsStart = cellsEnd - (5 * 13 - 3);
  let legend = `<text x="${cellsStart - 6}" y="${ly + 9}" text-anchor="end" class="m" font-size="11" fill="${t.muted}">Less</text>`;
  t.levels.forEach((c, i) => (legend += `<rect x="${cellsStart + i * 13}" y="${ly}" width="10" height="10" rx="2" fill="${c}"/>`));
  legend += `<text x="${W - PAD}" y="${ly + 9}" text-anchor="end" class="m" font-size="11" fill="${t.muted}">More</text>`;

  const style = `
  .px { animation: px .45s ease-out both; }
  .blink { animation: blink 1.1s steps(1) infinite; }
  .pulse { animation: pulse 2s ease-in-out infinite; }
  .live { animation: live 4.8s steps(1) infinite; }
  @keyframes px { from { opacity: 0; } to { opacity: 1; } }
  @keyframes blink { 50% { opacity: 0; } }
  @keyframes pulse { 50% { opacity: .25; } }
  @keyframes live {
    0% { fill: ${t.levels[1]}; } 20% { fill: ${t.levels[2]}; } 40% { fill: ${t.levels[3]}; }
    60% { fill: ${t.levels[4]}; } 80% { fill: ${t.levels[2]}; }
  }`;

  const body = `${frame(t, H)}
  ${topBar(t, `whoami`, STATUS, { dot: true })}
  <g>${pixels}</g>
  ${cursor}
  <g>${grid}</g>
  ${legend}
  <text x="${PAD}" y="${H - 58}" class="s" font-size="24" font-weight="600" fill="${t.fg}">${esc(ROLE)}</text>
  <text x="${PAD}" y="${H - 30}" class="m" font-size="13" fill="${t.muted}">${esc(BIO)}</text>`;

  return svg(H, `${HANDLE} — ${ROLE}`, style, body);
}

/* ─────────────────────────── PIXEL ICONS ─────────────────────────── */

const ICONS = {
  linkedin: ["1......", ".......", "1.1.11.", "1.11..1", "1.1...1", "1.1...1", "1.1...1"],
  repos: ["1111.....", "1...11111", "1.......1", "111111111", "1.......1", "1.......1", "111111111"],
  web: ["1111111", "1111111", "1.....1", "1.....1", "1.....1", "1.....1", "1111111"],
  mobile: ["11111", "1...1", "1...1", "1...1", "11111", "1.1.1", "11111"],
  data: [".11111.", "1.....1", ".11111.", "1.....1", ".11111.", "1.....1", ".11111."],
  game: [".1111111.", "11.111.11", "1...1.1.1", "11.111.11", "111...111", ".1.....1."],
  arrow: [".1111", "...11", "..1.1", ".1..1", "1...."],
  heart: [".11.11.", "1111111", "1111111", ".11111.", "..111..", "...1..."],
};
const GROUP_ICONS = ["web", "mobile", "data", "game"];

function pix(rows, x, y, s, fill, attrs = "") {
  let d = "";
  rows.forEach((row, r) => [...row].forEach((c, i) => { if (c === "1") d += `M${x + i * s} ${y + r * s}h${s}v${s}h${-s}z`; }));
  return `<path ${attrs} d="${d}" fill="${fill}"/>`;
}
const iconSize = (rows, s) => [rows[0].length * s, rows.length * s];

// Pill with a GitHub-style language dot.
const pillWidth = (name) => Math.round(24 + monoWidth(name, 12) + 12);
function pill(t, x, y, name, delay) {
  const w = pillWidth(name);
  const dot = TOOL_COLORS[name] ?? t.fg;
  return {
    w,
    svg: `<g class="pill" style="animation-delay:${delay}ms">
    <rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="27" rx="14" fill="${t.bg}" stroke="${t.border}"/>
    <circle cx="${x + 14}" cy="${y + 14}" r="4.5" fill="${dot === "fg" ? t.fg : dot}" stroke="${t.border}" stroke-width=".5"/>
    <text x="${x + 24}" y="${y + 18.5}" class="m" font-size="12" fill="${t.fg}">${esc(name)}</text></g>`,
  };
}

/* ─────────────────────────── LINK CARDS ──────────────────────────── */

function linkCard(t, id, label, sub, i) {
  const w = 212, h = 76, s = 4;
  const [iw, ih] = iconSize(ICONS[id], s);
  const style = `
  .arrow { animation: nudge 2.4s ease-in-out ${(i * 0.3).toFixed(1)}s infinite; }
  @keyframes nudge { 50% { transform: translate(2px, -2px); } }`;
  return svg(h, `${label} — ${sub}`, style, `
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="12" fill="${t.bg}" stroke="${t.border}"/>
  <rect x="14.5" y="18.5" width="39" height="39" rx="9" fill="${t.panel}" stroke="${t.border}"/>
  ${pix(ICONS[id], 14 + (40 - iw) / 2, 18 + (40 - ih) / 2, s, t.accent)}
  <text x="66" y="37" class="s" font-size="15" font-weight="600" fill="${t.fg}">${esc(label)}</text>
  <text x="66" y="55" class="m" font-size="11" fill="${t.muted}">${esc(sub)}</text>
  ${pix(ICONS.arrow, w - 30, 14, 3, t.muted, `class="arrow"`)}`, w);
}

/* ─────────────────────────── NOW BUILDING ────────────────────────── */

function now(t) {
  const H = 240;
  let chips = "", x = PAD;
  NOW.stack.forEach((name, i) => { const p = pill(t, x, 190, name, 300 + i * 60); chips += p.svg; x += p.w + 8; });

  // a little graph-paper well: a piece drops onto the stack, and a card floats beside it
  const C = 13, COLS = 8, ROWS = 11, wx = 732, wy = 76, ww = COLS * C, wh = ROWS * C;
  // the T fits the gap exactly, completing rows 8 and 9, which then clear
  const STACK_ROWS = { 8: "111...11", 9: "1111.111", 10: "11111.11" };
  const CLEARS = new Set(["8", "9"]);
  const tint = [t.groups[0], t.groups[1], t.groups[2], t.groups[0], t.groups[1], t.groups[2], t.groups[0], t.groups[1]];
  let lines = "", stackCells = "";
  for (let c = 1; c < COLS; c++) lines += `<line x1="${wx + c * C}" y1="${wy}" x2="${wx + c * C}" y2="${wy + wh}"/>`;
  for (let r = 1; r < ROWS; r++) lines += `<line x1="${wx}" y1="${wy + r * C}" x2="${wx + ww}" y2="${wy + r * C}"/>`;
  for (const [r, row] of Object.entries(STACK_ROWS))
    [...row].forEach((ch, c) => { if (ch === "1") stackCells += `<rect${CLEARS.has(r) ? ` class="clr"` : ""} x="${wx + c * C + 1}" y="${wy + r * C + 1}" width="${C - 2}" height="${C - 2}" rx="2" fill="${tint[(c + +r) % tint.length]}"/>`; });
  const piece = [[3, 0], [4, 0], [5, 0], [4, 1]] // lands on rows 8–9
    .map(([c, r]) => `<rect x="${wx + c * C + 1}" y="${wy + r * C + 1}" width="${C - 2}" height="${C - 2}" rx="2" fill="${t.accent}"/>`).join("");
  const DROP = 8 * C;

  const cx = 676, cy = 102, cw = 42, chh = 58;
  const BOMB = ["....1.", "...1..", ".1111.", "111111", "111111", ".1111."];
  const card = `<g transform="rotate(-10 ${cx + cw / 2} ${cy + chh / 2})"><g class="bob">
    <rect x="${cx + 0.5}" y="${cy + 0.5}" width="${cw - 1}" height="${chh - 1}" rx="6" fill="${t.panel}" stroke="${t.groups[0]}" stroke-width="1.5"/>
    <circle cx="${cx + 10}" cy="${cy + 10}" r="6" fill="${t.accent}"/>
    <text x="${cx + 10}" y="${cy + 13.5}" text-anchor="middle" class="m" font-size="9" font-weight="700" fill="${t.bg}">3</text>
    ${pix(BOMB, cx + cw / 2 - 9, cy + 20, 3, t.fg)}
    <text x="${cx + cw / 2}" y="${cy + chh - 7}" text-anchor="middle" class="m" font-size="8" letter-spacing="1" fill="${t.muted}">BOMB</text></g></g>`;

  const phone = `
  <rect x="${wx - 6.5}" y="${wy - 6.5}" width="${ww + 13}" height="${wh + 13}" rx="10" fill="${t.panel}" stroke="${t.border}"/>
  <g stroke="${t.border}" stroke-width="1" opacity=".6">${lines}</g>
  ${stackCells}
  <g class="fall">${piece}</g>
  ${card}`;

  const style = `
  .pulse { animation: pulse 2s ease-in-out infinite; }
  .fall { animation: fall 3.2s infinite; }
  .clr { animation: clr 3.2s steps(1, end) infinite; }
  .bob { animation: bob 3s ease-in-out infinite; }
  .pill { animation: fade .4s ease-out both; }
  @keyframes pulse { 50% { opacity: .25; } }
  @keyframes fall {
    0% { transform: translateY(0); animation-timing-function: steps(8, end); opacity: 1; }
    60% { transform: translateY(${DROP}px); opacity: 1; animation-timing-function: steps(1, end); }
    63% { transform: translateY(${DROP}px); opacity: .2; animation-timing-function: steps(1, end); }
    66% { transform: translateY(${DROP}px); opacity: 1; animation-timing-function: steps(1, end); }
    69%, 100% { transform: translateY(${DROP}px); opacity: 0; }
  }
  @keyframes clr { 0% { opacity: 1; } 60% { opacity: 1; } 63% { opacity: .2; } 66% { opacity: 1; } 69%, 100% { opacity: 0; } }
  @keyframes bob { 50% { transform: translateY(-5px); } }
  @keyframes fade { from { opacity: 0; } }`;

  return svg(H, `Now building: ${NOW.name} — ${NOW.tagline} ${NOW.desc}`, style, `${frame(t, H)}
  ${topBar(t, "cat now.md", NOW.status, { dot: true })}
  <text x="${PAD}" y="92" class="m" font-size="11" letter-spacing="1.5" fill="${t.accent}">NOW BUILDING</text>
  <text x="${PAD}" y="128" class="s" font-size="30" font-weight="700" fill="${t.fg}" letter-spacing="-0.5">${esc(NOW.name)}</text>
  <text x="${PAD}" y="153" class="s" font-size="16" fill="${t.fg}">${esc(NOW.tagline)}</text>
  <text x="${PAD}" y="175" class="m" font-size="12" fill="${t.muted}">${esc(NOW.desc)}</text>
  ${chips}
  ${phone}`);
}

/* ───────────────────────────── STACK ─────────────────────────────── */

function stack(t) {
  const total = STACK.reduce((s, [, it]) => s + it.length, 0);

  // language-style distribution bar + legend
  const BX = PAD, BW = W - 2 * PAD, BY = 84;
  let segs = "", sx = BX, legend = "", lx = BX;
  STACK.forEach(([label, items], i) => {
    const sw = (BW * items.length) / total;
    segs += `<rect x="${sx}" y="${BY}" width="${Math.max(0, sw - (i < STACK.length - 1 ? 2 : 0))}" height="8" fill="${t.groups[i]}"/>`;
    sx += sw;
    const pct = `${((items.length / total) * 100).toFixed(1)}%`;
    legend += `<circle cx="${lx + 4}" cy="${BY + 30}" r="4" fill="${t.groups[i]}"/>
    <text x="${lx + 14}" y="${BY + 34}" class="s" font-size="12" font-weight="600" fill="${t.fg}">${esc(label)} <tspan font-weight="400" fill="${t.muted}">${pct}</tspan></text>`;
    lx += 14 + label.length * 6.9 + pct.length * 6.6 + 26;
  });
  const bar = `<clipPath id="bar"><rect x="${BX}" y="${BY}" width="${BW}" height="8" rx="4"/></clipPath>
  <g clip-path="url(#bar)"><g class="grow" style="transform-origin:${BX}px ${BY}px">${segs}</g></g>`;

  // 2×2 bento of groups
  const GAP = 16, CW = (W - 2 * PAD - GAP) / 2, Y0 = 140, IN = 16;
  // layout pass: where each pill sits inside its card, and how tall each card is
  const cards = STACK.map(([label, items], gi) => {
    let x = 0, line = 0;
    const pos = items.map((name) => {
      const w = pillWidth(name);
      if (x + w > CW - 2 * IN) { x = 0; line++; }
      const p = [x, line * 36];
      x += w + 8;
      return p;
    });
    return { label, items, gi, pos, h: 56 + (line + 1) * 28 + line * 8 + 18 };
  });
  const pillsFor = (c, X, Y) => c.items.map((name, k) => pill(t, X + c.pos[k][0], Y + c.pos[k][1], name, 250 + c.gi * 120 + k * 40).svg).join("");

  let body = "", y = Y0;
  for (let r = 0; r < cards.length; r += 2) {
    const row = cards.slice(r, r + 2), rh = Math.max(...row.map((c) => c.h));
    row.forEach((c, j) => {
      const x = PAD + j * (CW + GAP), icon = ICONS[GROUP_ICONS[c.gi]], [iw] = iconSize(icon, 3);
      body += `
  <rect x="${x + 0.5}" y="${y + 0.5}" width="${CW - 1}" height="${rh - 1}" rx="10" fill="${t.panel}" stroke="${t.border}"/>
  <rect x="${x + 0.5}" y="${y + 0.5}" width="3" height="${rh - 1}" rx="1.5" fill="${t.groups[c.gi]}"/>
  ${pix(icon, x + IN, y + 17, 3, t.groups[c.gi])}
  <text x="${x + IN + iw + 10}" y="${y + 34}" class="s" font-size="15" font-weight="600" fill="${t.fg}">${esc(c.label)}</text>
  <text x="${x + CW - IN}" y="${y + 33}" text-anchor="end" class="m" font-size="11" fill="${t.muted}">${String(c.items.length).padStart(2, "0")} tools</text>
  ${pillsFor(c, x + IN, y + 52)}`;
    });
    y += rh + GAP;
  }

  const H = y + 2;
  const style = `
  .pill { animation: fade .4s ease-out both; }
  .grow { animation: grow 1.1s cubic-bezier(.2,.8,.2,1) both; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes grow { from { transform: scaleX(0); } }`;
  const label = `Tech stack: ${STACK.map(([l, it]) => `${l} — ${it.join(", ")}`).join("; ")}`;
  return svg(H, label, style, `${frame(t, H)}
  ${topBar(t, "ls ./stack", `${STACK.length} GROUPS · ${total} TOOLS`)}
  ${bar}
  ${legend}
  ${body}`);
}

/* ───────────────────────────── FOOTER ────────────────────────────── */

function footer(t) {
  const H = 212;
  // contribution grid that says HI!
  const COLS = 13, ROWS = 7, STEP = 16, G = 12;
  const gx = W - PAD - (COLS * STEP - (STEP - G)), gy = 80;
  const LETTERS = { 2: ["1.1", "1.1", "111", "1.1", "1.1"], 6: ["111", ".1.", ".1.", ".1.", "111"], 10: ["1", "1", "1", ".", "1"] };
  const lit = new Set();
  for (const [c0, g] of Object.entries(LETTERS)) g.forEach((row, r) => [...row].forEach((ch, c) => ch === "1" && lit.add(`${+c0 + c},${r + 1}`)));
  const rand = rng(99);
  let grid = "";
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
    const x = gx + c * STEP, y = gy + r * STEP;
    grid += lit.has(`${c},${r}`)
      ? `<rect class="hi" style="animation-delay:${(c * 0.09).toFixed(2)}s" x="${x}" y="${y}" width="${G}" height="${G}" rx="2" fill="${t.levels[4]}"/>`
      : `<rect x="${x}" y="${y}" width="${G}" height="${G}" rx="2" fill="${t.levels[rand() < 0.22 ? 1 : 0]}"/>`;
  }

  const style = `
  .hi { animation: hi 4s steps(1) infinite; }
  .blink { animation: blink 1.1s steps(1) infinite; }
  @keyframes blink { 50% { opacity: 0; } }
  @keyframes hi {
    0% { fill: ${t.levels[0]}; } 6% { fill: ${t.levels[1]}; } 12% { fill: ${t.levels[2]}; } 18% { fill: ${t.levels[3]}; }
    24% { fill: ${t.levels[4]}; } 82% { fill: ${t.levels[4]}; } 88% { fill: ${t.levels[2]}; } 94% { fill: ${t.levels[1]}; }
  }`;
  const cmt = "// built with flat colors, pixels & way too many commits";
  return svg(H, "Always building — open to collaborations & new ideas. Say hi!", style, `${frame(t, H)}
  ${topBar(t, "exit", "THANKS FOR VISITING")}
  <text x="${PAD}" y="114" class="s" font-size="30" font-weight="700" fill="${t.fg}" letter-spacing="-0.5">Always building.</text>
  <text x="${PAD}" y="142" class="s" font-size="16" fill="${t.muted}">Open to collaborations &amp; new ideas — say hi.</text>
  <text x="${PAD}" y="180" class="m" font-size="12" fill="${t.muted}">${esc(cmt)}</text>
  <rect class="blink" x="${PAD + monoWidth(cmt, 12) + 6}" y="169" width="7" height="14" fill="${t.accent}"/>
  ${grid}`);
}

/* ────────────────────────────── WRITE ────────────────────────────── */

mkdirSync(OUT, { recursive: true });
for (const [name, t] of Object.entries(THEMES)) {
  writeFileSync(join(OUT, `hero-${name}.svg`), hero(t));
  writeFileSync(join(OUT, `now-${name}.svg`), now(t));
  writeFileSync(join(OUT, `stack-${name}.svg`), stack(t));
  writeFileSync(join(OUT, `footer-${name}.svg`), footer(t));
  LINKS.forEach(([id, label, sub], i) => writeFileSync(join(OUT, `link-${id}-${name}.svg`), linkCard(t, id, label, sub, i)));
}
console.log("wrote assets/{hero,now,stack,footer,link-*}-{dark,light}.svg");
