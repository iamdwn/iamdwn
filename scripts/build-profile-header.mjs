import { writeFile } from 'node:fs/promises';
import { loadFoxSprite } from './fox-sprite.mjs';
import { assets, color, dataUri, panelClip, pixelBox, svg, text } from './pixel.mjs';

const sprite = await loadFoxSprite();
const logo = await dataUri('brand/Dozun-orbit.svg', 'image/svg+xml');
const wordmark = await dataUri('brand/Dozun-original-wordmark-light.svg', 'image/svg+xml');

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

function header({ width, height, soil, seed, starCount, quiet, moonAt, pines, flowers, brand, handle, role, fox }) {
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

  const nameX = brand.x + 44 * brand.scale;
  const nameY = brand.y - 2 * brand.scale;
  const nameWidth = 116 * brand.scale;
  const nameHeight = 32 * brand.scale;
  const nameBox = `x="${nameX}" y="${nameY}" width="${nameWidth}" height="${nameHeight}"`;
  const shimmerWidth = 44 * brand.scale;
  const shimmerTravel = nameWidth + shimmerWidth;

  return svg({
    width, height,
    title: 'Dozun — Back-end developer',
    desc: 'Zuni, an orange pixel fox, on a grassy hill under the moon.',
    defs: `${panelClip('card', width, height)}
    <clipPath id="fox"><rect width="80" height="80"/></clipPath>
    <image id="brand-name" ${nameBox} href="${wordmark}"/>
    <mask id="name-mask" ${nameBox} maskUnits="userSpaceOnUse" style="mask-type:alpha"><use href="#brand-name"/></mask>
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
${text(brand.x, handle.y, '@iamdwn', handle.size, '#a9b4c6', mono)}
<image x="${brand.x}" y="${brand.y}" width="${32 * brand.scale}" height="${28 * brand.scale}" href="${logo}"/>
<use href="#brand-name"/>
<g mask="url(#name-mask)" aria-hidden="true"><rect class="name-shimmer" x="${nameX - shimmerWidth}" y="${nameY}" width="${shimmerWidth}" height="${nameHeight}" fill="url(#name-shine)"/></g>
${text(brand.x, role.y, 'Back-end developer', role.size, '#e3e8f0', mono)}
</g>
<path d="${pixelBox(1, 1, width - 2, height - 2)}" fill="none" stroke="${color.line}" stroke-width="2"/>`,
  });
}

await writeFile(new URL('fox-header.svg', assets), header({
  width: 1000, height: 340, soil: 52, seed: 7, starCount: 80, quiet: { right: 540, top: 34 },
  moonAt: { x: 596, y: 62, radius: 7 },
  pines: [[566, 16], [604, 11], [964, 18], [932, 11], [16, 10]], flowers: [96, 300, 452, 540],
  brand: { x: 40, y: 96, scale: 3 }, handle: { y: 52, size: 17 }, role: { y: 226, size: 23 },
  fox: { x: 664, scale: 3.5 },
}));
await writeFile(new URL('fox-header-mobile.svg', assets), header({
  width: 640, height: 300, soil: 44, seed: 41, starCount: 46, quiet: { right: 360, top: 26 },
  moonAt: { x: 590, y: 44, radius: 5 },
  pines: [[22, 13], [52, 9], [330, 10]], flowers: [120, 250, 306],
  brand: { x: 26, y: 88, scale: 2 }, handle: { y: 46, size: 20 }, role: { y: 188, size: 25 },
  fox: { x: 378, scale: 3 },
}));
console.log('Built profile headers.');
