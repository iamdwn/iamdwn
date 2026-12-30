import { color, panel, text } from './pixel.mjs';

// Pixel scenes for the project cards. Scenes sit on a 4px grid; every function returns SVG markup.
const U = 4;
const mono = 'font-family="Consolas,\'Courier New\',monospace"';
const snap = value => Math.round(value / U) * U;
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;

/** Draws rows of characters as square pixels; `palette` maps a character to its colour, others stay clear. */
export function sprite(rows, palette, x, y, size, flip = false) {
  const pixels = rows.flatMap((row, j) => [...row].map((char, i) =>
    palette[char] ? rect(i * size, j * size, size, size, palette[char]) : '')).join('');
  return `<g shape-rendering="crispEdges" transform="translate(${flip ? x + rows[0].length * size : x} ${y})${flip ? ' scale(-1 1)' : ''}">${pixels}</g>`;
}

const HEN = [
  '.......RR...', '......RRR...', '......WWWW..', 'W.....WWKWY.', 'WW....WWWWYY', 'WWW...WWWR..', 'WWWWWWWWWR..',
  'WWWSSSWWWW..', '.WWWSSSWWW..', '.WWWWWWWWW..', '..WWWWWWW...', '....O..O....', '....O..O....', '...OO.OO....',
];
const CHICK = ['.YYY..', 'YYKYO.', 'YYYY..', 'YYYY..', '.O.O..'];
const SHIRT = ['.TTT..TTT.', 'TTTTTTTTTT', 'TTTTTTTTTT', 'TDTTTTTTDT', '..TTTTTT..', '..TTTTTT..', '..TTTTTT..', '..DDDDDD..'];
const LEAF = ['....G', '..GGG', '.GGGD', 'GGGD.', 'GGD..', 'D....'];
const CROSS = ['X...X', '.X.X.', '..X..', '.X.X.', 'X...X'];
const NOUGHT = ['.OOO.', 'O...O', 'O...O', 'O...O', '.OOO.'];
// Bọ as a robot dog, because "Bọ Chán" is "Bạn Chó" (dog friend) with its sounds swapped. Floppy ears keep it apart from Zuni the fox.
// A bone for an antenna, a visor for eyes, a collar with a tag. The first 18 rows are the head.
const ROBOT = [
  '......WW....WW......', '......WWWWWWWW......', '......WW.GG.WW......', '.........GG.........', '....OOOOOWWOOOOO....',
  '..BBOOOOOWWOOOOOBB..', '.BBBOOOOOWWOOOOOBBB.', '.BBBOKKKKKKKKKKOBBB.', 'BBBBKKKKKKKKKKKKBBBB', 'BBBBKKCCKKKKCCKKBBBB',
  'BBBBKKCCKKKKCCKKBBBB', 'BBBBOKKKWWWWKKKOBBBB', 'BBB.OOKWNNNNWKOO.BBB', '.BB.OOWWNNNNWWOO.BB.', '.....WWWWNNWWWW.....',
  '.....WWWWWWWWWW.....', '......WWTTTTWW......', '.......WTTTTW.......', '.....RRRRYYRRRR.....', '....LLLLLYYLLLLL.L..',
  '...LLLLLLLLLLLLL.LL.', '..LLLLLWWWWWWLLLLLL.', '..LLGLLWWWWWWLLGLL..', '..LLGLLGGWWGGLLGLL..', '..DDDDDD.GG.DDDDDD..',
];
const henWhite = { R: '#d8432f', W: '#fff5e3', S: '#e2cda8', K: '#241416', Y: '#f2a33a', O: '#e08a2e' };
const henBrown = { ...henWhite, W: '#c8713f', S: '#9a4d2a' };
const chickYellow = { Y: '#ffd257', K: '#241416', O: '#e08a2e' };
const marks = { X: color.accent, O: '#7cc4e8' };
const robotColors = {
  W: '#fff5e3', G: '#7b8694', O: '#f0a04b', B: '#a9622c', K: '#101a26', C: '#74e0f0', N: '#1a1210', T: '#f2788c', R: '#d9592a', Y: '#ffd257', L: '#c9d2dc', D: '#5a6776',
};

function sky(width, ground, height, bands) {
  return bands.map((fill, index) => rect(0, snap(ground * index / bands.length), width, height, fill)).join('');
}
function stars(width, fill, opacity) {
  const spots = [[40, 16], [120, 36], [196, 12], [300, 28], [372, 16], [420, 44], [520, 20], [600, 36], [72, 60], [250, 52]];
  return spots.filter(([x]) => x < width).map(([x, y]) => rect(x, y, U, U, fill, ` opacity="${opacity}"`)).join('');
}
function hill(width, height, base, swell, phase, fill) {
  let path = `M0 ${height}`;
  for (let x = 0; x <= width; x += 8) path += `V${snap(base - swell * Math.sin(x / 90 + phase))}H${x + 8}`;
  return `<path d="${path}V${height}Z" fill="${fill}"/>`;
}

/** CFMS: a chicken farm at dawn. */
export function farm(width, height, center) {
  const ground = height - 44;
  let out = sky(width, ground, height, ['#2a2947', '#4a3358', '#7d4259', '#b85a50', '#e58a55', '#f6bd76']) + stars(width, '#ffe9c4', .7);
  const sunX = snap(center - 100);
  for (let row = -9; row <= 0; row++) {
    const half = Math.floor(Math.sqrt(88.2 - row * row));
    out += rect(sunX - half * U, ground - 24 + row * U, (2 * half + 1) * U, U, '#ffe6a6');
  }
  out += hill(width, height, ground - 22, 12, .6, '#6b4458') + hill(width, height, ground - 8, 8, 2.8, '#3f4a3c');

  const barn = { w: 128, h: 72 };
  const x = center - barn.w / 2;
  const y = ground - barn.h;
  out += rect(x, y, barn.w, barn.h, '#a8402f');
  for (let i = 16; i < barn.w; i += 16) out += rect(x + i, y, U, barn.h, '#8c3326');
  for (let i = 0; i < 11; i++) {
    const roof = 64 + i * 10 - (i * 10) % 8;
    out += rect(center - roof / 2, y - 44 + i * U, roof, U, i % 3 ? '#4d3a39' : '#6d5550');
  }
  out += rect(x - 4, y, barn.w + 8, U, '#ecd9bd')
    + rect(x + 16, y + 28, 32, 44, '#ecd9bd') + rect(x + 20, y + 32, 24, 40, '#2b1d17')
    + rect(x + 76, y + 20, 32, 28, '#ecd9bd') + rect(x + 80, y + 24, 24, 20, '#ffd27a') + rect(x + 90, y + 24, U, 20, '#ecd9bd');

  out += rect(0, ground, width, height, '#3a2a22') + rect(0, ground, width, 16, '#4b7a3c') + rect(0, ground, width, U, '#8ab658');
  for (let i = 0; i < width; i += 8) {
    if ((i * 37) % 5 < 2) out += rect(i, ground + 16, 8, U, '#4b7a3c');
    if ((i * 53) % 7 === 1) out += rect(i, ground - U, U, U, '#8ab658');
    if ((i * 29) % 11 === 3) out += rect(i, ground + 28, 8, U, '#523c30');
  }
  for (let post = x + barn.w + 12; post < width + 8; post += 28) {
    out += rect(post, ground - 32, 8, 32, '#ead8b2') + rect(post, ground - 32, U, 32, '#fff0cf')
      + rect(post + 8, ground - 24, 20, U, '#c9a877') + rect(post + 8, ground - 12, 20, U, '#c9a877');
  }
  return out
    + sprite(HEN, henWhite, center - 142, ground - 52, 4)
    + sprite(CHICK, chickYellow, center - 84, ground - 16, 4)
    + sprite(HEN, henBrown, center + 82, ground - 52, 4, true)
    + sprite(HEN, henBrown, center - 20, y - 86, 3);
}

/** Eco Clothes: a shop on a green street. */
export function shop(width, height, center) {
  const ground = height - 40;
  let out = sky(width, ground, height, ['#1d3440', '#27504f', '#3b7462', '#76a274', '#c3cf93']) + stars(width, '#eaf5d0', .5);
  for (const [x, w, h, fill] of [[0, 84, 92, '#24463f'], [84, 60, 128, '#1f3d39'], [width - 96, 100, 116, '#24463f'], [300, 60, 148, '#1f3d39'], [380, 60, 100, '#24463f']]) {
    out += rect(x, ground - h, w, h, fill);
    for (let i = 12; i < w - 12; i += 20) {
      for (let j = 16; j < h - 16; j += 24) if ((i * 7 + j * 3 + x) % 5 < 2) out += rect(x + i, ground - h + j, 8, 8, '#e9d78f', ' opacity=".55"');
    }
  }
  const store = { w: 208, h: 132 };
  const x = center - store.w / 2;
  const y = ground - store.h;
  out += rect(x, y, store.w, store.h, '#e7dcc0') + rect(x, y, store.w, 8, '#f8f0da') + rect(x, ground - 16, store.w, 16, '#b9a981')
    + rect(x + 12, y + 14, store.w - 24, 24, '#2c5c43');
  for (let i = 0; i < 14; i++) {
    const fill = i % 2 ? '#fff5e3' : '#3f9a63';
    out += rect(x - 8 + i * 16, y + 44, 16, 20, fill) + rect(x - 4 + i * 16, y + 64, 8, U, fill);
  }
  out += rect(x + 12, y + 68, 116, 48, '#2c5c43') + rect(x + 16, y + 72, 108, 40, '#ffe7ad')
    + sprite(SHIRT, { T: '#3f9a63', D: '#2c7349' }, x + 22, y + 76, 4) + sprite(SHIRT, { T: color.accent, D: '#c25a22' }, x + 76, y + 76, 4)
    + rect(x + 144, y + 68, 44, 64, '#2c5c43') + rect(x + 150, y + 74, 32, 32, '#a8d5c0') + rect(x + 176, y + 110, U, 8, '#ffd27a')
    + rect(0, ground, width, height, '#474c55') + rect(0, ground, width, 8, '#8d929b') + rect(0, ground + 8, width, U, '#5d626c');
  for (let i = 20; i < width; i += 56) out += rect(i, ground + 12, U, 32, '#3c4049');
  for (const pot of [x - 32, x + store.w + 8]) {
    out += rect(pot, ground - 20, 24, 20, '#b8654a') + rect(pot - 2, ground - 24, 28, U, '#d98260')
      + sprite(LEAF, { G: '#5fb36f', D: '#357a4a' }, pot + 6, ground - 46, 4) + sprite(LEAF, { G: '#4a9a5c', D: '#2f6a42' }, pot - 2, ground - 46, 4, true);
  }
  return out + text(center, y + 31, 'ECO CLOTHES', 16, '#fff5e3', `${mono} font-weight="700" text-anchor="middle" letter-spacing="1.5"`);
}

/** Caro 3x3: the winning board on an old monitor. */
export function arcade(width, height, center) {
  const ground = height - 48;
  let out = sky(width, ground, height, ['#150f2a', '#1c1438', '#251a49', '#33215c']) + stars(width, '#b79cf0', .5)
    + rect(0, ground, width, height, '#1a1233') + rect(0, ground, width, U, '#8a5fd8');
  for (let i = -16; i < 16; i++) out += `<path d="M${center + i * 24} ${ground + 4}L${center + i * 60} ${height}" stroke="#4a3488" stroke-width="2"/>`;
  out += rect(0, ground + 20, width, 2, '#4a3488');

  const w = 212;
  const h = 168;
  const x = center - w / 2;
  const y = ground - h - 4;
  out += rect(x + 8, y, w - 16, h, '#d3c8ae') + rect(x, y + 8, w, h - 16, '#d3c8ae') + rect(x, y + h - 24, w, 16, '#b3a688')
    + rect(x + 16, y + 12, w - 32, 124, '#2a2f2c') + rect(x + 24, y + 18, w - 48, 112, '#0b1713')
    + rect(x + w - 40, y + h - 20, 8, 8, '#8ab658') + rect(center - 44, ground - 4, 88, 8, '#8f8469');
  const left = center - 53;
  const top = y + 21;
  for (const i of [34, 70]) out += rect(left + i, top, 2, 106, '#3f8a63') + rect(left, top + i, 106, 2, '#3f8a63');
  ['X.O', 'OX.', '.OX'].forEach((row, r) => [...row].forEach((mark, c) => {
    if (mark !== '.') out += sprite(mark === 'X' ? CROSS : NOUGHT, marks, left + c * 36 + 7, top + r * 36 + 7, 4);
  }));
  for (let i = 0; i < 27; i++) out += rect(left + i * 4, top + i * 4, 4, 4, '#ffd27a', ' opacity=".55"');
  return out;
}

/** Bọ Chán: the robot dog sitting next to its chat window. */
export function robotDesk(width, height, center) {
  const ground = height - 40;
  let out = sky(width, ground, height, ['#10263f', '#153352', '#1b4466', '#23587c']);
  for (let y = 14; y < ground; y += 28) for (let x = 14; x < width; x += 28) out += rect(x, y, U, U, '#74e0f0', ' opacity=".16"');
  out += rect(0, ground, width, height, '#16283a') + rect(0, ground, width, U, '#4fa8c4') + rect(0, ground + 16, width, U, '#0f1d2b');
  out += rect(center - 72, ground - 8, 144, 8, '#2c4a63') + rect(center - 72, ground - 8, 144, U, '#74e0f0', ' opacity=".6"');
  return out + sprite(ROBOT, robotColors, center - 60, ground - 158, 6);
}

/** Bọ's sprite for the chat page: the whole dog, or just the face without its antenna. */
export const robot = { full: ROBOT, face: ROBOT.slice(3, 18), colors: robotColors };

export const badges = {
  hen: { width: 48, draw: (x, y) => sprite(HEN, henWhite, x, y + 1, 4) },
  shirt: { width: 50, draw: (x, y) => sprite(SHIRT, { T: '#4aa86c', D: '#2f7a4a' }, x, y + 9, 5) + sprite(LEAF, { G: '#d8f0b0', D: '#a9d07a' }, x + 18, y + 22, 3) },
  board: {
    width: 51,
    draw: (x, y) => [16, 33].map(i => rect(x + i, y + 5, 2, 50, '#5a6776') + rect(x, y + 5 + i, 51, 2, '#5a6776')).join('')
      + [[CROSS, 0, 0], [NOUGHT, 2, 0], [CROSS, 1, 1], [NOUGHT, 0, 2], [CROSS, 2, 2]].map(([mark, c, r]) => sprite(mark, marks, x + 2 + c * 17.25, y + 7 + r * 17.25, 2.4)).join(''),
  },
  robot: { width: 60, draw: (x, y) => sprite(ROBOT.slice(0, 18), robotColors, x, y + 1, 3) },
};

const verbColors = { GET: '#8ab658', POST: color.accent, PUT: '#5db0df' };

/** A console window. A line is plain text, `{ verb, path }` for an API call, or `{ label, fill }`. */
export function terminal({ x, y, width, size, lines, foot }) {
  const step = size * 1.6;
  const pad = size * .9;
  const head = size * 1.35;
  const baseline = index => y + head + step * (index + 1) - 2;
  const height = head + step * (lines.length + (foot ? 1 : 0)) + pad * .9;
  const lights = ['#d8432f', '#f2a33a', '#8ab658'].map((fill, i) => rect(x + 14 + i * 12, y + head / 2 + 1, 6, 6, fill)).join('');
  const body = lines.map((line, i) => line.verb
    ? `<text x="${x + pad}" y="${baseline(i)}" font-size="${size}" ${mono} fill="#dfe6ee"><tspan fill="${verbColors[line.verb]}" font-weight="700">${line.verb}</tspan> ${line.path}</text>`
      + text(x + width - pad, baseline(i), '200', size, '#8ab658', `${mono} text-anchor="end"`)
    : text(x + pad, baseline(i), line.label ?? line, size, line.fill ?? '#dfe6ee', mono)).join('');
  return panel(x, y, width, height, '#0b1016', '#4a5665') + rect(x + 9, y + 8, width - 18, head - 8, '#1a212b') + lights + body
    + (foot ? text(x + pad, baseline(lines.length), foot, size, color.faint, mono) : '');
}

/** A till receipt listing the services behind the gateway. */
export function receipt({ x, y, width, size, title, lines, foot }) {
  const step = size * 1.55;
  const pad = 16;
  const top = y + size * 2.6;
  const height = size * 2.6 + step * (lines.length + 1) + 10;
  const teeth = Math.round(width / 16);
  const tooth = width / teeth / 2;
  const edge = `M${x} ${y}H${x + width}V${y + height}${`h${-tooth}v6h${-tooth}v-6`.repeat(teeth)}Z`;
  return `<path d="${edge}" fill="#fff5e3" stroke="#2b1d17" stroke-width="2"/>`
    + text(x + width / 2, y + size * 1.75, title, size * 1.05, '#2b1d17', `${mono} font-weight="700" text-anchor="middle"`)
    + `<path d="M${x + pad} ${y + size * 2.4}H${x + width - pad}" stroke="#2b1d17" stroke-width="2" stroke-dasharray="4 4"/>`
    + lines.map((line, i) => text(x + pad, top + step * (i + 1) - 3, line, size, '#4a3428', mono)
      + text(x + width - pad, top + step * (i + 1) - 3, 'OK', size, '#2f7a4a', `${mono} font-weight="700" text-anchor="end"`)).join('')
    + text(x + pad, top + step * (lines.length + 1) - 1, foot, size, '#a3401a', `${mono} font-weight="700"`);
}

/** Bọ's chat window: greeting, reply, typing dots and the message box. */
export function chatWindow({ x, y, width, height, size }) {
  const head = size * 2.7;
  const row = size * 2;
  const gap = (height - head - row * 4 - 14) / 4;
  const rowY = index => y + head + gap + index * (row + gap);
  const face = (left, top, scale) => sprite(ROBOT.slice(3, 18), robotColors, left, top, scale);
  const bubble = (left, top, w, fill, ink, label) => panel(left, top, w, row, fill, '#2b1d17')
    + (label ? text(left + w / 2, top + row / 2 + size * .35, label, size, ink, 'font-weight="700" text-anchor="middle"') : '');
  const faceScale = row / 18;
  const talkX = x + 14 + 20 * faceScale + 8;
  const dots = [-1, 0, 1].map((step, i) =>
    `<rect class="dot" x="${talkX + size * 2 + step * size * .95 - 3.5}" y="${rowY(2) + row / 2 - 3.5}" width="7" height="7" fill="#2b1d17" style="animation-delay:${i * .2}s"/>`).join('');
  const boxY = y + height - row - 14;
  const send = row - 12;
  const sendX = x + width - 22 - send;
  return panel(x, y, width, height, '#1a2533', '#6b7c90')
    + rect(x + 8, y + 8, width - 16, head - 10, '#26364a')
    + face(x + 14, y + 8 + (head - 10 - 15 * size * .11) / 2, size * .11)
    + text(x + 20 + 20 * size * .11, y + 8 + (head - 10) / 2 + size * .36, 'Bọ Chán', size * 1.06, color.strong, 'font-weight="700"')
    + rect(x + width - 26, y + 8 + (head - 10) / 2 - 4, 8, 8, '#7fd069')
    + face(x + 14, rowY(0) + 2, faceScale) + bubble(talkX, rowY(0), size * 10.8, '#fff5e3', '#2b1d17', 'Drop by. Say hello.')
    + bubble(x + width - 14 - size * 6.4, rowY(1), size * 6.4, color.accent, '#241109', 'Hello Bọ!')
    + face(x + 14, rowY(2) + 2, faceScale) + bubble(talkX, rowY(2), size * 4, '#fff5e3', '#2b1d17') + dots
    + panel(x + 12, boxY, width - 24, row, '#101822', '#40516a')
    + text(x + 24, boxY + row / 2 + size * .35, 'Message Bọ Chán…', size * .95, '#8696a8')
    + rect(sendX, boxY + 6, send, send, color.accent)
    + sprite(['..A..', '.AAA.', 'AAAAA', '..A..', '..A..'], { A: '#241109' }, sendX + send * .2, boxY + 6 + send * .2, send * .12);
}
export const typingStyle = `
    .dot { animation: typing 1.2s steps(1, end) infinite; }
    @keyframes typing { 0%, 100% { opacity: 1; } 25%, 75% { opacity: .3; } }
    @media (prefers-reduced-motion: reduce) { .dot { animation: none; } }
  `;
