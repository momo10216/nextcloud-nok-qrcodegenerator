import { describe, expect, it, vi } from 'vitest'
import { isValidHttpUrl, validateUrlWithBackend } from '../../src/services/url'

describe('URL validation', () => {
  it('accepts HTTP and HTTPS URLs only', () => {
    expect(isValidHttpUrl('https://example.com/path')).toBe(true)
    expect(isValidHttpUrl('http://example.com')).toBe(true)
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false)
    expect(isValidHttpUrl('not a url')).toBe(false)
  })

  it('surfaces backend validation errors', async () => {
    vi.stubGlobal('OC', { generateUrl: (path) => path, requestToken: 'token' })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ valid: false, message: 'Enter a valid HTTP or HTTPS URL.' }),
    }))

    await expect(validateUrlWithBackend('https://example.com')).rejects.toThrow('Enter a valid HTTP or HTTPS URL.')

    vi.unstubAllGlobals()
  })
})
