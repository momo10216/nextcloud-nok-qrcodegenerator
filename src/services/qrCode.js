import QRCode from 'qrcode'
import { t } from '@nextcloud/l10n'

const OUTPUT_SIZE = 320
const MAX_CENTER_TEXT_LENGTH = 12

function escapeXml(value) {
  return value.replace(/[<>&"']/g, (character) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    '"': '&quot;',
    "'": '&apos;',
  })[character])
}

function getSvgDimensions(svg) {
  const match = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)
  if (!match) {
    throw new Error(t('nokqrcodegenerator', 'The QR code generator returned an unsupported SVG.'))
  }
  return { width: Number(match[1]), height: Number(match[2]) }
}

export async function createQrSvg(value, { color = '#000000', centerText = '', logoDataUrl = '' } = {}) {
  let svg
  try {
    svg = await QRCode.toString(value, {
      type: 'svg',
      errorCorrectionLevel: 'H',
      margin: 2,
      width: OUTPUT_SIZE,
      color: { dark: color, light: '#FFFFFF' },
    })
  } catch (error) {
    console.error('QR code generation failed.', error)
    throw new Error(t('nokqrcodegenerator', 'The QR code could not be generated.'))
  }

  if (!centerText && !logoDataUrl) {
    return svg
  }

  const { width, height } = getSvgDimensions(svg)
  const centerX = width / 2
  const centerY = height / 2
  const backSize = Math.min(width, height) * 0.25
  const imageSize = Math.min(width, height) * 0.19
  const background = `<rect x="${centerX - backSize / 2}" y="${centerY - backSize / 2}" width="${backSize}" height="${backSize}" rx="${backSize * 0.08}" fill="#FFFFFF"/>`
  let content = ''

  if (logoDataUrl) {
    if (!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(logoDataUrl)) {
      throw new Error(t('nokqrcodegenerator', 'The uploaded logo format is not supported.'))
    }
    content = `<image href="${logoDataUrl}" x="${centerX - imageSize / 2}" y="${centerY - imageSize / 2}" width="${imageSize}" height="${imageSize}" preserveAspectRatio="xMidYMid meet"/>`
  } else {
    const text = escapeXml(centerText.slice(0, MAX_CENTER_TEXT_LENGTH))
    const fontSize = Math.min(backSize * 0.45, backSize / Math.max(1, text.length) * 1.5)
    content = `<text x="${centerX}" y="${centerY}" fill="${color}" font-family="sans-serif" font-size="${fontSize}" font-weight="700" text-anchor="middle" dominant-baseline="central">${text}</text>`
  }

  return svg.replace('</svg>', `${background}${content}</svg>`)
}

function svgToPng(svg) {
  return new Promise((resolve, reject) => {
    const svgUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
    const image = new Image()
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = OUTPUT_SIZE
        canvas.height = OUTPUT_SIZE
        const context = canvas.getContext('2d')
        if (!context) {
          throw new Error(t('nokqrcodegenerator', 'The browser could not prepare a PNG canvas.'))
        }
        context.drawImage(image, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE)
        URL.revokeObjectURL(svgUrl)
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob)
          } else {
            reject(new Error(t('nokqrcodegenerator', 'The browser could not create a PNG image.')))
          }
        }, 'image/png')
      } catch (error) {
        URL.revokeObjectURL(svgUrl)
        console.error('QR code PNG rendering failed.', error)
        reject(new Error(t('nokqrcodegenerator', 'The browser could not create a PNG image.')))
      }
    }
    image.onerror = () => {
      URL.revokeObjectURL(svgUrl)
      reject(new Error(t('nokqrcodegenerator', 'The browser could not render the QR code.')))
    }
    image.src = svgUrl
  })
}

function triggerDownload(blob, filename) {
  const downloadUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = downloadUrl
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0)
}

export async function downloadQrCode(svg, format) {
  if (format === 'svg') {
    triggerDownload(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), 'qr-code.svg')
    return
  }
  if (format !== 'png') {
    throw new Error(t('nokqrcodegenerator', 'Unsupported download format.'))
  }
  triggerDownload(await svgToPng(svg), 'qr-code.png')
}
