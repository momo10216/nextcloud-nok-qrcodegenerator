import { describe, expect, it } from 'vitest'
import { createQrSvg } from '../../src/services/qrCode'

describe('QR SVG generation', () => {
  it('uses the requested foreground color and adds escaped center text', async () => {
    const svg = await createQrSvg('https://example.com', {
      color: '#123456',
      centerText: '<QR>',
    })

    expect(svg).toContain('#123456')
    expect(svg).toContain('stroke="#123456"')
    expect(svg).toContain('&lt;QR&gt;')
  })

  it('embeds supported logo data and rejects unsafe formats', async () => {
    const svg = await createQrSvg('https://example.com', {
      logoDataUrl: 'data:image/png;base64,aGVsbG8=',
    })
    expect(svg).toContain('data:image/png;base64,aGVsbG8=')
    await expect(createQrSvg('https://example.com', {
      logoDataUrl: 'data:image/svg+xml;base64,PHN2Zz4=',
    })).rejects.toThrow('The uploaded logo format is not supported.')
  })
})
