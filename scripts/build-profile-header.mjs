import { readFile, writeFile } from 'node:fs/promises';
import { loadFoxSprite } from './fox-sprite.mjs';
import { assets, color, panelClip, pixelBox, svg, text } from './pixel.mjs';

const sprite = await loadFoxSprite();
// The orbital D of ZuniOS doubles as the first letter of the title.
const orbitalD = [...(await readFile(new URL('zunios-logo.svg', assets), 'utf8')).matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"/g)]
  .map(match => match.slice(1).map(Number));
const letters = {
  o: ['.#####.', '#######', '##...##', '##...##', '##...##', '#######', '.#####.'],
  z: ['#######', '#######', '...###.', '..###..', '.###...', '#######', '#######'],
  u: ['##...##', '##...##', '##...##', '##...##', '##...##', '#######', '.######'],
  n: ['######.', '#######', '##...##', '##...##', '##...##', '##...##', '##...##'],
};
// [column, row, width, height] runs, eight columns per letter.
const ozun = [...'ozun'].flatMap((letter, index) => letters[letter].flatMap((row, y) =>
  [...row.matchAll(/#+/g)].map(run => [index * 8 + run.index, y, run[0].length, 1])));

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

const runPath = (runs, x, y, size) =>
  runs.map(([column, row, w, h]) => `M${x + column * size} ${y + row * size}h${w * size}v${h * size}h${-w * size}z`).join('');

/** "Dozun" as an arcade title: outline, extruded side, then a face that warms towards the bottom. */
function brandTitle({ x, y, markSize, letterSize, gap, lift, depth, outline }) {
  const lettersX = x + 30 * markSize + gap;
  const lettersY = y + 28 * markSize - 7 * letterSize - lift;
  const shape = (dx, dy) => runPath(orbitalD, x + dx, y + dy, markSize) + runPath(ozun, lettersX + dx, lettersY + dy, letterSize);
  const around = [-outline, 0, outline].flatMap(dx => [-outline, 0, depth, depth + outline].map(dy => shape(dx, dy))).join('');
  const markTone = row => row < 11 ? '#fff5e3' : row < 16 ? '#ffd9a0' : row < 21 ? '#ffab5e' : color.accent;
  const letterTone = ['#fff5e3', '#fff5e3', '#ffe6bd', '#ffd9a0', '#ffc27c', '#ffab5e', '#f98f48'];
  const tones = new Map();
  const add = (tone, path) => tones.set(tone, (tones.get(tone) ?? '') + path);
  for (const run of orbitalD) add(markTone(run[1]), runPath([run], x, y, markSize));
  for (const run of ozun) add(letterTone[run[1]], runPath([run], lettersX, lettersY, letterSize));
  return {
    box: { x, y, width: lettersX + 31 * letterSize - x, height: 32 * markSize },
    face: shape(0, 0),
    body: `<path d="${around}" fill="#1c0e08"/><path d="${shape(0, depth / 2)}${shape(0, depth)}" fill="#8a3c17"/>`
      + [...tones].map(([tone, path]) => `<path d="${path}" fill="${tone}"/>`).join(''),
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
    <clipPath id="title-face"><path d="${title.face}"/></clipPath>
    <linearGradient id="name-shine" x1="0" y1="0" x2="1" y2=".2">
      <stop offset="0" stop-color="#f5b887" stop-opacity="0"/>
      <stop offset=".32" stop-color="#f5b887" stop-opacity=".35"/>
      <stop offset=".5" stop-color="#ffffff"/>
      <stop offset=".68" stop-color="#fff4df" stop-opacity=".5"/>
      <stop offset="1" stop-color="#fff4df" stop-opacity="0"/>
    </linearGradient>`,
    style: `
    .frames { image-rendering: pixelated; animation: idle 1.6s steps(8, end) infinite; }
    .name-shimmer { opacity: 0; animation: name-shimmer 6s ease-in-out infinite; }
    @keyframes idle { to { transform: translateX(-640px); } }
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
<g transform="translate(${fox.x} ${ground - 79 * fox.scale + 2}) scale(${fox.scale})"><g clip-path="url(#fox)"><image class="frames" width="640" height="80" href="${sprite}"/></g></g>
${text(left, handle.y, '@iamdwn', handle.size, '#a9b4c6', mono)}
<g shape-rendering="crispEdges">${title.body}</g>
<g clip-path="url(#title-face)" aria-hidden="true"><rect class="name-shimmer" x="${box.x - shimmerWidth}" y="${box.y}" width="${shimmerWidth}" height="${box.height}" fill="url(#name-shine)"/></g>
${text(left, role.y, 'Back-end developer', role.size, '#e3e8f0', mono)}
</g>
<path d="${pixelBox(1, 1, width - 2, height - 2)}" fill="none" stroke="${color.line}" stroke-width="2"/>`,
  });
}

await writeFile(new URL('fox-header.svg', assets), header({
  width: 1000, height: 340, soil: 52, seed: 7, starCount: 80, quiet: { right: 540, top: 34 },
  moonAt: { x: 596, y: 62, radius: 7 },
  pines: [[566, 16], [604, 11], [964, 18], [932, 11], [16, 10]], flowers: [96, 300, 452, 540],
  left: 40, brand: { x: 28, y: 58, markSize: 5, letterSize: 10, gap: 6, lift: 12, depth: 10, outline: 5 },
  handle: { y: 52, size: 17 }, role: { y: 240, size: 23 },
  fox: { x: 664, scale: 3.5 },
}));
await writeFile(new URL('fox-header-mobile.svg', assets), header({
  width: 640, height: 300, soil: 44, seed: 41, starCount: 46, quiet: { right: 360, top: 26 },
  moonAt: { x: 590, y: 44, radius: 5 },
  pines: [[22, 13], [52, 9], [330, 10]], flowers: [120, 250, 306],
  left: 26, brand: { x: 16, y: 54, markSize: 3.5, letterSize: 7, gap: 4, lift: 8, depth: 7, outline: 4 },
  handle: { y: 46, size: 20 }, role: { y: 190, size: 25 },
  fox: { x: 378, scale: 3 },
}));
console.log('Built profile headers.');
