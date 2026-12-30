import { readFile } from 'node:fs/promises';

export const assets = new URL('../assets/', import.meta.url);

export const color = {
  card: '#12171e', tile: '#1a212b', line: '#2a333f',
  strong: '#edf1f5', body: '#c3cbd5', label: '#b2bdca', muted: '#9aa7b7', faint: '#8b949e',
  accent: '#f47b39', accentSoft: '#f5b887',
};

// The corner step and the border width shared by every card, button and tile.
const STEP = 4;
const BORDER = 2;

export async function dataUri(file, type) {
  return `data:${type};base64,${(await readFile(new URL(file, assets))).toString('base64')}`;
}

export const escapeXml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
export const text = (x, y, label, size, fill, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${escapeXml(label)}</text>`;

/** Outline of a box whose corners step in twice, like a sprite. */
export function pixelBox(x, y, w, h) {
  const s = STEP;
  return `M${x + 2 * s} ${y}H${x + w - 2 * s}V${y + s}H${x + w - s}V${y + 2 * s}H${x + w}V${y + h - 2 * s}H${x + w - s}V${y + h - s}H${x + w - 2 * s}V${y + h}H${x + 2 * s}V${y + h - s}H${x + s}V${y + h - 2 * s}H${x}V${y + 2 * s}H${x + s}V${y + s}H${x + 2 * s}Z`;
}

export function panel(x, y, w, h, fill = color.card, stroke = color.line) {
  const inset = BORDER / 2;
  return `<path d="${pixelBox(x + inset, y + inset, w - BORDER, h - BORDER)}" fill="${fill}" stroke="${stroke}" stroke-width="${BORDER}"/>`;
}

/** Clips artwork that bleeds to the card edge, leaving the border visible. */
export function panelClip(id, w, h) {
  return `<clipPath id="${id}"><path d="${pixelBox(BORDER, BORDER, w - 2 * BORDER, h - 2 * BORDER)}"/></clipPath>`;
}

export function svg({ width, height, title, desc = '', defs = '', style = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title${desc ? ' desc' : ''}" font-family="Arial,Helvetica,sans-serif">
<title id="title">${escapeXml(title)}</title>
${desc ? `<desc id="desc">${escapeXml(desc)}</desc>\n` : ''}${defs ? `<defs>${defs}</defs>\n` : ''}${style ? `<style>${style}</style>\n` : ''}${body}
</svg>\n`;
}
