import { writeFile } from 'node:fs/promises';
import { assets, color, dataUri, panelClip, pixelBox, svg, text } from './pixel.mjs';

// Zuni standing: 24 frames of 80x80, three breaths with one blink, in the colours of the logo.
const sprite = await dataUri('zuni-idle.png', 'image/png');
const frameCount = 24;
const sheetWidth = frameCount * 80;
// Drawn at half resolution: every "#" becomes 2x2 cells, then the outer corners lose one cell.
const letters = {
  D: ['######.', '#######', '##..###', '##...##', '##...##', '##...##', '##...##', '##..###', '#######', '######.'],
  z: ['#######', '#######', '...###.', '..###..', '.###...', '#######', '#######'],
  u: ['##...##', '##...##', '##...##', '##...##', '##...##', '#######', '.######'],
  n: ['######.', '#######', '##...##', '##...##', '##...##', '##...##', '##...##'],
};
// The brand logo in pixels: Zuni asleep, curled into the "o". The ears rise a little above the small letters.
// The eyelid is a short slanted stroke: a wide "u" there reads as a smiling mouth.
// For the same reason the fold between back and tail stays softer than the eye.
const zuniCurled = [
  '...h............',
  '...hh....tt.....',
  '...hhh..ttt.....',
  '...hhhhhhhhh....',
  '...hlllllhhhh...',
  '..hhllllhhhhhh..',
  '..hhhehhhhhhhhh.',
  '.hheehhhhhhhhhh.',
  '.hhhhhhhhhhhhhgg',
  'cccchhhhhhhhggtt',
  'cgcccchhhgggtttt',
  'ccgggggggttttttt',
  'cccctttttttttttt',
  '.cctttttttttttd.',
  '..cttttttttttd..',
  '....ddddddddd...',
];
const zuniTones = { l: '#ffa35f', h: '#ff8733', t: '#d94c0e', d: '#b53c0a', c: '#fff1dc', e: '#33180c', g: '#8f2f0a' };

// One scene pixel. Everything except the fox snaps to this grid.
const U = 4;
const mono = 'font-family="Consolas,\'Courier New\',monospace"';
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;

/** Seeded, so rebuilding the header never moves a star or a tuft of grass. */
function seededRandom(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function sky(width, height, ground) {
  const bands = [['#0b1120', 0], ['#0f1729', .22], ['#152036', .42], ['#1e2a45', .6], ['#33324f', .74], ['#5a3f50', .84]];
  return bands.map(([fill, from]) => rect(0, Math.round(ground * from / U) * U, width, height, fill)).join('');
}

function stars(random, { width, ground, count, quiet }) {
  let out = '';
  for (let i = 0; i < count; i++) {
    const size = random() < .2 ? 4 : 2;
    const x = Math.floor(random() * width / U) * U;
    const y = Math.floor(random() * ground * .62 / U) * U;
    const opacity = .25 + random() * .6;
    // Keep stars out of the handle and the wordmark.
    if (x < quiet.right && y > quiet.top) continue;
    out += rect(x, y, size, size, '#e8eefc', ` opacity="${opacity.toFixed(2)}"`);
  }
  return out;
}

function moon({ x, y, radius }) {
  let out = '';
  for (let row = -radius; row <= radius; row++) {
    const half = Math.floor(Math.sqrt(radius * radius + radius * .8 - row * row));
    out += rect(x - half * U, y + row * U, (2 * half + 1) * U, U, '#f4e3bd');
  }
  return `${out}<path d="M${x - 12} ${y - 8}h8v8h-8zM${x + 4} ${y + 4}h12v8h-12zM${x - 4} ${y + 12}h4v4h-4z" fill="#dcc597"/>`;
}

function hill(width, height, { base, broad, fine, phase, fill }) {
  let path = `M0 ${height}`;
  for (let x = 0; x <= width; x += 8) {
    const y = Math.round((base - broad * Math.sin(x / 120 + phase) - fine * Math.sin(x / 47 + phase * 2)) / U) * U;
    path += `V${y}H${x + 8}`;
  }
  return `<path d="${path}V${height}Z" fill="${fill}"/>`;
}

function pine(x, ground, rows) {
  let out = rect(x - U, ground - 2 * U, 2 * U, 2 * U, '#2c1f1a');
  for (let row = 0; row < rows; row++) {
    const width = (row % 3 + 1 + Math.floor(row / 3)) * 2 * U;
    out += rect(x - width / 2, ground - (rows - row + 2) * U, width, U, row % 3 ? '#22463b' : '#2f5a48');
  }
  return out;
}

function meadow(random, width, height, ground) {
  let out = rect(0, ground, width, height, '#3a2a22') + rect(0, ground, width, 12, '#3f6f3f') + rect(0, ground, width, U, '#6d9f50');
  for (let x = 0; x < width; x += 8) {
    const kind = random();
    if (kind < .45) out += rect(x, ground + 12, 8, U, '#3f6f3f');
    if (kind > .8) out += rect(x, ground - U, U, U, '#6d9f50');
    if (kind > .9) out += rect(x, ground + 20 + Math.floor(random() * 5) * U, 8, U, '#523c30');
  }
  return out;
}

const flower = (x, ground) =>
  `<path d="M${x} ${ground - 8}h4v8h-4z" fill="#3f6f3f"/><path d="M${x - 4} ${ground - 12}h12v4h-12zM${x} ${ground - 16}h4v12h-4z" fill="${color.accent}"/><path d="M${x} ${ground - 12}h4v4h-4z" fill="#ffe08a"/>`;

/** One path for a set of "column,row" cells, merged into horizontal runs. */
function cellPath(cells, { x, y, size }) {
  let path = '';
  for (const cell of cells) {
    const [column, row] = cell.split(',').map(Number);
    if (cells.has(`${column - 1},${row}`)) continue;
    let length = 1;
    while (cells.has(`${column + length},${row}`)) length++;
    path += `M${x + column * size} ${y + row * size}h${length * size}v${size}h${-length * size}z`;
  }
  return path;
}

/** Cream letter lit from above, as [column, row, tone] cells. */
function letterCells(name) {
  const rows = letters[name];
  const filled = (x, y) => rows[y >> 1]?.[x >> 1] === '#';
  const corner = (x, y) => (!filled(x - 1, y) || !filled(x + 1, y)) && (!filled(x, y - 1) || !filled(x, y + 1));
  const solid = (x, y) => filled(x, y) && !corner(x, y);
  const tone = (x, y) => !solid(x, y - 1) ? '#ffffff' : !solid(x, y + 1) ? '#cdb894' : !solid(x, y + 2) ? '#e6d6b4' : '#fff5e3';
  const cells = [];
  for (let y = 0; y < rows.length * 2; y++) {
    for (let x = 0; x < rows[0].length * 2; x++) if (solid(x, y)) cells.push([x, y, tone(x, y)]);
  }
  return cells;
}

const titleSize = { columns: 80, rows: 20 };

/** The cells of "Dozun", keyed by "column,row", all on one baseline: the cream letters and Zuni apart. */
function titleCells() {
  const place = (glyph, column, height) => glyph.map(([x, y, tone]) => [`${column + x},${titleSize.rows - height + y}`, tone]);
  const placeLetter = (name, column) => place(letterCells(name), column, letters[name].length * 2);
  const zuniCells = zuniCurled.flatMap((row, y) => [...row].flatMap((tone, x) => tone === '.' ? [] : [[x, y, zuniTones[tone]]]));
  return {
    cream: new Map([...placeLetter('D', 0), ...[...'zun'].flatMap((name, index) => placeLetter(name, 34 + index * 16))]),
    zuni: new Map(place(zuniCells, 16, zuniCurled.length)),
  };
}

/** "Dozun" as a game title: dark outline, a two-cell extruded side, then the cream letters and Zuni. */
function brandTitle({ x, y, size }) {
  const { cream, zuni } = titleCells();
  const face = new Map([...cream, ...zuni]);
  const grow = (cells, columns, rows) => new Set([...cells].flatMap(cell => {
    const [column, row] = cell.split(',').map(Number);
    return columns.flatMap(dx => rows.map(dy => `${column + dx},${row + dy}`));
  }));
  const side = grow(face.keys(), [0], [0, 1, 2]);
  const outline = grow(side, [-1, 0, 1], [-1, 0, 1]);
  const at = { x, y, size };
  const tones = Map.groupBy(face.keys(), cell => face.get(cell));
  return {
    box: { x, y, width: titleSize.columns * size, height: titleSize.rows * size },
    // The shine skips Zuni: a white sweep would wipe the fox out.
    shine: cellPath(new Set(cream.keys()), at),
    body: `<path d="${cellPath(outline, at)}" fill="#120c14"/><path d="${cellPath(side, at)}" fill="#7a3a1c"/>`
      + [...tones].map(([tone, cells]) => `<path d="${cellPath(new Set(cells), at)}" fill="${tone}"/>`).join(''),
  };
}

function header({ width, height, soil, seed, starCount, quiet, moonAt, pines, flowers, left, brand, handle, role, fox }) {
  const ground = height - soil;
  const random = seededRandom(seed);
  const scene = [
    sky(width, height, ground),
    stars(random, { width, ground, count: starCount, quiet }),
    moon(moonAt),
    hill(width, height, { base: ground - 46, broad: 20, fine: 7, phase: 1.1, fill: '#262b45' }),
    hill(width, height, { base: ground - 20, broad: 14, fine: 5, phase: 3.4, fill: '#1b2b36' }),
    pines.map(([x, rows]) => pine(x, ground, rows)).join(''),
    meadow(random, width, height, ground),
    flowers.map(x => flower(x, ground)).join(''),
  ].join('');

  const title = brandTitle(brand);
  const { box } = title;
  const shimmerWidth = Math.round(box.width * .3);
  const shimmerTravel = box.width + shimmerWidth;

  return svg({
    width, height,
    title: 'Dozun — Back-end developer',
    desc: 'Zuni, an orange pixel fox, on a grassy hill under the moon.',
    defs: `${panelClip('card', width, height)}
    <clipPath id="fox"><rect width="80" height="80"/></clipPath>
    <clipPath id="title-letters"><path d="${title.shine}"/></clipPath>
    <linearGradient id="name-shine" x1="0" y1="0" x2="1" y2=".2">
      <stop offset="0" stop-color="#f5b887" stop-opacity="0"/>
      <stop offset=".32" stop-color="#f5b887" stop-opacity=".35"/>
      <stop offset=".5" stop-color="#ffffff"/>
      <stop offset=".68" stop-color="#fff4df" stop-opacity=".5"/>
      <stop offset="1" stop-color="#fff4df" stop-opacity="0"/>
    </linearGradient>`,
    style: `
    .frames { image-rendering: pixelated; animation: idle 4.8s steps(${frameCount}, end) infinite; }
    .name-shimmer { opacity: 0; animation: name-shimmer 6s ease-in-out infinite; }
    @keyframes idle { to { transform: translateX(-${sheetWidth}px); } }
    @keyframes name-shimmer {
      0%, 12% { transform: translateX(0); opacity: 0; }
      16% { opacity: 1; }
      42% { transform: translateX(${shimmerTravel}px); opacity: 1; }
      46%, 100% { transform: translateX(${shimmerTravel}px); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .frames, .name-shimmer { animation: none; }
      .name-shimmer { display: none; }
    }
  `,
    body: `<g clip-path="url(#card)">
<g shape-rendering="crispEdges">${scene}</g>
<g shape-rendering="crispEdges">${rect(fox.x + 22 * fox.scale, ground, 40 * fox.scale, U, '#3f6f3f')}</g>
<g transform="translate(${fox.x} ${ground - 78 * fox.scale}) scale(${fox.scale})"><g clip-path="url(#fox)"><image class="frames" width="${sheetWidth}" height="80" href="${sprite}"/></g></g>
${text(left, handle.y, '@iamdwn', handle.size, '#a9b4c6', mono)}
<g shape-rendering="crispEdges">${title.body}</g>
<g clip-path="url(#title-letters)" aria-hidden="true"><rect class="name-shimmer" x="${box.x - shimmerWidth}" y="${box.y}" width="${shimmerWidth}" height="${box.height}" fill="url(#name-shine)"/></g>
${text(left, role.y, 'Back-end developer', role.size, '#e3e8f0', mono)}
</g>
<path d="${pixelBox(1, 1, width - 2, height - 2)}" fill="none" stroke="${color.line}" stroke-width="2"/>`,
  });
}

await writeFile(new URL('fox-header.svg', assets), header({
  width: 1000, height: 340, soil: 52, seed: 7, starCount: 80, quiet: { right: 540, top: 34 },
  moonAt: { x: 596, y: 62, radius: 7 },
  pines: [[566, 16], [604, 11], [964, 18], [932, 11], [16, 10]], flowers: [96, 300, 452, 540],
  left: 40, brand: { x: 40, y: 70, size: 6 },
  handle: { y: 52, size: 17 }, role: { y: 240, size: 23 },
  fox: { x: 652, scale: 4 },
}));
await writeFile(new URL('fox-header-mobile.svg', assets), header({
  width: 640, height: 300, soil: 44, seed: 41, starCount: 46, quiet: { right: 360, top: 26 },
  moonAt: { x: 590, y: 44, radius: 5 },
  pines: [[22, 13], [52, 9], [330, 10]], flowers: [120, 250, 306],
  left: 26, brand: { x: 26, y: 60, size: 4 },
  handle: { y: 46, size: 20 }, role: { y: 190, size: 25 },
  fox: { x: 378, scale: 3 },
}));
console.log('Built profile headers.');
