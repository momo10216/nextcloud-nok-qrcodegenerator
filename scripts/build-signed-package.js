import { copyFile, cp, mkdir, mkdtemp, readFile, rename, rm, stat } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectDirectory = fileURLToPath(new URL('..', import.meta.url))
const envFile = join(projectDirectory, '.env')
try {
  await stat(envFile)
  process.loadEnvFile(envFile)
} catch (error) {
  if (error.code !== 'ENOENT') {
    throw error
  }
}

const signingDirectory = process.env.APP_SIGNING_DIR
const nextcloudRoot = resolve(process.env.NEXTCLOUD_ROOT ?? '/var/www/nextcloud')

if (!signingDirectory) {
  throw new Error('Set APP_SIGNING_DIR to the directory containing the app signing key and certificate.')
}

const privateKey = resolve(signingDirectory, 'nokqrcodegenerator.key')
const certificate = resolve(signingDirectory, 'nokqrcodegenerator.crt')
const occ = join(nextcloudRoot, 'occ')

for (const file of [privateKey, certificate, occ]) {
  try {
    await stat(file)
  } catch (error) {
    throw new Error(`Cannot access required signing file ${file}: ${error.message}`, { cause: error })
  }
}

const archiveName = `nokqrcodegenerator-${await readAppVersion()}.tar.gz`
const outputDirectory = join(projectDirectory, 'dist')
const outputArchive = join(outputDirectory, archiveName)
await mkdir(outputDirectory, { recursive: true })
const runtimePaths = ['appinfo', 'css', 'img', 'js', 'l10n', 'lib', 'templates']

execFileSync('tar', [
  '-czf',
  outputArchive,
  'appinfo', 'css', 'img', 'js', 'l10n', 'lib', 'templates', 'LICENSE'
], {
  stdio: 'inherit',
})

console.log(`Created package: ${outputArchive}`)
// openssl dgst -sha512 -sign `${privateKey}` `${outputArchive}` | openssl base64 > `${outputArchive}.sign`
execFileSync('openssl', ['dgst', '-sha512', '-sign', privateKey, '-out',`${outputArchive}.sign.bin`, outputArchive], { stdio: 'inherit' })
execFileSync('openssl', ['base64', '-in', `${outputArchive}.sign.bin`, '-out',`${outputArchive}.sign`], { stdio: 'inherit' })
await rm(`${outputArchive}.sign.bin`, { recursive: true, force: true })
console.log(`Created signature: ${outputArchive}.sign`)

async function readAppVersion() {
  const info = await readFile(join(projectDirectory, 'appinfo/info.xml'), 'utf8')
  const version = info.match(/<version>([^<]+)<\/version>/)?.[1]
  if (!version) {
    throw new Error('Could not read the app version from appinfo/info.xml.')
  }
  return version
}
