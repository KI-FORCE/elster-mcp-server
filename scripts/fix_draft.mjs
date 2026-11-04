// Opens a draft in a separate engine session, applies field sets, runs Prüfen, saves. Never sends.
// Usage: node fix_draft.mjs <aufgabeId> <steps.json>   steps: [{rid, values}]
import fs from 'fs';
const root = new URL('../dist', import.meta.url).href;
const { ElsterEngine } = await import(root + '/elster/engine.js');
const [id, stepsFile] = process.argv.slice(2);
const steps = JSON.parse(fs.readFileSync(stepsFile, 'utf8'));
const e = new ElsterEngine();
try {
  await e.open(Number(id));
  for (const s of steps) {
    const r = await e.set(s.rid, s.values);
    console.log('SET', JSON.stringify(r));
  }
  const c = await e.check();
  console.log('CHECK', JSON.stringify({ ok: c.ok, headline: c.headline, result: c.result, panel: c.panel }));
  // back to edit mode is not needed for saving
  const sv = await e.save();
  console.log('SAVE', JSON.stringify(sv));
} finally {
  await e.shutdown();
}
