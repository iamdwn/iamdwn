import { readFile, writeFile } from 'node:fs/promises';
import { assets, color, dataUri, panel, panelClip, svg, text } from './pixel.mjs';

const stackGroups = {
  Languages: [['csharp', 'C#'], ['java', 'Java'], ['typescript', 'TypeScript'], ['javascript', 'JavaScript'], ['c', 'C']],
  Tools: [['docker', 'Docker'], ['git', 'Git'], ['linux', 'Linux'], ['githubactions', 'Actions', 'GitHub Actions']],
  Data: [
    ['microsoftsqlserver', 'SQL Server'], ['postgresql', 'PostgreSQL'], ['mysql', 'MySQL'], ['oracle', 'Oracle'],
    ['mariadb', 'MariaDB'], ['mongodb', 'MongoDB'], ['apachehive', 'Apache Hive'],
  ],
};
const icons = new Map(await Promise.all(Object.values(stackGroups).flat().map(async ([id]) => {
  let source = await readFile(new URL(`tech/${id}.svg`, assets), 'utf8');
  if (id === 'mysql') source = source.replaceAll('#00618A', '#73bdd5');
  if (id === 'microsoftsqlserver') source = source.replaceAll('#ee352c', '#f08b7e');
  if (id === 'java') source = source.replaceAll('#0074BD', '#5db0df');
  if (id === 'oracle') source = source.replace('0 0 128 128', '0 50.5 27 27');
  if (id === 'mariadb') source = source.replaceAll('#003545', '#82b8c4');
  if (id === 'apachehive') source = source.replace('<path ', '<path fill="#f3d858" ');
  return [id, `data:image/svg+xml;base64,${Buffer.from(source).toString('base64')}`];
})));

const projects = {
  zunios: {
    name: 'ZuniOS',
    line: 'OS-style portfolio',
    tech: ['Next.js · TypeScript · Tailwind CSS', 'Zustand · Framer Motion'],
    techMobile: 'Next.js · TypeScript · Tailwind · Zustand · Framer Motion',
    title: 'ZuniOS — OS-style portfolio. Dozun’s wanted poster and the fox on the floating island. Next.js, TypeScript, Tailwind CSS, Zustand, Framer Motion.',
    badge: await dataUri('zunios-logo.svg', 'image/svg+xml'),
    art: await dataUri('zunios-farm.jpg', 'image/jpeg'),
    poster: await dataUri('zunios-wanted.png', 'image/png'),
  },
  chat: {
    name: 'Bọ Chán',
    line: 'AI chatbot',
    tech: ['Botpress'],
    techMobile: 'Botpress',
    title: 'Bọ Chán — AI chatbot powered by Botpress. The corgi says “Drop by. Say hello.”, a visitor answers “Hello Bọ!”, and Bọ is typing.',
    chat: [
      { from: 'bo', tail: 'right', label: 'Drop by. Say hello.' },
      { from: 'visitor', tail: 'left', label: 'Hello Bọ!' },
      { from: 'bo', tail: 'right' },
    ],
    chatBoxes: {
      desktop: [{ x: 474, y: 34, width: 218, height: 46 }, { x: 396, y: 96, width: 132, height: 46 }, { x: 612, y: 158, width: 80, height: 42 }],
      mobile: [{ x: 24, y: 26, width: 226, height: 52 }, { x: 468, y: 108, width: 148, height: 52 }, { x: 24, y: 176, width: 92, height: 48 }],
    },
    badge: await dataUri('chat/bo-chan-avatar.jpg', 'image/jpeg'),
    art: await dataUri('chat/bo-chan-room.webp', 'image/webp'),
  },
};
const POSTER = { width: 116, height: 132 };

function stack(mobile) {
  const width = mobile ? 640 : 1000;
  const pad = mobile ? 24 : 28;
  const gap = mobile ? 8 : 10;
  const groupGap = mobile ? 28 : 34;
  const labelHeight = mobile ? 38 : 30;
  const slotHeight = mobile ? 108 : 100;
  const iconSize = mobile ? 44 : 40;
  const fontSize = mobile ? 20.5 : 16;
  const inner = width - 2 * pad;
  const content = iconSize + 10 + fontSize * .75;
  const { Languages, Tools, Data } = stackGroups;

  // Slots stretch so that every row ends flush with the card, whatever the group size.
  function row(items, left, top, rowWidth) {
    const slotWidth = (rowWidth - gap * (items.length - 1)) / items.length;
    return items.map(([id, label], index) => {
      const x = left + index * (slotWidth + gap);
      const center = x + slotWidth / 2;
      const iconTop = top + (slotHeight - content) / 2;
      return panel(x, top, slotWidth, slotHeight, color.tile)
        + `<image x="${center - iconSize / 2}" y="${iconTop}" width="${iconSize}" height="${iconSize}" href="${icons.get(id)}"/>`
        + text(center, iconTop + content, label, fontSize, '#d1d9e0', 'text-anchor="middle"');
    }).join('\n');
  }
  const heading = (name, left, top) => text(left, top + (mobile ? 21 : 16), name, mobile ? 25 : 19, color.strong, 'font-weight="700"');

  let y = pad;
  let body = '';
  const place = (name, rows) => {
    body += heading(name, pad, y);
    y += labelHeight;
    for (const items of rows) {
      body += row(items, pad, y, inner);
      y += slotHeight + gap;
    }
    y += groupGap - gap;
  };
  if (mobile) {
    place('Languages', [Languages]);
    place('Data', [Data.slice(0, 4), Data.slice(4)]);
    place('Tools', [Tools]);
  } else {
    // Languages and Tools share the first row; nine equal slots plus the space between the groups.
    const slot = (inner - groupGap - gap * (Languages.length + Tools.length - 2)) / (Languages.length + Tools.length);
    const languagesWidth = slot * Languages.length + gap * (Languages.length - 1);
    const toolsLeft = pad + languagesWidth + groupGap;
    body += heading('Languages', pad, y) + heading('Tools', toolsLeft, y);
    y += labelHeight;
    body += row(Languages, pad, y, languagesWidth) + row(Tools, toolsLeft, y, pad + inner - toolsLeft);
    y += slotHeight + groupGap - 10;
    place('Data', [Data]);
  }
  const height = y - groupGap + pad;
  const summary = Object.entries(stackGroups).map(([name, items]) => `${name}: ${items.map(([, label, fullName]) => fullName ?? label).join(', ')}`).join('. ');
  return svg({ width, height, title: `Stack — ${summary}.`, body: panel(0, 0, width, height) + body });
}

const bubbleColors = {
  bo: { fill: '#fff5e3', stroke: '#2b1d17', ink: '#2b1d17' },
  visitor: { fill: color.accent, stroke: '#2b1d17', ink: '#241109' },
};

/** A pixel speech bubble. `tail` is the side its speaker is on; without a label it shows typing dots. */
function bubble({ x, y, width, height, from, tail, label, size }) {
  const { fill, stroke, ink } = bubbleColors[from];
  const edge = tail === 'right' ? x + width : x;
  const top = y + height - 28;
  const tailShape = `<g transform="translate(${edge} ${top})${tail === 'left' ? ' scale(-1 1)' : ''}"><path d="M-3 0H12V4H8V8H4V12H-3" fill="${fill}" stroke="${stroke}" stroke-width="2"/><path d="M-4 1H2V11H-4Z" fill="${fill}"/></g>`;
  const middle = x + width / 2;
  const content = label
    ? text(middle, y + height / 2 + size * .35, label, size, ink, 'font-weight="700" text-anchor="middle"')
    : [-16, 0, 16].map((offset, index) => `<rect class="dot" x="${middle + offset - 4}" y="${y + height / 2 - 4}" width="8" height="8" fill="${ink}" style="animation-delay:${index * .2}s"/>`).join('');
  return panel(x, y, width, height, fill, stroke) + tailShape + content;
}
const typingStyle = `
    .dot { animation: typing 1.2s steps(1, end) infinite; }
    @keyframes typing { 0%, 100% { opacity: 1; } 25%, 75% { opacity: .3; } }
    @media (prefers-reduced-motion: reduce) { .dot { animation: none; } }
  `;

function artwork(kind, x, width, height) {
  const { art } = projects[kind];
  // The corgi photo is a 4:5 portrait, so it slides up until his face sits inside the crop.
  const image = kind === 'zunios'
    ? `<image width="${width}" height="${height}" href="${art}" preserveAspectRatio="xMidYMid slice"/>`
    : `<image width="${width}" height="${width * 1.25}" y="${-(width * 1.25 - height) * .56}" href="${art}"/>`;
  return `<svg x="${x}" y="0" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${image}</svg>`;
}

function project(kind, mobile) {
  const item = projects[kind];
  const width = mobile ? 640 : 1000;
  const height = mobile ? 420 : 236;
  const art = mobile ? { width, height: 250 } : { width: 420, height };
  const artX = width - art.width;
  const left = mobile ? 28 : 36;
  const top = mobile ? art.height + 26 : 40;
  const badge = mobile ? 60 : 58;
  const round = kind === 'chat';

  const seam = mobile
    ? `<rect y="${art.height}" width="${width}" height="2" fill="${color.line}"/>`
    : `<rect x="${artX}" width="2" height="${height}" fill="${color.line}"/>`;
  const posterAt = mobile
    ? { x: width - 28 - POSTER.width, y: art.height - POSTER.height / 2 }
    : { x: artX - 66, y: height - 28 - POSTER.height };
  const copy = mobile
    ? text(left + 76, top + 42, item.name, 36, color.strong, 'font-weight="700"')
      + text(left, top + 92, item.line, 24, color.body)
      + text(left, top + 122, item.techMobile, 20.5, color.muted)
    : text(left + 74, top + 40, item.name, 33, color.strong, 'font-weight="700"')
      + text(left, 142, item.line, 20, color.body)
      + item.tech.map((line, index) => text(left, 174 + index * 24, line, 16, color.muted)).join('');

  return svg({
    width, height, title: item.title, style: item.chat ? typingStyle : '',
    defs: panelClip('card', width, height)
      + (round ? `<clipPath id="avatar"><circle cx="${left + badge / 2}" cy="${top + badge / 2}" r="${badge / 2}"/></clipPath>` : ''),
    body: [
      panel(0, 0, width, height),
      `<g clip-path="url(#card)">${artwork(kind, artX, art.width, art.height)}${seam}</g>`,
      item.poster ? `<image x="${posterAt.x}" y="${posterAt.y}" width="${POSTER.width}" height="${POSTER.height}" href="${item.poster}" style="image-rendering:pixelated"/>` : '',
      `<image x="${left}" y="${top}" width="${badge}" height="${badge}" href="${item.badge}" ${round ? 'clip-path="url(#avatar)" preserveAspectRatio="xMidYMid slice"' : 'style="image-rendering:pixelated"'}/>`,
      copy,
      ...(item.chat ?? []).map((line, index) => bubble({ ...line, ...item.chatBoxes[mobile ? 'mobile' : 'desktop'][index], size: mobile ? 23 : 20 })),
    ].join('\n'),
  });
}

const symbols = {
  portfolio: '<rect width="24" height="17" rx="2"/><path d="M7 23h10m-5-6v6"/>',
  repositories: '<path d="M2 2h17v22H2Zm4 0v22m15-17h3v17h-3M10 7h5m-5 5h5"/>',
  email: '<rect y="3" width="26" height="19" rx="2"/><path d="m1 4 12 10L25 4"/>',
};

function nav(kind, label, index, mobile) {
  // Three images sit edge to edge in the README, so each one carries its share of the gaps.
  const total = mobile ? 640 : 1000;
  const gap = mobile ? 12 : 16;
  const height = mobile ? 104 : 64;
  const cell = total / 3;
  const button = (total - gap * 2) / 3;
  const x = index * (button + gap - cell);
  const center = x + button / 2;
  const primary = kind === 'portfolio';
  const at = value => Number(value.toFixed(3));
  return svg({
    width: at(cell), height, title: label,
    body: panel(at(x), 0, at(button), height, primary ? '#2a1d15' : '#141a22', primary ? '#8a5533' : '#303b49')
      + `<g transform="${mobile ? `translate(${at(center - 17)} 17) scale(1.35)` : `translate(${at(x + 25)} 20)`}" stroke="#edaa77" stroke-width="1.6" fill="none">${symbols[kind]}</g>`
      + (mobile ? text(at(center), 82, label, 26, '#e6ebf1', 'text-anchor="middle"') : text(at(x + 71), 40, label, 21, '#e6ebf1')),
  });
}

const navItems = [['portfolio', 'Portfolio'], ['repositories', 'Repositories'], ['email', 'Email']];
for (const mobile of [false, true]) {
  const suffix = mobile ? '-mobile' : '';
  await writeFile(new URL(`stack${suffix}.svg`, assets), stack(mobile));
  for (const kind of Object.keys(projects)) await writeFile(new URL(`project-${kind}${suffix}.svg`, assets), project(kind, mobile));
  for (const [index, [kind, label]] of navItems.entries()) {
    await writeFile(new URL(`nav-${kind}${suffix}.svg`, assets), nav(kind, label, index, mobile));
  }
}
console.log('Built stack, project cards, and navigation assets.');
