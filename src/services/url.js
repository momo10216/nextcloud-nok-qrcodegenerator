import { t } from '@nextcloud/l10n'

export function isValidHttpUrl(value) {
  try {
    const url = new URL(value.trim())
    return (url.protocol === 'http:' || url.protocol === 'https:') && Boolean(url.hostname)
  } catch {
    return false
  }
}

export async function validateUrlWithBackend(value) {
  let response
  let result
  try {
    response = await fetch(OC.generateUrl('/apps/nokqrcodegenerator/api/validate'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        requesttoken: OC.requestToken,
      },
      body: new URLSearchParams({ url: value }),
    })
    result = await response.json()
  } catch (error) {
    console.error('URL validation request failed.', error)
    throw new Error(t('nokqrcodegenerator', 'The server could not validate this URL.'))
  }

  if (!response.ok || !result?.valid) {
    throw new Error(typeof result?.message === 'string'
      ? result.message
      : t('nokqrcodegenerator', 'Enter a valid HTTP or HTTPS URL.'))
  }
}
