// Read-only: prints the buttons/links of one draft row on "Meine Formulare".
const root = new URL('../dist', import.meta.url).href;
const { ElsterEngine } = await import(root + '/elster/engine.js');
const id = process.argv[2];
const e = new ElsterEngine();
try {
  await e.drafts();
  const out = await e.page.evaluate((id) => {
    const btn = window.EO.doc.getElementById('oeffneEntwurf_' + id);
    const tr = btn?.closest('tr');
    if (!tr) return 'row not found';
    return Array.from(tr.querySelectorAll('button,a,form,input')).map(x => x.outerHTML.slice(0, 600)).join('\n---\n')
      + '\n=== modals:\n' + Array.from(window.EO.doc.querySelectorAll('[id*="oesch"],[id*="elete"]')).map(x => x.tagName + ' ' + x.id + ' ' + (x.getAttribute('action')||'') + ' ' + (x.value||'').slice(0,200)).join('\n');
  }, id);
  console.log(out);
} finally { await e.shutdown(); }
