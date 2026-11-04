// Read-only: same flow as elster_edaten_fetch (no draft saved, nothing sent), but navigates
// to the Anlagen by element id instead of the label text, and dumps the visible page text.
import fs from 'fs';
const root = new URL('../dist', import.meta.url).href;
const { ElsterEdaten } = await import(root + '/elster/edaten.js');
const years = process.argv.slice(2).map(Number);
const sleep = ms => new Promise(r => setTimeout(r, ms));
class Fixed extends ElsterEdaten {
  async readReviewPage() { return null; }
  async readImportedFields(page) {
    const navNow = () => page.evaluate(() => [...document.querySelectorAll('[id^="FormData://"]')]
      .map(e => [e.id, (e.textContent || '').replace(/\s+/g, ' ').trim()]));
    const clickId = async (id) => { const ok = await page.evaluate(i => { const b = document.getElementById(i); if (!b) return false; b.click(); return true; }, id); if (ok) { await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 15000 }).catch(() => {}); await sleep(2000); await this.handleModals(page); } return ok; };
    const seen = new Set(); const dumps = [];
    // expand all toggles in nav first
    for (let r = 0; r < 4; r++) {
      const toggles = (await navNow()).filter(([i, t]) => i.endsWith('_toggleElement') && /aufklappen/.test(t) && /Anlage(n)? N|AnlageVor|MAVSAnlageN|VAnlageN/.test(i)).map(x => x[0]);
      if (!toggles.length) break;
      for (const t of toggles) await page.evaluate(i => document.getElementById(i)?.click(), t);
      await sleep(1500);
    }
    // enter the person's Anlage N
    if (await clickId('FormData://' + (await navNow()).find(([i]) => /MAVSAnlageN\[0\]$/.test(i))?.[0]?.slice(11))) {
      await page.evaluate(() => [...document.querySelectorAll('main a, main button')].find(e => /bearbeiten/.test(e.textContent || ''))?.click());
      await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 15000 }).catch(() => {}); await sleep(2500); await this.handleModals(page);
    }
    for (let n = 0; n < 50; n++) {
      // expand toggles again
      for (const [i, t] of await navNow()) if (i.endsWith('_toggleElement') && /aufklappen/.test(t) && !/VHauptvordruck/.test(i)) await page.evaluate(x => document.getElementById(x)?.click(), i);
      await sleep(800);
      const next = (await navNow()).find(([i, t]) => !i.endsWith('_toggleElement') && /vorhanden/.test(t) && !/VHauptvordruck/.test(i) && !seen.has(i));
      if (!next) break;
      seen.add(next[0]);
      await clickId(next[0]);
      const fields = await this.readCurrentPage(page);
      const groups = await page.evaluate(() => [...document.querySelectorAll('table')].map(t => t.innerText.slice(0, 3000)));
      dumps.push({ rid: next[0], label: next[1], h: await page.evaluate(() => document.querySelector('h1')?.textContent?.trim()), fields: fields.filter(f => f.value), groups });
    }
    this._dump = { dumps };
    return [];
  }
}
const out = {};
for (const y of years) {
  const e = new Fixed();
  try { const r = await e.fetch({ year: y }); out[y] = { imported: r.imported, message: r.message, ...e._dump }; }
  catch (err) { out[y] = { error: String(err) }; }
}
fs.writeFileSync(process.env.HOME + '/.elster/downloads/edaten_raw.json', JSON.stringify(out, null, 1));
console.log('done');
