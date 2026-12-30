import { writeFile } from 'node:fs/promises';
import { assets } from './pixel.mjs';
import { robot } from './scenes.mjs';

// One SVG unit per sprite pixel, so the page can scale the robot to any whole multiple.
function sprite(rows, { width, height, top, title }) {
  const runs = rows.flatMap((row, y) => [...row.matchAll(/([^.])\1*/g)].map(({ 0: run, 1: key, index }) =>
    `<path fill="${robot.colors[key]}" d="M${index} ${y + top}h${run.length}v1h-${run.length}z"/>`));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 8}" height="${height * 8}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges"><title>${title}</title>${runs.join('')}</svg>\n`;
}

await writeFile(new URL('chat/robot.svg', assets), sprite(robot.full, { width: 20, height: 25, top: 0, title: 'Bọ Chán, a small robot dog with floppy ears' }));
await writeFile(new URL('chat/robot-face.svg', assets), sprite(robot.face, { width: 20, height: 20, top: 2, title: 'Bọ Chán' }));
console.log('Built the chat page robot.');
