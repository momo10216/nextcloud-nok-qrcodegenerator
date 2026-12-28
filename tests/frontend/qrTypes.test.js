import { describe, expect, it } from 'vitest'
import {
  buildFilePayload,
  buildQrPayload,
  buildUrlPayload,
  buildVCardPayload,
  buildWiFiPayload,
  buildWifiPayload,
  QR_TYPES,
} from '../../src/services/qrTypes'

describe('QR payload types', () => {
  it('builds URL payloads', () => {
    expect(buildUrlPayload('  https://example.com/test  ')).toBe('https://example.com/test')
    expect(buildQrPayload(QR_TYPES.url, { url: 'https://example.com' })).toBe('https://example.com')
  })

  it('builds file data URL payloads', () => {
    expect(buildFilePayload('data:text/plain;base64,aGVsbG8=')).toBe('data:text/plain;base64,aGVsbG8=')
  })

  it('builds escaped Wi-Fi payloads', () => {
    expect(buildWiFiPayload({
      ssid: 'Office;Guest',
      security: 'WPA',
      password: 'p:a;ss,word',
      hidden: true,
    })).toBe('WIFI:T:WPA;S:Office\\;Guest;P:p\\:a\\;ss\\,word;H:true;;')
  })

  it('supports open Wi-Fi networks and both payload helper names', () => {
    expect(buildWiFiPayload({ ssid: 'Guest', security: 'nopass' })).toBe('WIFI:T:nopass;S:Guest;;')
    expect(buildWifiPayload({ ssid: 'Guest', security: 'WEP', password: 'secret' }))
      .toBe('WIFI:T:WEP;S:Guest;P:secret;;')
  })

  it('builds Wi-Fi payloads through the generic builder', () => {
    expect(buildQrPayload(QR_TYPES.wifi, {
      ssid: 'Home',
      security: 'WPA',
      password: 'secret',
      hidden: false,
    })).toBe('WIFI:T:WPA;S:Home;P:secret;;')
  })

  it('builds an escaped vCard payload', () => {
    const payload = buildVCardPayload({
      firstName: 'Ada',
      lastName: 'Lovelace',
      organization: 'Analytical;Engine',
      phone: '+41 123',
      email: 'ada@example.com',
      address: 'London',
    })

    expect(payload).toContain('BEGIN:VCARD')
    expect(payload).toContain('N:Lovelace;Ada;;;')
    expect(payload).toContain('FN:Ada Lovelace')
    expect(payload).toContain('ORG:Analytical\\;Engine')
    expect(payload).toContain('END:VCARD')
  })

  it('supports Android and iPhone contact fields', () => {
    const payload = buildVCardPayload({
      prefix: 'Dr.',
      firstName: 'Ada',
      middleName: 'Byron',
      lastName: 'Lovelace',
      suffix: 'PhD',
      nickname: 'Enchantress',
      phoneticFirstName: 'Ay-da',
      organization: 'Analytical Engines',
      department: 'Research',
      title: 'Engineer',
      phones: [{ type: 'mobile', value: '+41 123' }, { type: 'work fax', value: '+41 456' }],
      emails: [{ type: 'work', value: 'ada@example.com' }],
      addresses: [{ type: 'work', poBox: '10', extended: 'Suite 1', street: 'Main St', locality: 'London', region: 'Greater London', postalCode: 'E1', country: 'UK' }],
      urls: [{ type: 'homepage', value: 'https://example.com' }],
      instantMessaging: [{ service: 'whatsapp', value: 'ada.chat' }],
      socialProfiles: [{ service: 'linkedin', value: 'ada-lovelace' }],
      relations: [{ type: 'spouse', value: 'William King-Noel' }],
      birthdays: [{ type: 'birthday', value: '1815-12-10' }],
      anniversary: '1835-07-08',
      note: 'Computer pioneer',
    })

    expect(payload).toContain('N:Lovelace;Ada;Byron;Dr.;PhD')
    expect(payload).toContain('FN:Dr. Ada Byron Lovelace PhD')
    expect(payload).toContain('NICKNAME:Enchantress')
    expect(payload).toContain('X-PHONETIC-FIRST-NAME:Ay-da')
    expect(payload).toContain('ORG:Analytical Engines;Research')
    expect(payload).toContain('TEL;TYPE=MOBILE:+41 123')
    expect(payload).toContain('TEL;TYPE=WORK,FAX:+41 456')
    expect(payload).toContain('EMAIL;TYPE=WORK:ada@example.com')
    expect(payload).toContain('ADR;TYPE=WORK:10;Suite 1;Main St;London;Greater London;E1;UK')
    expect(payload).toContain('URL;TYPE=HOMEPAGE:https://example.com')
    expect(payload).toContain('X-WHATSAPP:ada.chat')
    expect(payload).toContain('X-SOCIALPROFILE;TYPE=LINKEDIN:ada-lovelace')
    expect(payload).toContain('RELATED;TYPE=SPOUSE:William King-Noel')
    expect(payload).toContain('BDAY:1815-12-10')
    expect(payload).toContain('ANNIVERSARY:1835-07-08')
    expect(payload).toContain('NOTE:Computer pioneer')
  })
})
