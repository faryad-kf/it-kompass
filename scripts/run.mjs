// Runs a TypeScript script: node scripts/run.mjs scripts/name.ts [args]
import { build } from 'esbuild'
import { pathToFileURL } from 'node:url'
import { basename, resolve } from 'node:path'
const [file, ...args] = process.argv.slice(2)
const outfile = resolve('.tmp', basename(file).replace('.ts', '.mjs'))
await build({ entryPoints: [file], outfile, bundle: true, platform: 'node', format: 'esm', packages: 'external', logLevel: 'error' })
process.argv = [process.argv[0], outfile, ...args]
await import(pathToFileURL(outfile))
