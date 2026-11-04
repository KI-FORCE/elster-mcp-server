# Helper scripts

Small Node scripts that drive the engine in their **own** browser session, next to a
running MCP server. They cover jobs the MCP tools could not do yet while filing a real
ESt return. Build the server first (`npm run build`); every script imports from `../dist`.

Run them with the same environment the server uses:

```bash
ELSTER_CONFIG_PATH=~/.elster/config.json \
ELSTER_PASSWORD="$(security find-generic-password -a "$USER" -s elster-mcp -w)" \
node scripts/<script>.mjs …
```

None of them can send a form. Only `create_draft`, `fix_draft` and `delete_one_draft`
change anything in your account; the rest are read-only.

| Script | What it does | Changes data |
|---|---|---|
| `create_draft.mjs <year> [AnlageId …]` | Starts a new ESt form with the Anlagen you list (e.g. `VAnlageSA VAnlageVSonst VAnlageKAP`), imports the pre-filled data and saves it as a draft. Use it when you need an Anlage that the open form cannot add. | yes, new draft |
| `fix_draft.mjs <aufgabeId> <steps.json>` | Opens a draft, applies `[{rid, values}]` field sets (tile fields included), runs Prüfen, saves. | yes, edits draft |
| `delete_one_draft.mjs <aufgabeId> <text in Bezeichnung> <text in gespeichertAm>` | Deletes exactly one draft, but only if its row matches both expected strings. The MCP refuses to delete drafts on purpose; this is the deliberate, manual way. | yes, deletes draft |
| `draft_pdf.mjs <aufgabeId> <out.pdf> <title>` | Opens a draft, reads the "Formular absenden" overview (nothing is sent) and prints it to PDF. Handy for a review by someone else. | no |
| `dump_page.mjs <aufgabeId> <rid> <out.html>` | Saves the raw HTML of one form page, for debugging the parser. | no |
| `dump_drafts_row.mjs <aufgabeId>` | Prints the buttons and links of one row on "Meine Formulare". | no |
| `edaten_fix.mjs <year …>` | Reads the pre-filled data (Belegabruf) per Anlage by element id and dumps the page text. Works around `elster_edaten_fetch` matching the menu label. | no |
| `read_bescheide.mjs <elsterId …>` | Opens inbox messages (Bescheiddaten) and dumps the modal text, iframes and links. | no |
| `read_page.mjs <url …>` | Logs in, opens portal URLs, prints visible text and links. | no |
| `find_belegabruf.mjs` | Lists links about Belege/Bescheinigungen on a few portal pages. | no |
| `pdf2txt.swift <file.pdf>` | macOS only: prints the text of a PDF with PDFKit (`swift scripts/pdf2txt.swift x.pdf`). | no |
