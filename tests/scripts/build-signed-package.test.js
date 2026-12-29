import { execFileSync, spawnSync } from 'node:child_process'
import { chmod, cp, mkdir, mkdtemp, readFile, rm, unlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const runtimePaths = ['appinfo', 'css', 'img', 'js', 'l10n', 'lib', 'templates']
const repositoryDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const signingScript = join(repositoryDirectory, 'scripts/build-signed-package.js')

describe('signed package builder', () => {
  let temporaryDirectory
  let projectDirectory
  let signingDirectory
  let nextcloudRoot
  let fakePhpDirectory
  let signingArgumentsLog

  beforeEach(async () => {
    temporaryDirectory = await mkdtemp(join(tmpdir(), 'signed-package-test-'))
    projectDirectory = join(temporaryDirectory, 'project')
    signingDirectory = join(temporaryDirectory, 'keys')
    nextcloudRoot = join(temporaryDirectory, 'nextcloud')
    fakePhpDirectory = join(temporaryDirectory, 'bin')
    signingArgumentsLog = join(temporaryDirectory, 'signing-arguments.json')

    await mkdir(projectDirectory)
    await mkdir(signingDirectory)
    await mkdir(nextcloudRoot)
    await mkdir(fakePhpDirectory)
    await mkdir(join(projectDirectory, 'scripts'))

    for (const runtimePath of runtimePaths) {
      await cp(join(repositoryDirectory, runtimePath), join(projectDirectory, runtimePath), { recursive: true })
    }

    await cp(signingScript, join(projectDirectory, 'scripts/build-signed-package.js'))
    await cp(join(repositoryDirectory, 'LICENSE'), join(projectDirectory, 'LICENSE'))
    await writeFile(join(signingDirectory, 'nokqrgenerator.key'), 'test-key')
    await writeFile(join(signingDirectory, 'nokqrgenerator.crt'), 'test-certificate')
    await writeFile(join(nextcloudRoot, 'occ'), '')
    await writeFakePhp()
  })

  afterEach(async () => {
    await rm(temporaryDirectory, { recursive: true, force: true })
  })

  it('signs the staged runtime files and archives them under the app ID', async () => {
    await writeFile(join(projectDirectory, '.env'), [
      `APP_SIGNING_DIR=${signingDirectory}`,
      `NEXTCLOUD_ROOT=${nextcloudRoot}`,
    ].join('\n'))

    const result = execFileSync(process.execPath, [join(projectDirectory, 'scripts/build-signed-package.js')], {
      cwd: projectDirectory,
      encoding: 'utf8',
      env: releaseEnvironment({ useEnvFile: true }),
    })
    const infoXml = await readFile(join(projectDirectory, 'appinfo/info.xml'), 'utf8')
    const version = infoXml.match(/<version>([^<]+)<\/version>/)?.[1]
    expect(version).toBeTruthy()
    const archive = join(projectDirectory, `dist/nokqrcodegenerator-${version}.tar.gz`)
    const archiveContents = execFileSync('tar', ['-tzf', archive], { encoding: 'utf8' })
    const signingArguments = JSON.parse(await readFile(signingArgumentsLog, 'utf8'))

    expect(result).toContain('Created signed package:')
    expect(archiveContents).toContain('nokqrcodegenerator/appinfo/signature.json')
    expect(archiveContents).toContain('nokqrcodegenerator/js/main.js')
    expect(archiveContents).not.toContain('nokqrcodegenerator/tests/')
    expect(signingArguments[1]).toBe('integrity:sign-app')
    expect(signingArguments).toContain(`--privateKey=${join(signingDirectory, 'nokqrgenerator.key')}`)
    expect(signingArguments).toContain(`--certificate=${join(signingDirectory, 'nokqrgenerator.crt')}`)
    expect(signingArguments.some((argument) => argument.startsWith('--path='))).toBe(true)
  })

  it('fails clearly when the certificate is missing', async () => {
    await unlink(join(signingDirectory, 'nokqrgenerator.crt'))

    const result = spawnSync(process.execPath, [join(projectDirectory, 'scripts/build-signed-package.js')], {
      cwd: projectDirectory,
      encoding: 'utf8',
      env: releaseEnvironment(),
    })

    expect(result.status).toBe(1)
    expect(result.stderr).toContain('nokqrgenerator.crt')
    expect(result.stderr).toContain('ENOENT')
  })

  async function writeFakePhp() {
    const fakePhp = join(fakePhpDirectory, 'php')
    await writeFile(fakePhp, `#!${process.execPath}
const { mkdir, writeFile } = require('node:fs/promises')
const { join } = require('node:path')

const args = process.argv.slice(2)
const appPath = args.find((argument) => argument.startsWith('--path='))?.slice('--path='.length)
if (args[1] !== 'integrity:sign-app' || !appPath) {
  process.exit(2)
}

async function sign() {
  await mkdir(join(appPath, 'appinfo'), { recursive: true })
  await writeFile(join(appPath, 'appinfo/signature.json'), '{"signed":true}')
  await writeFile(process.env.SIGNING_ARGS_LOG, JSON.stringify(args))
}

sign().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
`)
    await chmod(fakePhp, 0o755)
  }

  function releaseEnvironment({ useEnvFile = false } = {}) {
    return {
      ...process.env,
      ...(useEnvFile ? {} : { APP_SIGNING_DIR: signingDirectory, NEXTCLOUD_ROOT: nextcloudRoot }),
      PATH: `${fakePhpDirectory}:${process.env.PATH}`,
      SIGNING_ARGS_LOG: signingArgumentsLog,
    }
  }
})
