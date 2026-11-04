// Deletes exactly ONE draft, after checking its row matches the expected description and save time.
// Usage: node delete_one_draft.mjs <aufgabeId> <expected-substring-of-bezeichnung> <expected-gespeichertAm-substring>
const root = new URL('../dist', import.meta.url).href;
const { ElsterEngine } = await import(root + '/elster/engine.js');
const [id, expBez, expTime] = process.argv.slice(2);
const e = new ElsterEngine();
try {
  const list = await e.drafts();
  const row = list.find(d => String(d.aufgabeId) === id);
  if (!row) throw new Error('draft not found');
  if (!row.bezeichnung.includes(expBez) || !row.gespeichertAm.includes(expTime)) throw new Error('row mismatch: ' + JSON.stringify(row));
  console.log('DELETING', JSON.stringify(row));
  const res = await e.page.evaluate(async (id) => {
    const b = window.EO.doc.getElementById('loescheEntwurf_' + id);
    const cmd = JSON.parse(b.value);
    if (Object.keys(cmd).join() !== 'DeleteEntwurfAufgabeCommand' || String(cmd.DeleteEntwurfAufgabeCommand.aufgabeId) !== id) throw new Error('unexpected command ' + b.value);
    const f = b.form || b.closest('form');
    const body = new FormData(f);
    for (const k of [...body.keys()]) if (k === 'reqCmd') body.delete(k);
    body.set('reqCmd', b.value);
    const action = new URL(f.getAttribute('action') || window.EO.url, window.EO.url).href;
    const r = await fetch(action, { method: 'POST', body, credentials: 'include', redirect: 'follow' });
    return { status: r.status, url: r.url };
  }, id);
  console.log('RESULT', JSON.stringify(res));
  const after = await e.drafts();
  console.log('AFTER', JSON.stringify(after.map(d => [d.aufgabeId, d.bezeichnung, d.gespeichertAm])));
} finally { await e.shutdown(); }
