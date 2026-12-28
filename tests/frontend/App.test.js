import { createApp, nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/App.vue'

vi.mock('../../src/services/qrCode', () => ({
  createQrSvg: vi.fn().mockResolvedValue('<svg></svg>'),
  downloadQrCode: vi.fn(),
}))
vi.mock('../../src/services/url', () => ({
  isValidHttpUrl: (value) => value.startsWith('https://'),
  validateUrlWithBackend: vi.fn().mockResolvedValue(undefined),
}))

describe('QR generator form', () => {
  let app
  let root

  afterEach(() => {
    app?.unmount()
    root?.remove()
    app = undefined
    root = undefined
    vi.clearAllMocks()
  })

  function mountApp() {
    root = document.createElement('div')
    document.body.append(root)
    app = createApp(App)
    app.mount(root)
    return root
  }

  async function setInputValue(element, value) {
    element.value = value
    element.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
  }

  it('shows a validation error and does not generate for an invalid URL', async () => {
    const appRoot = mountApp()
    expect(appRoot.querySelector('#qr-url').autocomplete).toBe('off')
    const layout = appRoot.querySelector('.qr-generator__layout')
    expect(layout.children[0].classList.contains('qr-generator__controls')).toBe(true)
    expect(layout.children[1].classList.contains('qr-generator__result')).toBe(true)

    await setInputValue(appRoot.querySelector('#qr-url'), 'invalid')
    appRoot.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    await nextTick()

    expect(appRoot.querySelector('[role="alert"]').textContent).toContain('Enter a valid HTTP or HTTPS URL.')
    expect(appRoot.querySelector('.qr-generator__preview')).toBeNull()
  })

  it('generates a preview and exposes both download formats', async () => {
    const appRoot = mountApp()
    await setInputValue(appRoot.querySelector('#qr-url'), 'https://example.com')
    appRoot.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    await vi.waitFor(() => expect(appRoot.querySelector('.qr-generator__preview')).not.toBeNull())

    expect(appRoot.querySelector('img[alt="Generated QR code"]')).not.toBeNull()
    expect(appRoot.textContent).toContain('Download PNG')
    expect(appRoot.textContent).toContain('Download SVG')
  })

  it('defaults to URL and exposes File and vCard type inputs', async () => {
    const appRoot = mountApp()
    const urlType = appRoot.querySelector('input[type="radio"][value="url"]')
    const fileType = appRoot.querySelectorAll('input[type="radio"]')[1]
    const vcardType = appRoot.querySelectorAll('input[type="radio"]')[2]

    expect(urlType.checked).toBe(true)
    expect(appRoot.querySelector('#qr-url')).not.toBeNull()

    fileType.checked = true
    fileType.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(appRoot.querySelector('#qr-file')).not.toBeNull()

    vcardType.checked = true
    vcardType.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(appRoot.querySelector('#vcard-first-name')).not.toBeNull()
    expect(appRoot.textContent).toContain('Phone numbers')
    expect(appRoot.textContent).toContain('Email addresses')
  })

  it('validates and generates a Wi-Fi QR code', async () => {
    const appRoot = mountApp()
    const wifiType = appRoot.querySelectorAll('input[type="radio"]')[3]

    wifiType.checked = true
    wifiType.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()

    expect(appRoot.querySelector('#qr-wifi-ssid')).not.toBeNull()
    expect(appRoot.querySelector('#vcard-first-name')).toBeNull()
    appRoot.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    await nextTick()
    expect(appRoot.querySelector('[role="alert"]').textContent).toContain('Enter the Wi-Fi network name.')

    await setInputValue(appRoot.querySelector('#qr-wifi-ssid'), 'Home network')
    await setInputValue(appRoot.querySelector('#qr-wifi-password'), 'secret')
    appRoot.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    await vi.waitFor(() => expect(appRoot.querySelector('.qr-generator__preview')).not.toBeNull())
  })
})
