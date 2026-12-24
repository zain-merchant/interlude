// After `vite build --config demo/vite.config.js`: puts every stylesheet the
// feature cards need into site/demo/cards.css, the one file site/index.html
// links for them.
//
// Vite moves the CSS the cards share with the hero (Stageshow's stage.css:
// the stage's position, its scale's origin, its tokens and guards) into a
// shared asset with a hashed name, which only cards.html links. Without it
// the site's card pictures scaled from their middle and ran off the cards'
// right edge wherever the cards are narrower than the pictures' design.
//
// Here rather than in demo/vite.config.js: everything in demo/ is part of the
// hero clips' source hash, and this doesn't change a frame of them.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DEMO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../site/demo');
const html = fs.readFileSync(path.join(DEMO, 'cards.html'), 'utf8');
// In the order cards.html links them: the shared sheets, then the cards' own.
const hrefs = [...html.matchAll(/<link\s+rel="stylesheet"[^>]*href="\.\/([^"]+\.css)"/g)].map((m) => m[1]);
if (!hrefs.includes('cards.css')) throw new Error('cards.html no longer links cards.css');
const own = fs.readFileSync(path.join(DEMO, 'cards.css'), 'utf8');
const MARK = '/* cards-css: shared sheets above */';
// (Run twice, it starts again from the cards' own part.)
const ownPart = own.includes(MARK) ? own.slice(own.indexOf(MARK) + MARK.length + 1) : own;
const shared = hrefs.filter((h) => h !== 'cards.css').map((h) => `/* ${h} */\n${fs.readFileSync(path.join(DEMO, h), 'utf8').trim()}\n`);
fs.writeFileSync(path.join(DEMO, 'cards.css'), `${shared.join('')}${MARK}\n${ownPart}`);
console.log(`cards.css: ${shared.length} shared sheet(s) put in (${hrefs.filter((h) => h !== 'cards.css').join(', ') || 'none'})`);
