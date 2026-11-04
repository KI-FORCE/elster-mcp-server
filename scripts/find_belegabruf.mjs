// Read-only: logs in, collects links mentioning Beleg/Bescheinigung from a few portal pages.
const root = new URL('../dist', import.meta.url).href;
const { ElsterBase } = await import(root + '/elster/base.js');
class R extends ElsterBase {
  async run() {
    const { page } = await this.initBrowser();
    try {
      await this.ensureLoggedIn(page); await this.handleModals(page);
      for (const u of ['https://www.elster.de/eportal/meinelster', 'https://www.elster.de/eportal/formulare-leistungen']) {
        await page.goto(u, { waitUntil: 'networkidle2', timeout: 30000 }).catch(() => {});
        await new Promise(r => setTimeout(r, 2000)); await this.handleModals(page);
        const links = await page.evaluate(() => [...document.querySelectorAll('a')].map(a => [(a.textContent||'').replace(/\s+/g,' ').trim().slice(0,70), a.href]).filter(([t,h]) => /beleg|bescheinig|vorausgef|vast/i.test(t+h)));
        console.log(u, JSON.stringify(links, null, 1));
      }
    } finally { await this.closeBrowser(); }
  }
}
await new R().run();
