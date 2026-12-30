import { readFile, writeFile } from 'node:fs/promises';
import { assets, color, dataUri, panel, panelClip, svg, text } from './pixel.mjs';
import { arcade, badges, chatWindow, farm, receipt, robotDesk, shop, terminal, typingStyle } from './scenes.mjs';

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

const zunios = {
  logo: await dataUri('zunios-logo.svg', 'image/svg+xml'),
  island: await dataUri('zunios-island.jpg', 'image/jpeg'),
  poster: await dataUri('zunios-wanted.png', 'image/png'),
};
const pixelImage = (href, x, y, width, height) => `<image x="${x}" y="${y}" width="${width}" height="${height}" href="${href}" style="image-rendering:pixelated"/>`;

// `scene` fills the artwork area; `overlay` is the object that straddles its edge, in card coordinates.
const projects = {
  cfms: {
    name: 'CFMS',
    line: 'Chicken farm management API',
    tech: ['ASP.NET Core · PostgreSQL · Redis', 'SignalR · Quartz · Docker'],
    techMobile: 'ASP.NET Core · PostgreSQL · Redis · SignalR · Docker',
    title: 'CFMS — Chicken farm management API with 211 endpoints. ASP.NET Core, PostgreSQL, Redis, SignalR, Quartz, Docker.',
    badge: () => badges.hen,
    scene: (mobile, width, height) => farm(width, height, mobile ? 500 : 268),
    overlay: mobile => terminal({
      ...(mobile ? { x: 24, y: 24, width: 296, size: 19 } : { x: 450, y: 48, width: 236, size: 15 }),
      lines: [{ verb: 'GET', path: '/api/Farm' }, { verb: 'POST', path: '/api/FeedLog' }, { verb: 'PUT', path: '/api/Noti/readAll' }],
      foot: '211 endpoints',
    }),
  },
  'eco-clothes': {
    name: 'Eco Clothes',
    line: 'Clothing shop microservices',
    tech: ['ASP.NET Core · Ocelot · RabbitMQ', 'MySQL · payOS · Docker'],
    techMobile: 'ASP.NET Core · Ocelot · RabbitMQ · MySQL · Docker',
    title: 'Eco Clothes — Clothing shop built as eight microservices behind an API gateway. ASP.NET Core, Ocelot, RabbitMQ, MySQL, payOS, Docker.',
    badge: () => badges.shirt,
    scene: (mobile, width, height) => shop(width, height, mobile ? 456 : 268),
    overlay: mobile => receipt({
      ...(mobile ? { x: 40, y: 24, width: 216, size: 18 } : { x: 484, y: 30, width: 180, size: 15 }),
      title: 'API GATEWAY', lines: ['/products', '/orders', '/payments', '/users'], foot: '8 services',
    }),
  },
  zunios: {
    name: 'ZuniOS',
    line: 'OS-style portfolio',
    tech: ['Next.js · TypeScript · Tailwind CSS', 'Zustand · Framer Motion'],
    techMobile: 'Next.js · TypeScript · Tailwind · Zustand · Framer Motion',
    title: 'ZuniOS — OS-style portfolio. Dozun’s wanted poster and the fox on the floating island. Next.js, TypeScript, Tailwind CSS, Zustand, Framer Motion.',
    badge: mobile => {
      const size = mobile ? 60 : 58;
      return { width: size, draw: (x, y) => pixelImage(zunios.logo, x, y, size, size) };
    },
    scene: (mobile, width, height) => `<image width="${width}" height="${height}" href="${zunios.island}" preserveAspectRatio="xMidYMid slice"/>`,
    overlay: mobile => mobile ? pixelImage(zunios.poster, 496, 184, 116, 132) : pixelImage(zunios.poster, 514, 76, 116, 132),
  },
  chat: {
    name: 'Bọ Chán',
    line: 'AI chatbot',
    tech: ['Botpress'],
    techMobile: 'Botpress',
    title: 'Bọ Chán — AI chatbot powered by Botpress. In the chat window Bọ says “Drop by. Say hello.”, a visitor answers “Hello Bọ!”, and Bọ is typing.',
    badge: () => badges.robot,
    scene: (mobile, width, height) => robotDesk(width, height, mobile ? 516 : 312),
    overlay: mobile => chatWindow(mobile ? { x: 24, y: 16, width: 372, height: 220, size: 18 } : { x: 452, y: 16, width: 316, height: 204, size: 15 }),
    style: typingStyle,
  },
  caro: {
    name: 'Caro 3x3',
    line: 'Two-player terminal game',
    tech: ['C++ · Console'],
    techMobile: 'C++ · Console',
    title: 'Caro 3x3 — Two-player tic-tac-toe in the terminal, written in C++.',
    badge: () => badges.board,
    scene: (mobile, width, height) => arcade(width, height, mobile ? 480 : 276),
    overlay: mobile => terminal({
      ...(mobile ? { x: 24, y: 52, width: 296, size: 20 } : { x: 452, y: 66, width: 210, size: 15.5 }),
      lines: ['Enter Player 1: Zuni', 'Enter Player 2: Bo', { label: 'Zuni is WINNER !!', fill: '#ffd27a' }],
    }),
  },
};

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

function project(kind, mobile) {
  const item = projects[kind];
  const width = mobile ? 640 : 1000;
  const height = mobile ? 420 : 236;
  const art = mobile ? { width, height: 250 } : { width: 420, height };
  const artX = width - art.width;
  const left = mobile ? 28 : 36;
  const top = mobile ? art.height + 26 : 40;
  const badge = item.badge(mobile);
  const nameX = left + badge.width + 16;

  const seam = mobile
    ? `<rect y="${art.height}" width="${width}" height="2" fill="${color.line}"/>`
    : `<rect x="${artX}" width="2" height="${height}" fill="${color.line}"/>`;
  const copy = mobile
    ? text(nameX, top + 42, item.name, 36, color.strong, 'font-weight="700"')
      + text(left, top + 92, item.line, 24, color.body)
      + text(left, top + 122, item.techMobile, 20.5, color.muted)
    : text(nameX, top + 40, item.name, 33, color.strong, 'font-weight="700"')
      + text(left, 142, item.line, 20, color.body)
      + item.tech.map((line, index) => text(left, 174 + index * 24, line, 16, color.muted)).join('');

  return svg({
    width, height, title: item.title, style: item.style,
    defs: panelClip('card', width, height),
    body: [
      panel(0, 0, width, height),
      `<g clip-path="url(#card)"><svg x="${artX}" y="0" width="${art.width}" height="${art.height}" viewBox="0 0 ${art.width} ${art.height}"><g shape-rendering="crispEdges">${item.scene(mobile, art.width, art.height)}</g></svg>${seam}</g>`,
      item.overlay(mobile),
      badge.draw(left, top),
      copy,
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
