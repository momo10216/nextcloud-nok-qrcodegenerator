import { afterEach, describe, expect, it, vi } from 'vitest'
import { downloadQrCode } from '../../src/services/qrCode'

describe('QR code downloads', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('downloads the generated SVG without changing its content', async () => {
    const createObjectURL = vi.fn(() => 'blob:svg')
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    let downloadLink
    const createElement = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tag, ...args) => {
      const element = createElement(tag, ...args)
      if (tag === 'a') {
        downloadLink = element
      }
      return element
    })

    await downloadQrCode('<svg>qr</svg>', 'svg')

    expect(createObjectURL.mock.calls[0][0].type).toBe('image/svg+xml;charset=utf-8')
    expect(downloadLink.download).toBe('qr-code.svg')
    expect(click).toHaveBeenCalledOnce()
  })

  it('renders the same SVG to a PNG before downloading', async () => {
    const createObjectURL = vi.fn()
      .mockReturnValueOnce('blob:svg')
      .mockReturnValueOnce('blob:png')
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() })
    vi.stubGlobal('Image', class {
      set src(_value) {
        this.onload()
      }
    })
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => ({ drawImage: vi.fn() }),
      toBlob: (callback, type) => callback(new Blob(['png'], { type })),
    }
    let downloadLink
    const createElement = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tag, ...args) => {
      if (tag === 'canvas') {
        return canvas
      }
      const element = createElement(tag, ...args)
      if (tag === 'a') {
        downloadLink = element
      }
      return element
    })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    await downloadQrCode('<svg>qr</svg>', 'png')

    expect(canvas.width).toBe(320)
    expect(canvas.height).toBe(320)
    expect(createObjectURL.mock.calls[1][0].type).toBe('image/png')
    expect(downloadLink.download).toBe('qr-code.png')
    expect(click).toHaveBeenCalledOnce()
  })
})
