import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { assets, color, panel, svg, text } from './pixel.mjs';

const login = process.env.GITHUB_REPOSITORY_OWNER || 'iamdwn';
const now = new Date().toISOString();
const today = now.slice(0, 10);
const dayMs = 86_400_000;
const dateLabel = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

function queryUser(query, variables = {}) {
  const args = ['api', 'graphql', '-f', 'query=' + query];
  for (const [key, value] of Object.entries({ login, ...variables })) {
    args.push('-f', key + '=' + value);
  }
  const response = JSON.parse(execFileSync('gh', args, { encoding: 'utf8' }));
  if (!response.data?.user || response.errors?.length) throw new Error('Incomplete GitHub contribution data');
  return response.data.user;
}

const profile = queryUser(`query($login: String!) {
  user(login: $login) { contributionsCollection { contributionYears } }
}`);
const dailyCounts = new Map();
for (const year of profile.contributionsCollection.contributionYears) {
  const from = year + '-01-01T00:00:00Z';
  const to = year === Number(today.slice(0, 4)) ? now : year + '-12-31T23:59:59Z';
  const user = queryUser(`query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
      }
    }
  }`, { from, to });
  const calendar = user.contributionsCollection.contributionCalendar;
  const days = calendar.weeks.flatMap(week => week.contributionDays);
  if (!days.length || days.reduce((sum, day) => sum + day.contributionCount, 0) !== calendar.totalContributions) {
    throw new Error('Incomplete contribution calendar for ' + year);
  }
  for (const { date, contributionCount } of days) {
    if (date >= from.slice(0, 10) && date <= to.slice(0, 10) && contributionCount > 0) dailyCounts.set(date, contributionCount);
  }
}

const activeDates = [...dailyCounts.keys()].sort();
if (!activeDates.length) throw new Error('GitHub returned no contributions; keeping the existing card');
let run = { length: 0 };
let longest = run;
for (const date of activeDates) {
  if (Date.parse(date) - Date.parse(run.end) === dayMs) {
    run = { start: run.start, end: date, length: run.length + 1 };
  } else {
    run = { start: date, end: date, length: 1 };
  }
  if (run.length > longest.length) longest = run;
}
const current = Date.parse(today) - Date.parse(run.end) <= dayMs ? run : { length: 0 };
const total = [...dailyCounts.values()].reduce((sum, count) => sum + count, 0);
const format = date => dateLabel.format(new Date(date));
function range(streak) {
  if (!streak.length) return '—';
  return dateLabel.formatRange(new Date(streak.start), new Date(streak.end));
}

/** The bars of the generated 3D chart, repainted in copper and without its radar and language donut. */
async function loadIsland() {
  const chart = await readFile(new URL('../profile-3d-contrib/profile-night-green.svg', import.meta.url), 'utf8');
  const start = chart.indexOf('<g>');
  let depth = 0;
  let end = -1;
  if (start >= 0) {
    for (const tag of chart.slice(start).matchAll(/<(\/?)g\b[^>]*>/g)) {
      depth += tag[1] ? -1 : 1;
      if (!depth) {
        end = start + tag.index + tag[0].length;
        break;
      }
    }
  }
  const bars = chart.slice(start, end);
  if (end < 0 || !bars.includes('<rect')) throw new Error('No contribution bars found in the 3D chart');
  return bars
    .replace(/<(animate|animateTransform)\b[^>]*>[\s\S]*?<\/\1>/g, '')
    .replace(/rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\)/g, (original, ...channels) => {
      const [r, g, b] = channels.slice(0, 3).map(Number);
      if (r === g && g === b) return `rgb(${Math.round(r * .65)}, ${Math.round(g * .72)}, ${Math.round(b * .84)})`;
      if (g > r && g > b) return `rgb(${Math.round(g * .8 + 60)}, ${Math.round(g * .46 + 30)}, ${Math.round(g * .28 + 20)})`;
      return original;
    });
}
const island = await loadIsland();

function streakRing(x, y, radius, stroke, fontSize) {
  return `<circle cx="${x}" cy="${y}" r="${radius}" fill="none" stroke="${color.accent}" stroke-width="${stroke}"/>`
    + `<path transform="translate(${x} ${y - radius}) scale(${radius / 44})" d="M0-19c2 8 8 10 8 16a8 8 0 0 1-16 0c0-3 1-6 4-9-1 5 0 7 2 8 3-4 4-8 2-15Z" fill="${color.accent}" stroke="${color.card}" stroke-width="3"/>`
    + text(x, y + fontSize * .35, current.length, fontSize, '#f0f2f4', 'font-weight="700" text-anchor="middle"');
}

function stat(x, y, size, value, name, dates) {
  return text(x, y, value.toLocaleString('en-US'), size * 1.7, '#f0f2f4', 'font-weight="700"')
    + text(x, y + size * 1.45, name, size, color.label)
    + text(x, y + size * 2.75, dates, size * .87, color.faint);
}

function card(mobile) {
  const width = mobile ? 640 : 1000;
  const height = mobile ? 732 : 580;
  const since = `${format(activeDates[0])} – Present`;
  const body = mobile
    ? [
        streakRing(106, 104, 60, 7, 44),
        text(200, 98, 'Current Streak', 30, color.accentSoft, 'font-weight="700"'),
        text(200, 134, range(current), 24, color.faint),
        `<path d="M24 194H616M290 214V312M24 332H616" stroke="${color.line}"/>`,
        stat(32, 244, 24, total, 'Total Contributions', since),
        stat(322, 244, 24, longest.length, 'Longest Streak', range(longest)),
        `<g transform="translate(12 308) scale(.482)">${island}</g>`,
      ]
    : [
        `<g transform="translate(26 -44) scale(.72)">${island}</g>`,
        streakRing(664, 104, 56, 6.5, 42),
        text(744, 98, 'Current Streak', 25, color.accentSoft, 'font-weight="700"'),
        text(744, 128, range(current), 18, color.faint),
        stat(40, 440, 20, total, 'Total Contributions', since),
        stat(270, 440, 20, longest.length, 'Longest Streak', range(longest)),
      ];
  return svg({
    width, height,
    title: 'GitHub activity',
    desc: `As of ${today} UTC: ${total} contributions, current streak ${current.length} days, longest streak ${longest.length} days. The 3D chart shows the last twelve months.`,
    body: panel(0, 0, width, height) + body.join('\n'),
  });
}

for (const mobile of [false, true]) {
  await writeFile(new URL(`github-activity${mobile ? '-mobile' : ''}.svg`, assets), card(mobile));
}
console.log(`Built activity cards: ${total} contributions, current ${current.length}, longest ${longest.length}.`);
