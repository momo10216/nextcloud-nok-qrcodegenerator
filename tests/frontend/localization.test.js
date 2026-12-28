import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const translations = JSON.parse(readFileSync('l10n/de.json', 'utf8')).translations
const appId = readFileSync('appinfo/info.xml', 'utf8').match(/<id>([^<]+)<\/id>/)?.[1]
const sourceFiles = [
  ['src/App.vue', /t\('nokqrcodegenerator',\s*'([^']+)'\)/g],
  ['src/components/QrTypeFields.vue', /t\('nokqrcodegenerator',\s*'([^']+)'\)/g],
  ['src/services/url.js', /t\('nokqrcodegenerator',\s*'([^']+)'\)/g],
  ['src/services/qrCode.js', /t\('nokqrcodegenerator',\s*'([^']+)'\)/g],
  ['lib/Controller/ApiController.php', /->t\('([^']+)'\)/g],
]

describe('German translations', () => {
  it('covers every app-owned source string and app metadata label', () => {
    const sourceStrings = [
      'URL QR-Code Generator',
      'Generate QR codes from URLs',
      'Generate QR codes from URLs with an optional center logo or text and download them as PNG or SVG.',
      'Generate QR codes from URLs, files, or vCards with an optional center logo or text and download them as PNG or SVG.',
      'Generate QR codes from URLs, files, vCards, or Wi-Fi networks with an optional center logo or text and download them as PNG or SVG.',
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
    expect(frontendCatalog).toContain('OC.L10N.register("nokqrcodegenerator"')

    for (const [sourceString, germanString] of Object.entries(translations)) {
      expect(frontendCatalog).toContain(`${JSON.stringify(sourceString)}: ${JSON.stringify(germanString)}`)
    }
  })

  it('uses the metadata app ID for app startup, navigation, and API requests', () => {
    const application = readFileSync('lib/AppInfo/Application.php', 'utf8')
    const metadata = readFileSync('appinfo/info.xml', 'utf8')
    const urlService = readFileSync('src/services/url.js', 'utf8')
    const frontendCatalog = readFileSync('l10n/de.js', 'utf8')
    const translationBuilder = readFileSync('scripts/build-translations.js', 'utf8')

    expect(appId).toBeTruthy()
    expect(application).toContain(`APP_ID = '${appId}'`)
    expect(metadata).toContain(`<route>${appId}.page.index</route>`)
    expect(urlService).toContain(`/apps/${appId}/api/validate`)
    expect(frontendCatalog).toContain(`OC.L10N.register("${appId}"`)
    expect(translationBuilder).toContain(`OC.L10N.register("${appId}"`)
  })
})
