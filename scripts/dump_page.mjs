// Read-only: opens a draft in a separate engine session, jumps to a RID and dumps the raw page HTML.
// Usage: node dump_page.mjs <aufgabeId> <rid> <outfile>
import fs from 'fs';
const root = new URL('../dist', import.meta.url).href;
const { ElsterEngine } = await import(root + '/elster/engine.js');
const [id, rid, out] = process.argv.slice(2);
const e = new ElsterEngine();
try {
  await e.open(Number(id));
  await e.readPage(rid);
  const html = await e.page.evaluate(() => (window.EO.doc.querySelector('main') || window.EO.doc.body).outerHTML);
  fs.writeFileSync(out, html);
  console.log('ok', html.length);
} finally {
  // leave the form without saving: just close the browser (server keeps the saved draft)
  await e.shutdown();
}
