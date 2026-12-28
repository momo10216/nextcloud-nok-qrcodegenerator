import { readFile, writeFile } from 'node:fs/promises'

const catalogUrl = new URL('../l10n/de.json', import.meta.url)
const outputUrl = new URL('../l10n/de.js', import.meta.url)
const catalog = JSON.parse(await readFile(catalogUrl, 'utf8'))

if (typeof catalog.translations !== 'object' || typeof catalog.pluralForm !== 'string') {
  throw new Error('The German translation catalog is missing required fields.')
}

const generated = `OC.L10N.register("nokqrcodegenerator", ${JSON.stringify(catalog.translations, null, 2)}, ${JSON.stringify(catalog.pluralForm)});\n`
await writeFile(outputUrl, generated)
