// Read-only: opens inbox messages by elsterId and dumps the visible modal text (+ iframes, links).
import fs from 'fs';
const root = new URL('../dist', import.meta.url).href;
const { ElsterBase } = await import(root + '/elster/base.js');
const ids = process.argv.slice(2);
class Reader extends ElsterBase {
  async run() {
    const { page } = await this.initBrowser();
    const out = {};
    try {
      await this.ensureLoggedIn(page);
      await this.handleModals(page);
      for (const id of ids) {
        await page.goto('https://www.elster.de/eportal/meinelster/meinposteingang', { waitUntil: 'networkidle2', timeout: 30000 }).catch(() => {});
        await new Promise(r => setTimeout(r, 2500));
        await this.handleModals(page);
        // paginate until found
        for (let p = 0; p < 5 && !(await page.$('#viewNachricht' + id)); p++) {
          await page.evaluate(() => document.getElementById('MeinPosteingangTable_pagination_next_page')?.click());
          await new Promise(r => setTimeout(r, 2000));
        }
        await page.evaluate((i) => document.getElementById('viewNachricht' + i)?.click(), id);
        await new Promise(r => setTimeout(r, 6000));
        const data = await page.evaluate(() => {
          const m = document.querySelector('.modal--openOnLoad .modal__wrapper') || document.querySelector('.modal--openOnLoad') || document.body;
          const links = [...m.querySelectorAll('a,button')].map(a => ({ t: (a.textContent || '').trim().slice(0, 80), h: a.getAttribute('href'), id: a.id, oc: a.getAttribute('onclick') }));
          const ifr = [...document.querySelectorAll('iframe')].map(f => f.src);
          return { text: m.innerText, links, ifr };
        });
        const dl = process.env.HOME + '/.elster/downloads/bescheide';
        fs.mkdirSync(dl, { recursive: true });
        const cdp = await page.target().createCDPSession();
        await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dl }).catch(async () => cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dl }));
        const before = new Set(fs.readdirSync(dl));
        await page.evaluate(() => document.querySelector('[id$="AnhangHerunterladen"]')?.click());
        for (let w = 0; w < 20; w++) { await new Promise(r => setTimeout(r, 1000)); const now = fs.readdirSync(dl).filter(f => !before.has(f) && !f.endsWith('.crdownload')); if (now.length) { data.downloaded = now; break; } }
        // iframe contents
        data.frames = [];
        for (const f of page.frames()) {
          if (f === page.mainFrame()) continue;
          try { data.frames.push({ url: f.url(), text: await f.evaluate(() => document.body?.innerText || '') }); } catch {}
        }
        out[id] = data;
      }
    } finally { await this.closeBrowser(); }
    fs.writeFileSync(process.env.HOME + '/.elster/downloads/bescheide_raw.json', JSON.stringify(out, null, 2));
    console.log('ok');
  }
}
await new Reader().run();
