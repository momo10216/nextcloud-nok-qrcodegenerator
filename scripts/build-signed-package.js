import { copyFile, cp, mkdir, mkdtemp, readFile, rename, rm, stat } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectDirectory = fileURLToPath(new URL('..', import.meta.url))
const signingDirectory = process.env.APP_SIGNING_DIR
const nextcloudRoot = resolve(process.env.NEXTCLOUD_ROOT ?? '/var/www/nextcloud')

if (!signingDirectory) {
  throw new Error('Set APP_SIGNING_DIR to the directory containing the app signing key and certificate.')
}

const privateKey = resolve(signingDirectory, 'nokqrgenerator.key')
const certificate = resolve(signingDirectory, 'nokqrgenerator.crt')
const occ = join(nextcloudRoot, 'occ')

for (const file of [privateKey, certificate, occ]) {
  try {
    await stat(file)
  } catch (error) {
    throw new Error(`Cannot access required signing file ${file}: ${error.message}`, { cause: error })
  }
}

const archiveName = `nokqrcodegenerator-${await readAppVersion()}.zip`
const outputDirectory = join(projectDirectory, 'dist')
const outputArchive = join(outputDirectory, archiveName)
const temporaryDirectory = await mkdtemp(join(tmpdir(), 'nokqrcodegenerator-release-'))
const appDirectory = join(temporaryDirectory, 'nokqrcodegenerator')
const temporaryArchive = join(temporaryDirectory, archiveName)
const runtimePaths = ['appinfo', 'css', 'img', 'js', 'l10n', 'lib', 'templates']

try {
  await mkdir(appDirectory)
  for (const runtimePath of runtimePaths) {
    await cp(join(projectDirectory, runtimePath), join(appDirectory, runtimePath), { recursive: true })
  }
  await copyFile(join(projectDirectory, 'LICENSE'), join(appDirectory, 'LICENSE'))

  execFileSync('php', [
    occ,
    'integrity:sign-app',
    `--privateKey=${privateKey}`,
    `--certificate=${certificate}`,
    `--path=${appDirectory}`,
  ], { stdio: 'inherit' })

  execFileSync('zip', ['-qr', temporaryArchive, basename(appDirectory)], {
    cwd: temporaryDirectory,
    stdio: 'inherit',
  })

  await mkdir(outputDirectory, { recursive: true })
  await rename(temporaryArchive, outputArchive)
  console.log(`Created signed package: ${outputArchive}`)
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true })
}

async function readAppVersion() {
  const info = await readFile(join(projectDirectory, 'appinfo/info.xml'), 'utf8')
  const version = info.match(/<version>([^<]+)<\/version>/)?.[1]
  if (!version) {
    throw new Error('Could not read the app version from appinfo/info.xml.')
  }
  return version
}
