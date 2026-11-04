// Read-only: opens a draft, reads ELSTER's "Formular absenden" overview (what would be transmitted; nothing is sent)
// and prints it to PDF. Usage: node draft_pdf.mjs <aufgabeId> <out.pdf> <title>
const root = new URL('../dist', import.meta.url).href;
const { ElsterEngine } = await import(root + '/elster/engine.js');
const [id, out, title] = process.argv.slice(2);
const e = new ElsterEngine();
try {
  await e.open(Number(id));
  const r = await e.call('review');
  if (!r.ok) throw new Error('review not ok: ' + JSON.stringify(r).slice(0, 500));
  const head = await e.page.evaluate(() => Array.from(window.EO.doc.querySelectorAll('link[rel="stylesheet"]')).map(l => l.outerHTML).join('\n'));
  const p = await e.browser.newPage();
  const html = `<!doctype html><html><head><meta charset="utf-8"><base href="https://www.elster.de/">${head}
<style>body{font-family:Helvetica,Arial,sans-serif;font-size:10pt;margin:0;padding:0 8mm} button,.interactive-icon,nav{display:none!important} h1.t{font-size:15pt;margin:6mm 0 2mm}</style></head>
<body><h1 class="t">${title}</h1><p>Entwurf aus ELSTER (Übersicht „Formular absenden“), Stand ${new Date().toLocaleString('de-DE')}. Nicht übermittelt. ${(r.check?.result||[]).join(' ')}</p>${r.html}</body></html>`;
  await p.setContent(html, { waitUntil: 'networkidle0', timeout: 60000 }).catch(() => {});
  await p.pdf({ path: out, format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '6mm', right: '6mm' } });
  console.log('PDF', out);
} finally { await e.shutdown(); }
