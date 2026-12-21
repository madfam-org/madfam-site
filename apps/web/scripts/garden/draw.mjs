// The garden block: the drawings of the home page, as one SVG sprite.
//
// Boundary checkpoint (2026-12-20, madfam-site): drawing code only. Public sink.
// Policy: internal-devops/docs/repo-boundary-contract.md.
//
// Everything stands on isometric hexagonal tiles and is outlined in the mark's
// thick, rounded black line. Colours are CSS custom properties (`--g-*`, set in
// components/garden/garden.css), so one drawing serves the light and the
// dark theme. A page shows a piece with
// `<svg viewBox="…"><use href="/images/garden.svg#tower" /></svg>`.
//
// `pnpm garden` writes the file; lib/__tests__/garden-sprite.test.ts fails when
// the file and this code disagree.

import { HOUSE, PIECES, TILE, TOWN } from '../../components/garden/garden-geometry.ts';

const PI = Math.PI;
/** A flat hexagon seen in isometric view: its depth is squashed by 1/√3. */
const SQUASH = 1 / Math.sqrt(3);
const n = value => String(Math.round(value * 10) / 10);
const at = ([x, y]) => `${n(x)} ${n(y)}`;
const c = name => `var(--g-${name})`;
const LINE = c('line');

const path = (d, fill = 'none', width = 6, stroke = LINE, extra = '') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"${extra}/>`;
const polygon = (points, fill, width = 6) => path(`M${points.map(at).join('L')}Z`, fill, width);
const circle = (x, y, r, fill, width = 5) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"` +
  (width ? ` stroke="${LINE}" stroke-width="${width}"/>` : '/>');
const ellipse = (x, y, r, fill, width = 5) =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * SQUASH)}" fill="${fill}"` +
  (width ? ` stroke="${LINE}" stroke-width="${width}"/>` : '/>');

/** A round bar with the outline of everything else, so it reads on any ground. */
const bar = (d, fill = c('gold-2')) => path(d, 'none', 13) + path(d, 'none', 5, fill);

/** The six corners of a hexagon of radius `r` on the ground, lifted by `z`. */
const hexagon = (x, y, r, z = 0) =>
  Array.from({ length: 6 }, (_, k) => [
    x + r * Math.cos((k * PI) / 3),
    y + r * Math.sin((k * PI) / 3) * SQUASH - z,
  ]);

/** A hexagonal prism: its left, front and right faces, then its top. */
function prism(x, y, r, height, faces, top, width = 6, z = 0) {
  const low = hexagon(x, y, r, z);
  const high = hexagon(x, y, r, z + height);
  return (
    polygon([high[3], high[2], low[2], low[3]], faces[0], width) +
    polygon([high[2], high[1], low[1], low[2]], faces[1], width) +
    polygon([high[1], high[0], low[0], low[1]], faces[2], width) +
    polygon(high, top, width)
  );
}

const FACE_CORNERS = [
  [3, 2],
  [2, 1],
  [1, 0],
];

/** Maps a point of a 100 × 100 square onto one face of a prism. */
function onFace(x, y, r, height, face, z = 0) {
  const high = hexagon(x, y, r, z + height);
  const [from, to] = FACE_CORNERS[face].map(corner => high[corner]);
  return (u, v) => [
    from[0] + ((to[0] - from[0]) * u) / 100,
    from[1] + ((to[1] - from[1]) * u) / 100 + (height * v) / 100,
  ];
}

/** An arched opening, `w` wide and `h` high, its top left at (u, v) of a face. */
function arch(map, u, w, v, h, fill, width = 4) {
  const p = (a, b) => at(map(a, b));
  return path(
    `M${p(u, v + h)}L${p(u, v + w * 0.6)}C${p(u, v + w * 0.12)} ${p(u + w * 0.22, v)} ${p(u + w / 2, v)}` +
      `C${p(u + w * 0.78, v)} ${p(u + w, v + w * 0.12)} ${p(u + w, v + w * 0.6)}L${p(u + w, v + h)}Z`,
    fill,
    width
  );
}

/** A hexagonal solar panel. */
function panel(x, y, r, z, width = 5) {
  const outer = hexagon(x, y, r, z);
  const inner = hexagon(x, y, r * 0.52, z);
  const cells = [0, 1, 2].map(i => `M${at(outer[i])}L${at(outer[i + 3])}`).join('');
  return (
    polygon(outer, c('panel'), width) +
    path(`${cells}M${inner.map(at).join('L')}Z`, 'none', 2, c('panel-line'))
  );
}

/** A pointed leaf from (x, y), `length` long, at angle `a`. */
function leaf(x, y, length, a, spread = 0.26) {
  const tip = [x + length * Math.cos(a), y + length * Math.sin(a)];
  const middle = [x + length * 0.45 * Math.cos(a), y + length * 0.45 * Math.sin(a)];
  const side = [Math.cos(a + PI / 2) * length * spread, Math.sin(a + PI / 2) * length * spread];
  return (
    `M${at([x, y])}Q${at([middle[0] + side[0], middle[1] + side[1]])} ${at(tip)}` +
    `Q${at([middle[0] - side[0], middle[1] - side[1]])} ${at([x, y])}Z`
  );
}

const GREENS = [c('green-1'), c('green-2'), c('green-3')];
const PURPLES = [c('purple-1'), c('purple-2'), c('purple-3')];
const GOLDS = [c('gold-1'), c('gold-2'), c('gold-3')];
const WALLS = [c('wall-1'), c('wall-2'), c('wall-3')];

const agave = (x, y, length) =>
  [-1.3, 1.3, -0.9, 0.9, -0.45, 0.45, 0]
    .map((d, i) =>
      path(leaf(x, y, length * (0.74 + 0.26 * Math.cos(d)), -PI / 2 + d, 0.15), GREENS[i % 3], 3)
    )
    .join('');

function tree(x, y, k, crown) {
  const trunk =
    `M${at([x, y])}C${at([x + 6 * k, y - 18 * k])} ${at([x - 10 * k, y - 30 * k])} ${at([x, y - 50 * k])}` +
    `M${at([x - 2 * k, y - 26 * k])}C${at([x + 8 * k, y - 34 * k])} ${at([x + 14 * k, y - 36 * k])} ${at([x + 18 * k, y - 46 * k])}`;
  const leaves = [
    [0, -74, 25],
    [-22, -56, 20],
    [22, -56, 20],
    [0, -50, 18],
  ].map(([dx, dy, r]) => circle(x + dx * k, y + dy * k, r * k, crown));
  const blossoms = [
    [-9, -78],
    [9, -64],
    [-22, -56],
    [22, -52],
  ].map(([dx, dy]) => circle(x + dx * k, y + dy * k, 4 * k, c('blossom'), 0));
  return path(trunk, 'none', 7 * k) + leaves.join('') + blossoms.join('');
}

/** The sun of the mark, with a crown of petals that are solar cells. */
function solarFlower(x, y, r) {
  const ground = (radius, a) => [x + radius * Math.cos(a), y + radius * Math.sin(a) * SQUASH];
  const petals = Array.from({ length: 12 }, (_, i) => {
    const a = (i * PI) / 6;
    const middle = r * 0.71;
    return path(
      `M${at(ground(r * 0.42, a - 0.125))}Q${at(ground(middle, a - 0.25))} ${at(ground(r, a))}` +
        `Q${at(ground(middle, a + 0.25))} ${at(ground(r * 0.42, a + 0.125))}Z`,
      i % 2 ? c('panel') : c('panel-2'),
      3.5
    );
  });
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * PI) / 4;
    return `M${at(ground(r * 0.28, a))}L${at(ground(r * 0.36, a))}`;
  });
  return (
    petals.join('') +
    ellipse(x, y, r * 0.46, c('plaza')) +
    path(rays.join(''), 'none', 4, c('sun')) +
    ellipse(x, y, r * 0.2, c('sun'), 0)
  );
}

const tile = ({ x, y }, r, depth = 40) =>
  prism(x, y, r, depth, [c('side-1'), c('side-2'), c('side-3')], c('grass'), 8, -depth);

// ── The four houses, one for each route ─────────────────────────────────────

function tower(x, y) {
  let s = prism(x, y, 76, 104, WALLS, WALLS[0]);
  for (const face of [0, 1, 2]) {
    const wall = onFace(x, y, 76, 104, face);
    s +=
      face === 1
        ? arch(wall, 30, 40, 34, 66, GREENS[1])
        : arch(wall, 16, 28, 30, 44, c('window')) + arch(wall, 56, 28, 30, 44, c('window-2'));
  }
  s += prism(x, y, 50, 82, GOLDS, GOLDS[0], 6, 104);
  for (const face of [0, 1, 2]) {
    s += arch(onFace(x, y, 50, 82, face, 104), 30, 40, 26, 56, c('lamp'));
  }
  s += panel(x, y, 60, 192, 6);
  return s + path(`M${at([x, y - 192])}V${n(y - 226)}`) + circle(x, y - 234, 10, c('sun'));
}

function workshop(x, y) {
  const floor = 78;
  const height = 66;
  const low = hexagon(x, y, 66, floor);
  const high = hexagon(x, y, 66, floor + height);
  const post = i => `M${at(low[i])}L${at(high[i])}`;
  const beam = (...corners) => `M${corners.map(i => at(high[i])).join('L')}`;
  const halfway = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    prism(x, y, 80, floor, GREENS, WALLS[0]) +
    arch(onFace(x, y, 80, floor, 0), 26, 46, 26, 74, c('window-2')) +
    arch(onFace(x, y, 80, floor, 1), 14, 32, 30, 44, c('window-2')) +
    arch(onFace(x, y, 80, floor, 1), 54, 32, 30, 44, c('window-2')) +
    arch(onFace(x, y, 80, floor, 2), 26, 46, 26, 74, c('path')) +
    bar(post(4) + post(5) + beam(3, 4, 5, 0), c('gold-3')) +
    prism(x, y, 30, 30, GOLDS, GOLDS[0], 5, floor) +
    bar(`M${at(halfway(high[3], high[4]))}L${at(halfway(high[0], high[1]))}`, c('gold-3')) +
    bar(`M${at([x, y - floor - height])}V${n(y - floor - 50)}`, c('panel')) +
    path(
      `M${at([x - 12, y - floor - 52])}L${at([x + 12, y - floor - 52])}L${at([x, y - floor - 34])}Z`,
      c('panel'),
      4.5
    ) +
    bar(post(3) + post(0) + post(2) + post(1) + beam(3, 2, 1, 0))
  );
}

function greenhouse(x, y) {
  const base = 30;
  const r = 84;
  const corners = hexagon(x, y, r, base);
  const apex = [x, y - base - 112];
  const pane = (p, q) =>
    `M${at(p)}C${at([p[0] + (p[0] - x) * 0.1, p[1] - 74])} ${at([apex[0] + (p[0] - x) * 0.42, apex[1] + 2])} ${at(apex)}` +
    `C${at([apex[0] + (q[0] - x) * 0.42, apex[1] + 2])} ${at([q[0] + (q[0] - x) * 0.1, q[1] - 74])} ${at(q)}Z`;
  // A point of the rib that rises from corner `p`, at `t` of its way to the top.
  const onRib = (p, t) => {
    const curve = (a, b, d, e) =>
      (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * d + t ** 3 * e;
    const dx = p[0] - x;
    return [x + curve(dx, dx * 1.1, dx * 0.42, 0), curve(p[1], p[1] - 74, apex[1] + 2, apex[1])];
  };
  const ring = t => `M${[3, 2, 1, 0].map(i => at(onRib(corners[i], t))).join('L')}`;
  const stem =
    `M${at([x - 8, y - base + 10])}C${at([x - 34, y - base - 20])} ${at([x + 6, y - base - 34])} ${at([x - 12, y - base - 66])}` +
    `S${at([x + 26, y - base - 92])} ${at([x + 24, y - base - 66])}`;
  return (
    prism(x, y, r, base, PURPLES, PURPLES[0]) +
    path(
      pane(corners[3], corners[4]) + pane(corners[4], corners[5]) + pane(corners[5], corners[0]),
      c('glass-3'),
      5
    ) +
    path(stem, 'none', 9, GREENS[1]) +
    path(leaf(x - 18, y - base - 16, 30, -2.5), GREENS[0], 3.5) +
    path(leaf(x - 4, y - base - 34, 32, -0.4), GREENS[0], 3.5) +
    path(leaf(x - 12, y - base - 56, 26, -2.7), GREENS[0], 3.5) +
    `<g fill-opacity=".62">` +
    path(pane(corners[3], corners[2]), c('glass-1'), 5.5) +
    path(pane(corners[2], corners[1]), c('glass-2'), 5.5) +
    path(pane(corners[1], corners[0]), c('glass-3'), 5.5) +
    `</g>` +
    path(ring(0.24) + ring(0.52), 'none', 3.5) +
    path(`M${at(apex)}v-16`) +
    circle(x, apex[1] - 22, 8, c('sun'), 4.5)
  );
}

const heart = (x, y, k, fill) =>
  path(
    `M${at([x, y + 10 * k])}C${at([x - 15 * k, y])} ${at([x - 11 * k, y - 11 * k])} ${at([x - 5 * k, y - 9 * k])}` +
      `Q${at([x, y - 8 * k])} ${at([x, y - 4 * k])}Q${at([x, y - 8 * k])} ${at([x + 5 * k, y - 9 * k])}` +
      `C${at([x + 11 * k, y - 11 * k])} ${at([x + 15 * k, y])} ${at([x, y + 10 * k])}Z`,
    fill,
    3.5
  );

function kiosk(x, y, inside = null) {
  const floor = 18;
  const height = 64;
  const low = hexagon(x, y, 66, floor);
  const high = hexagon(x, y, 66, floor + height);
  const eaves = hexagon(x, y, 90, floor + height - 2);
  const apex = [x, y - floor - height - 40];
  const post = i => path(`M${at(low[i])}L${at(high[i])}`, 'none', 8);
  const bend = p => [x + (p[0] - x) * 0.36, apex[1] + (p[1] - apex[1]) * 0.66];
  const roof = (i, j, fill) => {
    const [p, q] = [eaves[i], eaves[j]];
    return path(
      `M${at(p)}Q${at([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 20])} ${at(q)}` +
        `Q${at(bend(q))} ${at(apex)}Q${at(bend(p))} ${at(p)}Z`,
      fill
    );
  };
  // The two hearts of the mark, one purple and one green.
  const hearts =
    heart(x - 18, y - floor + 8, 1.5, PURPLES[1]) + heart(x + 18, y - floor + 8, 1.5, GREENS[1]);
  return (
    prism(x, y, 80, floor, WALLS, WALLS[0]) +
    post(4) +
    post(5) +
    (inside ?? hearts) +
    post(3) +
    post(0) +
    post(2) +
    post(1) +
    roof(3, 4, GOLDS[1]) +
    roof(4, 5, GOLDS[1]) +
    roof(5, 0, GOLDS[2]) +
    roof(3, 2, GOLDS[0]) +
    roof(1, 0, GOLDS[2]) +
    roof(2, 1, GOLDS[1]) +
    path(`M${at(apex)}v-12`) +
    circle(x, apex[1] - 18, 8, c('lamp'), 4.5)
  );
}

// ── Open ground ─────────────────────────────────────────────────────────────

const grove = (x, y) =>
  tree(x - 44, y - 2, 1, PURPLES[1]) +
  tree(x + 36, y - 16, 0.9, GREENS[1]) +
  tree(x + 2, y + 38, 1.05, PURPLES[0]) +
  agave(x + 62, y + 28, 34) +
  agave(x - 76, y + 24, 32);

const field = (x, y) =>
  [
    [-46, -30],
    [46, -30],
    [0, -4],
    [-46, 24],
    [46, 24],
  ]
    .map(
      ([dx, dy]) => path(`M${at([x + dx, y + dy])}v-20`) + panel(x + dx, y + dy - 20, 30, 0, 4.5)
    )
    .join('') +
  agave(x + 2, y + 48, 32) +
  agave(x - 88, y + 2, 28) +
  agave(x + 90, y + 2, 28);

const coins = (x, y, count) =>
  Array.from({ length: count }, (_, i) => {
    const top = y - i * 11;
    return (
      path(`M${at([x - 26, top])}v-11M${at([x + 26, top])}v-11`, 'none', 5) +
      ellipse(x, top, 26, GOLDS[2], 4.5) +
      ellipse(x, top - 11, 26, GOLDS[i === count - 1 ? 0 : 1], 4.5)
    );
  }).join('') + ellipse(x, y - count * 11, 13, GOLDS[1], 3.5);

/** A gate: two pillars, an arch over them and the sun in the middle. */
function gate(x, y) {
  const pillar = dx => prism(x + dx, y, 24, 92, WALLS, WALLS[0], 5.5);
  const span = (r, top) =>
    `M${at([x - r, y - 92])}C${at([x - r, y - top])} ${at([x + r, y - top])} ${at([x + r, y - 92])}`;
  return (
    pillar(-62) +
    pillar(62) +
    path(`${span(84, 198)}Z${span(42, 138)}Z`, PURPLES[1], 6, LINE, ' fill-rule="evenodd"') +
    circle(x, y - 148, 13, c('sun'), 5) +
    agave(x - 92, y + 26, 30) +
    agave(x + 92, y + 26, 30)
  );
}

// ── Six things that happen to a piece of work, one tile each ────────────────

function wireframe(x, y) {
  const low = hexagon(x, y, 54, 6);
  const high = hexagon(x, y, 54, 78);
  const edges = low.map((p, i) => `M${at(p)}L${at(high[i])}`).join('');
  return (
    polygon(low, c('paper'), 4) +
    path(edges, 'none', 4, c('panel')) +
    path(`M${high.map(at).join('L')}Z`, 'none', 4, c('panel')) +
    [...high, ...low.slice(0, 4)].map(([px, py]) => circle(px, py, 6, c('sun'), 3.5)).join('')
  );
}

function priceTag(x, y) {
  return (
    bar(`M${at([x - 8, y])}V${n(y - 34)}`) +
    path(
      `M${at([x - 50, y - 34])}L${at([x + 34, y - 34])}L${at([x + 62, y - 66])}L${at([x + 34, y - 98])}L${at([x - 50, y - 98])}Z`,
      c('paper')
    ) +
    circle(x + 34, y - 66, 8, c('grass'), 4.5) +
    path(
      `M${at([x - 34, y - 78])}h44M${at([x - 34, y - 64])}h30M${at([x - 34, y - 50])}h44`,
      'none',
      5
    )
  );
}

const bars = (x, y) =>
  prism(x - 48, y - 14, 25, 44, PURPLES, PURPLES[0], 5) +
  prism(x + 48, y - 14, 25, 96, GREENS, GREENS[0], 5) +
  prism(x, y + 16, 25, 70, GOLDS, GOLDS[0], 5);

const payment = (x, y) => coins(x - 30, y, 6) + coins(x + 34, y + 10, 3);

function printer(x, y) {
  const frame = `M${at([x - 56, y - 8])}V${n(y - 122)}H${n(x + 56)}V${n(y - 8)}`;
  return (
    prism(x, y, 76, 14, WALLS, WALLS[0], 5.5) +
    prism(x, y - 14, 34, 34, GOLDS, GOLDS[0], 5.5) +
    bar(frame, PURPLES[0]) +
    bar(`M${at([x, y - 122])}V${n(y - 92)}`, c('panel')) +
    path(`M${at([x - 13, y - 94])}h26l-13 20Z`, c('panel'), 4.5)
  );
}

function sealed(x, y) {
  return (
    prism(x, y, 70, 14, PURPLES, PURPLES[0], 5.5) +
    path(
      `M${at([x - 40, y - 18])}V${n(y - 104)}C${at([x - 40, y - 116])} ${at([x - 24, y - 116])} ${at([x - 24, y - 104])}H${n(x + 40)}V${n(y - 18)}Z`,
      c('paper')
    ) +
    path(
      `M${at([x - 22, y - 86])}h44M${at([x - 22, y - 70])}h44M${at([x - 22, y - 54])}h22`,
      'none',
      5
    ) +
    heart(x + 24, y - 32, 1.5, GREENS[1])
  );
}

/** A drawing table: a set square, a curve and a pencil. */
function desk(x, y) {
  const top = y - 44;
  return (
    prism(x, y, 92, 44, WALLS, WALLS[0]) +
    polygon(
      [
        [x - 52, top + 4],
        [x + 18, top - 28],
        [x + 58, top + 2],
        [x - 12, top + 34],
      ],
      c('paper'),
      5
    ) +
    path(
      `M${at([x - 28, top + 4])}C${at([x - 4, top - 26])} ${at([x + 2, top + 26])} ${at([x + 30, top - 2])}`,
      'none',
      5,
      c('panel')
    ) +
    path(
      `M${at([x - 74, top - 6])}L${at([x - 26, top - 30])}L${at([x - 70, top - 34])}Z`,
      GOLDS[1],
      5
    ) +
    path(`M${at([x + 8, top + 8])}l10 -14l40 -84l20 9l-42 84z`, PURPLES[0], 5) +
    path(`M${at([x + 58, top - 90])}l20 9l6 -13l-20 -9z`, GREENS[1], 5) +
    path(`M${at([x + 8, top + 8])}l10 -14l18 8z`, c('wall-2'), 4.5)
  );
}

/** A milling machine: a spindle over a block, with the cut it has made. */
function mill(x, y) {
  return (
    prism(x, y, 76, 14, PURPLES, PURPLES[0], 5.5) +
    prism(x, y - 12, 44, 30, WALLS, WALLS[0], 5.5) +
    ellipse(x, y - 42, 22, WALLS[2], 4.5) +
    prism(x - 60, y - 14, 18, 116, GREENS, GREENS[0], 5.5) +
    polygon(
      [
        [x - 60, y - 144],
        [x + 16, y - 144],
        [x + 16, y - 120],
        [x - 60, y - 120],
      ],
      GREENS[1],
      5.5
    ) +
    prism(x, y - 78, 21, 44, GREENS, GREENS[0], 5.5) +
    path(`M${at([x - 8, y - 70])}h16v16l-8 10l-8 -10z`, c('panel'), 4.5)
  );
}

/** A laser over a sheet, with the two hearts it has cut out. */
function laser(x, y) {
  return (
    prism(x, y, 80, 16, GOLDS, c('paper'), 5.5) +
    heart(x - 34, y - 12, 1.5, PURPLES[1]) +
    heart(x + 36, y - 20, 1.5, GREENS[1]) +
    bar(`M${at([x - 66, y - 20])}V${n(y - 92)}L${at([x + 66, y - 92])}V${n(y - 20)}`, GREENS[0]) +
    path(`M${at([x, y - 70])}V${n(y - 10)}`, 'none', 4, c('sun')) +
    circle(x, y - 10, 5, c('sun'), 3.5) +
    prism(x, y - 76, 18, 30, PURPLES, PURPLES[0], 5.5)
  );
}

/** A finished piece on its pallet. */
function crate(x, y) {
  return (
    prism(x, y, 66, 12, WALLS, WALLS[0], 5.5) +
    prism(x, y - 14, 44, 56, GOLDS, GOLDS[0], 5.5) +
    heart(x, y - 18, 1.5, PURPLES[1])
  );
}

// ── The town ────────────────────────────────────────────────────────────────

const point = ({ x, y }) => [x, y];
/** The kiosk stands a little forward, clear of the plaza's flower. */
const KIOSK_FORWARD = 18;

function townGround() {
  const { north, northEast, northWest, plaza, southEast, southWest, south, radius } = TOWN;
  const { x, y } = plaza;
  const from = `M${at(point(plaza))}C`;
  const road =
    `${from}${at([x + 30, y - 60])} ${at([north.x - 34, north.y + 76])} ${at([north.x, north.y + 30])}` +
    `${from}${at([x + 90, y + 10])} ${at([northEast.x - 110, northEast.y + 60])} ${at([northEast.x - 30, northEast.y + 34])}` +
    `${from}${at([x - 90, y + 10])} ${at([northWest.x + 110, northWest.y + 60])} ${at([northWest.x + 30, northWest.y + 34])}` +
    `${from}${at([x - 34, y + 60])} ${at([south.x + 34, south.y - 72])} ${at([south.x, south.y - 2])}`;
  return (
    [north, northWest, northEast, plaza, southWest, southEast, south]
      .map(centre => tile(centre, radius))
      .join('') +
    path(road, 'none', 38) +
    path(road, 'none', 26, c('path')) +
    tree(north.x - 102, north.y + 4, 0.72, GREENS[1]) +
    tree(north.x + 102, north.y + 4, 0.72, PURPLES[1]) +
    agave(northWest.x - 106, northWest.y + 16, 32) +
    agave(northEast.x + 108, northEast.y + 14, 32)
  );
}

const townFront = () =>
  solarFlower(TOWN.plaza.x, TOWN.plaza.y - 4, 74) +
  grove(...point(TOWN.southWest)) +
  field(...point(TOWN.southEast));

/** A house drawn on its own, to be placed on its tile of the town. */
const house = (draw, forward = 0) => [HOUSE, () => draw(HOUSE.x, HOUSE.y + forward)];
/** One tile of ground with something on it. */
const onTile = thing => [TILE, () => tile(TILE, TILE.radius, 34) + thing(TILE.x, TILE.y)];

const DRAWINGS = {
  'town-ground': [TOWN, townGround],
  'town-front': [TOWN, townFront],
  tower: house(tower),
  workshop: house(workshop),
  greenhouse: house(greenhouse),
  kiosk: house(kiosk, KIOSK_FORWARD),
  'tile-tower': onTile(tower),
  'tile-workshop': onTile(workshop),
  'tile-greenhouse': onTile(greenhouse),
  'tile-kiosk': onTile(kiosk),
  'tile-desk': onTile(desk),
  'tile-market': onTile((x, y) => kiosk(x, y - 8, coins(x, y - 8, 3)) + coins(x + 84, y + 34, 2)),
  'tile-gate': onTile(gate),
  'tile-field': onTile(field),
  'tile-plaza': onTile((x, y) => solarFlower(x, y, 100)),
  'tile-printer': onTile(printer),
  'tile-mill': onTile(mill),
  'tile-laser': onTile(laser),
  'step-design': onTile(wireframe),
  'step-quote': onTile((x, y) => priceTag(x - 4, y + 14)),
  'step-compare': onTile(bars),
  'step-charge': onTile(payment),
  'step-make': onTile(crate),
  'step-comply': onTile(sealed),
};

export function drawSprite() {
  const symbols = PIECES.map(id => {
    const [{ width, height }, draw] = DRAWINGS[id];
    return (
      `<symbol id="${id}" viewBox="0 0 ${width} ${height}" overflow="visible"` +
      ` stroke-linejoin="round" stroke-linecap="round">${draw()}</symbol>`
    );
  });
  return `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join('\n')}\n</svg>\n`;
}
