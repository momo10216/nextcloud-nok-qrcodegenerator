<script setup>
import { ref } from 'vue'
import { t } from '@nextcloud/l10n'
import { createQrSvg, downloadQrCode } from './services/qrCode'
import { isValidHttpUrl, validateUrlWithBackend } from './services/url'

const url = ref('')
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
    error.value = t('nokqrgenerator', 'Upload a PNG, JPEG, or WebP image.')
    return
  }
  if (file.size > maxLogoBytes) {
    error.value = t('nokqrgenerator', 'The logo must be 2 MB or smaller.')
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      logoDataUrl.value = reader.result
      logoName.value = file.name
    } else {
      error.value = t('nokqrgenerator', 'The uploaded logo could not be read.')
    }
  }
  reader.onerror = () => {
    error.value = t('nokqrgenerator', 'The uploaded logo could not be read.')
  }
  reader.readAsDataURL(file)
}

async function generate() {
  error.value = ''
  generatedSvg.value = ''
  const normalizedUrl = url.value.trim()
  if (!isValidHttpUrl(normalizedUrl)) {
    error.value = t('nokqrgenerator', 'Enter a valid HTTP or HTTPS URL.')
    return
  }
  if (centerMode.value === 'text' && !centerText.value.trim()) {
    error.value = t('nokqrgenerator', 'Enter the text to place in the center.')
    return
  }
  if (centerMode.value === 'logo' && !logoDataUrl.value) {
    error.value = t('nokqrgenerator', 'Upload a logo image first.')
    return
  }

  isGenerating.value = true
  try {
    await validateUrlWithBackend(normalizedUrl)
    generatedSvg.value = await createQrSvg(normalizedUrl, {
      color: color.value,
      centerText: centerMode.value === 'text' ? centerText.value.trim() : '',
      logoDataUrl: centerMode.value === 'logo' ? logoDataUrl.value : '',
    })
  } catch (generationError) {
    error.value = generationError instanceof Error
      ? generationError.message
      : t('nokqrgenerator', 'The QR code could not be generated.')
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
      : t('nokqrgenerator', 'The download could not be created.')
  }
}
</script>

<template>
  <section class="qr-generator">
    <header class="qr-generator__header">
      <h1>{{ t('nokqrgenerator', 'URL QR Generator') }}</h1>
      <p>{{ t('nokqrgenerator', 'Create a QR code from a URL, then preview and download it.') }}</p>
    </header>

    <div class="qr-generator__layout">
      <div class="qr-generator__controls">
        <form class="qr-generator__form" @submit.prevent="generate">
          <label for="qr-url">{{ t('nokqrgenerator', 'URL') }}</label>
          <input id="qr-url" v-model="url" type="url" placeholder="https://example.com" autocomplete="off" required>

          <label for="qr-color">{{ t('nokqrgenerator', 'QR code color') }}</label>
          <div class="qr-generator__color">
            <input id="qr-color" v-model="color" type="color" :aria-label="t('nokqrgenerator', 'QR code foreground color')">
            <span>{{ color.toUpperCase() }}</span>
          </div>

          <fieldset>
            <legend>{{ t('nokqrgenerator', 'Center content (optional)') }}</legend>
            <label class="qr-generator__radio">
              <input v-model="centerMode" type="radio" value="none">
              {{ t('nokqrgenerator', 'None') }}
            </label>
            <label class="qr-generator__radio">
              <input v-model="centerMode" type="radio" value="text">
              {{ t('nokqrgenerator', 'Text') }}
            </label>
            <label class="qr-generator__radio">
              <input v-model="centerMode" type="radio" value="logo">
              {{ t('nokqrgenerator', 'Logo') }}
            </label>
          </fieldset>

          <div v-if="centerMode === 'text'" class="qr-generator__center-field">
            <label for="center-text">{{ t('nokqrgenerator', 'Center text') }}</label>
            <input id="center-text" v-model="centerText" type="text" maxlength="12" :placeholder="t('nokqrgenerator', 'Short text')">
          </div>
          <div v-if="centerMode === 'logo'" class="qr-generator__center-field">
            <label for="center-logo">{{ t('nokqrgenerator', 'Upload logo (PNG, JPEG, or WebP; up to 2 MB)') }}</label>
            <input id="center-logo" type="file" accept="image/png,image/jpeg,image/webp" @change="readLogo($event.target.files[0])">
            <span v-if="logoName" class="qr-generator__filename">{{ logoName }}</span>
          </div>

          <button class="primary" type="submit" :disabled="isGenerating">
            {{ isGenerating ? t('nokqrgenerator', 'Generating…') : t('nokqrgenerator', 'Generate QR code') }}
          </button>
        </form>

        <p v-if="error" class="qr-generator__error" role="alert">{{ error }}</p>
      </div>

      <section class="qr-generator__result" aria-live="polite">
        <h2>{{ t('nokqrgenerator', 'Preview') }}</h2>
        <template v-if="generatedSvg">
          <img class="qr-generator__preview" :src="`data:image/svg+xml;charset=utf-8,${encodeURIComponent(generatedSvg)}`" :alt="t('nokqrgenerator', 'Generated QR code')">
          <div class="qr-generator__downloads">
            <button type="button" @click="download('png')">{{ t('nokqrgenerator', 'Download PNG') }}</button>
            <button type="button" @click="download('svg')">{{ t('nokqrgenerator', 'Download SVG') }}</button>
          </div>
        </template>
        <p v-else class="qr-generator__placeholder">{{ t('nokqrgenerator', 'Generate a QR code to see its preview and download options.') }}</p>
      </section>
    </div>
  </section>
</template>
