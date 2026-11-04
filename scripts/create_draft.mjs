// Creates an ESt draft with the eDaten import and saves it ("Speichern und Formular verlassen").
// Never runs Prüfen/Senden. Usage: node create_draft.mjs <year> [AnlageId ...]
const root = new URL('../dist', import.meta.url).href;
const { ElsterEdaten } = await import(root + '/elster/edaten.js');
const [year, ...extra] = process.argv.slice(2);
class D extends ElsterEdaten {
  async readReviewPage() { return null; }
  async selectAnlagen(page, wanted) {
    const ids = await page.evaluate(() => [...document.querySelectorAll('input[type=checkbox]')].map(c => [c.id, (document.querySelector(`label[for="${c.id}"]`)?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60)]));
    console.log('ANLAGEN', JSON.stringify(ids));
    return super.selectAnlagen(page, wanted);
  }
  async readImportedFields(page) {
    const nav = await page.evaluate(() => [...document.querySelectorAll('[id^="FormData://"]')].map(e => (e.textContent || '').replace(/\s+/g, ' ').trim()).filter(t => /vorhanden/.test(t)));
    console.log('NAV', JSON.stringify(nav));
    return [];
  }
}
const r = await new D().fetch({ year: Number(year), anlagen: ['VHauptvordruck', 'VAnlageN', 'VAnlageVor', ...extra], saveDraft: true });
console.log('RESULT', JSON.stringify({ imported: r.imported, message: r.message, draftWarning: r.draftWarning }));
