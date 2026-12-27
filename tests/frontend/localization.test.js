import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const translations = JSON.parse(readFileSync('l10n/de.json', 'utf8')).translations
const sourceFiles = [
  ['src/App.vue', /t\('nokqrgenerator',\s*'([^']+)'\)/g],
  ['src/components/QrTypeFields.vue', /t\('nokqrgenerator',\s*'([^']+)'\)/g],
  ['src/services/url.js', /t\('nokqrgenerator',\s*'([^']+)'\)/g],
  ['src/services/qrCode.js', /t\('nokqrgenerator',\s*'([^']+)'\)/g],
  ['lib/Controller/ApiController.php', /->t\('([^']+)'\)/g],
]

describe('German translations', () => {
  it('covers every app-owned source string and app metadata label', () => {
    const sourceStrings = [
      'URL QR-Code Generator',
      'Generate QR codes from URLs',
      'Generate QR codes from URLs with an optional center logo or text and download them as PNG or SVG.',
      'Generate QR codes from URLs, files, or vCards with an optional center logo or text and download them as PNG or SVG.',
      'URL QR Generator',
    ]

    for (const [file, pattern] of sourceFiles) {
      const source = readFileSync(file, 'utf8')
      for (const match of source.matchAll(pattern)) {
        sourceStrings.push(match[1])
      }
    }

    for (const sourceString of new Set(sourceStrings)) {
      expect(translations, `Missing German translation for "${sourceString}"`).toHaveProperty(sourceString)
    }
  })

  it('keeps Nextcloud frontend translations in sync with the PHP catalog', () => {
    const frontendCatalog = readFileSync('l10n/de.js', 'utf8')
    expect(frontendCatalog).toContain('OC.L10N.register("nokqrgenerator"')

    for (const [sourceString, germanString] of Object.entries(translations)) {
      expect(frontendCatalog).toContain(`${JSON.stringify(sourceString)}: ${JSON.stringify(germanString)}`)
    }
  })
})
