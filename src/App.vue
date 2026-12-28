<script setup>
import { ref } from 'vue'
import { t } from '@nextcloud/l10n'
import { createQrSvg, downloadQrCode } from './services/qrCode'
import { isValidHttpUrl, validateUrlWithBackend } from './services/url'
import { buildQrPayload, QR_TYPES } from './services/qrTypes'
import QrTypeFields from './components/QrTypeFields.vue'

const url = ref('')
const qrType = ref(QR_TYPES.url)
const fileDataUrl = ref('')
const fileName = ref('')
const vcard = ref({
  prefix: '',
  firstName: '',
  middleName: '',
  lastName: '',
  suffix: '',
  maidenName: '',
  phoneticFirstName: '',
  phoneticMiddleName: '',
  phoneticLastName: '',
  nickname: '',
  organization: '',
  department: '',
  title: '',
  phone: '',
  email: '',
  address: '',
  phones: [],
  emails: [],
  addresses: [],
  urls: [],
  instantMessaging: [],
  socialProfiles: [],
  relations: [],
  birthdays: [],
  anniversary: '',
  note: '',
})
const wifi = ref({
  ssid: '',
  security: 'WPA',
  password: '',
  hidden: false,
})
const color = ref('#000000')
const centerMode = ref('none')
const centerText = ref('')
const logoDataUrl = ref('')
const logoName = ref('')
const generatedSvg = ref('')
const error = ref('')
const isGenerating = ref(false)

const allowedLogoTypes = ['image/png', 'image/jpeg', 'image/webp']
const maxLogoBytes = 2 * 1024 * 1024

function readLogo(file) {
  error.value = ''
  logoDataUrl.value = ''
  logoName.value = ''
  if (!file) {
    return
  }
  if (!allowedLogoTypes.includes(file.type)) {
    error.value = t('nokqrcodegenerator', 'Upload a PNG, JPEG, or WebP image.')
    return
  }
  if (file.size > maxLogoBytes) {
    error.value = t('nokqrcodegenerator', 'The logo must be 2 MB or smaller.')
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      logoDataUrl.value = reader.result
      logoName.value = file.name
    } else {
      error.value = t('nokqrcodegenerator', 'The uploaded logo could not be read.')
    }
  }
  reader.onerror = () => {
    error.value = t('nokqrcodegenerator', 'The uploaded logo could not be read.')
  }
  reader.readAsDataURL(file)
}

async function generate() {
  error.value = ''
  generatedSvg.value = ''
  let payload = ''

  if (qrType.value === QR_TYPES.url) {
    const normalizedUrl = url.value.trim()
    if (!isValidHttpUrl(normalizedUrl)) {
      error.value = t('nokqrcodegenerator', 'Enter a valid HTTP or HTTPS URL.')
      return
    }
    try {
      await validateUrlWithBackend(normalizedUrl)
    } catch (generationError) {
      error.value = generationError instanceof Error
        ? generationError.message
        : t('nokqrcodegenerator', 'The QR code could not be generated.')
      return
    }
    payload = buildQrPayload(QR_TYPES.url, { url: normalizedUrl })
  } else if (qrType.value === QR_TYPES.file) {
    if (!fileDataUrl.value) {
      error.value = t('nokqrcodegenerator', 'Upload a file first.')
      return
    }
    payload = buildQrPayload(QR_TYPES.file, { fileDataUrl: fileDataUrl.value })
  } else if (qrType.value === QR_TYPES.vcard) {
    payload = buildQrPayload(QR_TYPES.vcard, vcard.value)
    if (!payload.includes('FN:') || !payload.split('\n').some((line) => line.startsWith('FN:') && line !== 'FN:')) {
      error.value = t('nokqrcodegenerator', 'Enter at least one vCard name field.')
      return
    }
  } else if (qrType.value === QR_TYPES.wifi) {
    if (!wifi.value.ssid.trim()) {
      error.value = t('nokqrcodegenerator', 'Enter the Wi-Fi network name.')
      return
    }
    if (wifi.value.security !== 'nopass' && !wifi.value.password) {
      error.value = t('nokqrcodegenerator', 'Enter the Wi-Fi password.')
      return
    }
    payload = buildQrPayload(QR_TYPES.wifi, wifi.value)
  }

  if (centerMode.value === 'text' && !centerText.value.trim()) {
    error.value = t('nokqrcodegenerator', 'Enter the text to place in the center.')
    return
  }
  if (centerMode.value === 'logo' && !logoDataUrl.value) {
    error.value = t('nokqrcodegenerator', 'Upload a logo image first.')
    return
  }

  isGenerating.value = true
  try {
    generatedSvg.value = await createQrSvg(payload, {
      color: color.value,
      centerText: centerMode.value === 'text' ? centerText.value.trim() : '',
      logoDataUrl: centerMode.value === 'logo' ? logoDataUrl.value : '',
    })
  } catch (generationError) {
    error.value = generationError instanceof Error
      ? generationError.message
      : t('nokqrcodegenerator', 'The QR code could not be generated.')
  } finally {
    isGenerating.value = false
  }
}

async function download(format) {
  error.value = ''
  try {
    await downloadQrCode(generatedSvg.value, format)
  } catch (downloadError) {
    error.value = downloadError instanceof Error
      ? downloadError.message
      : t('nokqrcodegenerator', 'The download could not be created.')
  }
}
</script>

<template>
  <section class="qr-generator">
    <header class="qr-generator__header">
      <h1>{{ t('nokqrcodegenerator', 'QR Generator') }}</h1>
      <p>{{ t('nokqrcodegenerator', 'Create a QR code from a URL, file, vCard, or Wi-Fi network, then preview and download it.') }}</p>
    </header>

    <div class="qr-generator__layout">
      <div class="qr-generator__controls">
        <form class="qr-generator__form" @submit.prevent="generate">
          <fieldset>
            <legend>{{ t('nokqrcodegenerator', 'QR type') }}</legend>
            <label class="qr-generator__radio">
              <input v-model="qrType" type="radio" :value="QR_TYPES.url">
              {{ t('nokqrcodegenerator', 'URL') }}
            </label>
            <label class="qr-generator__radio">
              <input v-model="qrType" type="radio" :value="QR_TYPES.file">
              {{ t('nokqrcodegenerator', 'File') }}
            </label>
            <label class="qr-generator__radio">
              <input v-model="qrType" type="radio" :value="QR_TYPES.vcard">
              {{ t('nokqrcodegenerator', 'vCard') }}
            </label>
            <label class="qr-generator__radio">
              <input v-model="qrType" type="radio" :value="QR_TYPES.wifi">
              {{ t('nokqrcodegenerator', 'Wi-Fi') }}
            </label>
          </fieldset>

          <QrTypeFields
            :type="qrType"
            :url="url"
            :file-name="fileName"
            :vcard="vcard"
            :wifi="wifi"
            @update:url="url = $event"
            @update:file-data-url="fileDataUrl = $event"
            @update:file-name="fileName = $event"
            @update:vcard="vcard = $event"
            @update:wifi="wifi = $event"
            @file-error="error = $event"
          />

          <fieldset class="qr-generator__common-config">
            <legend>{{ t('nokqrcodegenerator', 'Common configuration') }}</legend>
            <label for="qr-color">{{ t('nokqrcodegenerator', 'QR code color') }}</label>
            <div class="qr-generator__color">
              <input id="qr-color" v-model="color" type="color" :aria-label="t('nokqrcodegenerator', 'QR code foreground color')">
              <span>{{ color.toUpperCase() }}</span>
            </div>

            <fieldset>
              <legend>{{ t('nokqrcodegenerator', 'Center content (optional)') }}</legend>
              <label class="qr-generator__radio">
                <input v-model="centerMode" type="radio" value="none">
                {{ t('nokqrcodegenerator', 'None') }}
              </label>
              <label class="qr-generator__radio">
                <input v-model="centerMode" type="radio" value="text">
                {{ t('nokqrcodegenerator', 'Text') }}
              </label>
              <label class="qr-generator__radio">
                <input v-model="centerMode" type="radio" value="logo">
                {{ t('nokqrcodegenerator', 'Logo') }}
              </label>
            </fieldset>

            <div v-if="centerMode === 'text'" class="qr-generator__center-field">
              <label for="center-text">{{ t('nokqrcodegenerator', 'Center text') }}</label>
              <input id="center-text" v-model="centerText" type="text" maxlength="12" :placeholder="t('nokqrcodegenerator', 'Short text')">
            </div>
            <div v-if="centerMode === 'logo'" class="qr-generator__center-field">
              <label for="center-logo">{{ t('nokqrcodegenerator', 'Upload logo (PNG, JPEG, or WebP; up to 2 MB)') }}</label>
              <input id="center-logo" type="file" accept="image/png,image/jpeg,image/webp" @change="readLogo($event.target.files[0])">
              <span v-if="logoName" class="qr-generator__filename">{{ logoName }}</span>
            </div>
          </fieldset>

          <button class="primary" type="submit" :disabled="isGenerating">
            {{ isGenerating ? t('nokqrcodegenerator', 'Generating…') : t('nokqrcodegenerator', 'Generate QR code') }}
          </button>
        </form>

        <p v-if="error" class="qr-generator__error" role="alert">{{ error }}</p>
      </div>

      <section class="qr-generator__result" aria-live="polite">
        <h2>{{ t('nokqrcodegenerator', 'Preview') }}</h2>
        <template v-if="generatedSvg">
          <img class="qr-generator__preview" :src="`data:image/svg+xml;charset=utf-8,${encodeURIComponent(generatedSvg)}`" :alt="t('nokqrcodegenerator', 'Generated QR code')">
          <div class="qr-generator__downloads">
            <button type="button" @click="download('png')">{{ t('nokqrcodegenerator', 'Download PNG') }}</button>
            <button type="button" @click="download('svg')">{{ t('nokqrcodegenerator', 'Download SVG') }}</button>
          </div>
        </template>
        <p v-else class="qr-generator__placeholder">{{ t('nokqrcodegenerator', 'Generate a QR code to see its preview and download options.') }}</p>
      </section>
    </div>
  </section>
</template>
