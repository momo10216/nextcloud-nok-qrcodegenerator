export const QR_TYPES = {
  url: 'url',
  file: 'file',
  vcard: 'vcard',
  wifi: 'wifi',
}

export const MAX_EMBEDDED_FILE_BYTES = 800

export function buildUrlPayload(value) {
  return value.trim()
}

export function buildFilePayload(fileDataUrl) {
  return fileDataUrl
}

export function escapeVCardValue(value) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
}

export function escapeWiFiValue(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/:/g, '\\:')
    .replace(/"/g, '\\"')
}

export function buildWiFiPayload({
  ssid = '',
  name = '',
  type,
  security,
  authType,
  password = '',
  hidden = false,
} = {}) {
  const networkName = ssid || name
  const normalizedSecurity = String(security ?? authType ?? type ?? 'WPA').trim()
  const securityKey = normalizedSecurity.toUpperCase()
  const auth = securityKey === 'NOPASS'
    ? 'nopass'
    : ['WEP', 'WPA', 'WPA2', 'WPA3'].includes(securityKey)
      ? (securityKey === 'WEP' ? 'WEP' : 'WPA')
      : 'WPA'
  const fields = [
    `T:${auth}`,
    `S:${escapeWiFiValue(networkName)}`,
  ]
  if (auth !== 'nopass') {
    fields.push(`P:${escapeWiFiValue(password)}`)
  }
  if (hidden === true || hidden === 'true' || hidden === 1) {
    fields.push('H:true')
  }
  return `WIFI:${fields.join(';')};;`
}

export function buildWifiPayload(values) {
  return buildWiFiPayload(values)
}

function escapeVCardType(value) {
  return value?.trim().toUpperCase().replace(/\s+/g, ',') || 'OTHER'
}

export function buildVCardPayload({
  prefix = '',
  firstName = '',
  middleName = '',
  lastName = '',
  suffix = '',
  maidenName = '',
  phoneticFirstName = '',
  phoneticMiddleName = '',
  phoneticLastName = '',
  nickname = '',
  organization = '',
  department = '',
  title = '',
  phone = '',
  email = '',
  address = '',
  phones = [],
  emails = [],
  addresses = [],
  urls = [],
  instantMessaging = [],
  socialProfiles = [],
  relations = [],
  birthdays = [],
  anniversary = '',
  note = '',
} = {}) {
  const prefixEsc = escapeVCardValue(prefix.trim())
  const first = escapeVCardValue(firstName.trim())
  const middle = escapeVCardValue(middleName.trim())
  const last = escapeVCardValue(lastName.trim())
  const suffixEsc = escapeVCardValue(suffix.trim())
  const fullName = [prefix.trim(), firstName.trim(), middleName.trim(), lastName.trim(), suffix.trim()].filter(Boolean).join(' ')

  const fields = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${last};${first};${middle};${prefixEsc};${suffixEsc}`,
    `FN:${escapeVCardValue(fullName)}`,
  ]

  if (nickname.trim()) fields.push(`NICKNAME:${escapeVCardValue(nickname.trim())}`)
  if (maidenName.trim()) fields.push(`X-MAIDEN-NAME:${escapeVCardValue(maidenName.trim())}`)
  if (phoneticFirstName.trim()) fields.push(`X-PHONETIC-FIRST-NAME:${escapeVCardValue(phoneticFirstName.trim())}`)
  if (phoneticMiddleName.trim()) fields.push(`X-PHONETIC-MIDDLE-NAME:${escapeVCardValue(phoneticMiddleName.trim())}`)
  if (phoneticLastName.trim()) fields.push(`X-PHONETIC-LAST-NAME:${escapeVCardValue(phoneticLastName.trim())}`)
  if (organization.trim()) {
    fields.push(`ORG:${escapeVCardValue(organization.trim())}${department.trim() ? `;${escapeVCardValue(department.trim())}` : ''}`)
  }
  if (department.trim() && !organization.trim()) fields.push(`ORG:;${escapeVCardValue(department.trim())}`)
  if (title.trim()) fields.push(`TITLE:${escapeVCardValue(title.trim())}`)

  const phoneEntries = phones.length ? phones : (phone.trim() ? [{ type: 'mobile', value: phone }] : [])
  for (const entry of phoneEntries) {
    if (entry.value?.trim()) {
      fields.push(`TEL;TYPE=${escapeVCardType(entry.type)}:${escapeVCardValue(entry.value.trim())}`)
    }
  }
  const emailEntries = emails.length ? emails : (email.trim() ? [{ type: 'internet', value: email }] : [])
  for (const entry of emailEntries) {
    if (entry.value?.trim()) {
      fields.push(`EMAIL;TYPE=${escapeVCardType(entry.type)}:${escapeVCardValue(entry.value.trim())}`)
    }
  }
  const addressEntries = addresses.length ? addresses : (address.trim() ? [{ type: 'home', street: address }] : [])
  for (const entry of addressEntries) {
    const street = entry.street?.trim() || ''
    const poBox = entry.poBox?.trim() || ''
    const extended = entry.extended?.trim() || ''
    const locality = entry.locality?.trim() || ''
    const region = entry.region?.trim() || ''
    const postalCode = entry.postalCode?.trim() || ''
    const country = entry.country?.trim() || ''
    if ([street, poBox, extended, locality, region, postalCode, country].some(Boolean)) {
      fields.push(`ADR;TYPE=${escapeVCardType(entry.type)}:${escapeVCardValue(poBox)};${escapeVCardValue(extended)};${escapeVCardValue(street)};${escapeVCardValue(locality)};${escapeVCardValue(region)};${escapeVCardValue(postalCode)};${escapeVCardValue(country)}`)
    }
  }
  for (const entry of urls) {
    if (entry.value?.trim()) fields.push(`URL;TYPE=${escapeVCardType(entry.type)}:${escapeVCardValue(entry.value.trim())}`)
  }
  for (const entry of instantMessaging) {
    if (entry.value?.trim()) fields.push(`X-${entry.service?.toUpperCase() || 'IM'}:${escapeVCardValue(entry.value.trim())}`)
  }
  for (const entry of socialProfiles) {
    if (entry.value?.trim()) fields.push(`X-SOCIALPROFILE;TYPE=${escapeVCardType(entry.service)}:${escapeVCardValue(entry.value.trim())}`)
  }
  for (const entry of relations) {
    if (entry.value?.trim()) fields.push(`RELATED;TYPE=${escapeVCardType(entry.type)}:${escapeVCardValue(entry.value.trim())}`)
  }
  for (const entry of birthdays) {
    if (entry.value?.trim()) {
      fields.push(entry.type === 'birthday' ? `BDAY:${escapeVCardValue(entry.value.trim())}` : `X-${entry.type?.toUpperCase() || 'OTHER'}:${escapeVCardValue(entry.value.trim())}`)
    }
  }
  if (anniversary.trim()) fields.push(`ANNIVERSARY:${escapeVCardValue(anniversary.trim())}`)
  if (note.trim()) fields.push(`NOTE:${escapeVCardValue(note.trim())}`)

  fields.push('END:VCARD')
  return fields.join('\n')
}

export function buildQrPayload(type, values) {
  if (type === QR_TYPES.file) {
    return buildFilePayload(values.fileDataUrl)
  }
  if (type === QR_TYPES.vcard) {
    return buildVCardPayload(values)
  }
  if (type === QR_TYPES.wifi) {
    return buildWiFiPayload(values)
  }
  return buildUrlPayload(values.url)
}
