// Bundles tests/*.test.ts and runs them with the Node test runner.
import { build } from 'esbuild'
import { readdir, rm } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
const tests = (await readdir('tests')).filter(f => f.endsWith('.test.ts'))
await rm('.tmp/tests', { recursive: true, force: true })
await build({ entryPoints: tests.map(t => `tests/${t}`), outdir: '.tmp/tests', outExtension: { '.js': '.mjs' }, bundle: true, platform: 'node', format: 'esm', packages: 'external', define: { __APP_VERSION__: '"test"' }, logLevel: 'error' })
const r = spawnSync(process.execPath, ['--test', ...tests.map(t => `.tmp/tests/${t.replace('.ts', '.mjs')}`)], { stdio: 'inherit' })
process.exit(r.status ?? 1)
