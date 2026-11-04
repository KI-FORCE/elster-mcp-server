// Read-only: logs in, opens given URLs, prints visible text and links (no clicks except as listed via CLICK=text).
const root = new URL('../dist', import.meta.url).href;
const { ElsterBase } = await import(root + '/elster/base.js');
const urls = process.argv.slice(2);
class R extends ElsterBase {
  async run() {
    const { page } = await this.initBrowser();
    try {
      await this.ensureLoggedIn(page); await this.handleModals(page);
      for (const u of urls) {
        await page.goto(u, { waitUntil: 'networkidle2', timeout: 30000 }).catch(() => {});
        await new Promise(r => setTimeout(r, 3000)); await this.handleModals(page);
        const d = await page.evaluate(() => ({ url: location.href, text: (document.querySelector('main') || document.body).innerText,
          links: [...document.querySelectorAll('main a, main button')].map(a => [(a.textContent||'').replace(/\s+/g,' ').trim().slice(0,70), a.href || a.id]) }));
        console.log('=====', d.url, '\n', d.text, '\nLINKS', JSON.stringify(d.links));
      }
    } finally { await this.closeBrowser(); }
  }
}
await new R().run();
