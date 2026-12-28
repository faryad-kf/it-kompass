// Build with esbuild. --serve: dev server, --single: one self-contained HTML file.
import * as esbuild from 'esbuild'
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const serve = process.argv.includes('--serve')
const single = process.argv.includes('--single')
const out = single ? 'dist-single' : 'dist'
const version = JSON.parse(await readFile('package.json', 'utf8')).version

await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })
if (!single) await cp('public', out, { recursive: true })

const options = {
  entryPoints: { app: 'src/main.tsx' },
  bundle: true,
  format: 'esm',
  target: ['es2022', 'safari16'],
  jsx: 'automatic',
  minify: !serve,
  sourcemap: serve,
  splitting: !single,
  outdir: single ? out : `${out}/assets`,
  entryNames: serve || single ? '[name]' : '[name]-[hash]',
  chunkNames: 'chunk-[hash]',
  loader: { '.woff': single ? 'dataurl' : 'file' },
  assetNames: '[name]-[hash]',
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __DEV__: String(serve),
    __SINGLE__: String(single),
    'process.env.NODE_ENV': serve ? '"development"' : '"production"',
  },
  metafile: true,
  logLevel: 'info',
}

const template = await readFile('src/index.html', 'utf8')

if (serve) {
  const ctx = await esbuild.context(options)
  await writeFile(`${out}/index.html`, template
    .replace('<!--styles-->', '<link rel="stylesheet" href="./assets/app.css">')
    .replace('<!--scripts-->', '<script type="module" src="./assets/app.js"></script>'))
  await ctx.watch()
  const { port } = await ctx.serve({ servedir: out, port: 5173 })
  console.log(`IT-Kompass: http://localhost:${port}`)
} else {
  const result = await esbuild.build(options)
  const files = Object.entries(result.metafile.outputs)
  const js = files.find(([, o]) => o.entryPoint === 'src/main.tsx')[0]
  const css = files.find(([f]) => f.endsWith('.css'))[0]
  if (single) {
    // "</" inside inlined code would end the script element early
    const code = (await readFile(js, 'utf8')).replaceAll('</script', '<\\/script')
    const styles = await readFile(css, 'utf8')
    const html = template
      .replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?/g, '')
      .replace('<!--styles-->', () => `<style>${styles}</style>`)
      .replace('<!--scripts-->', () => `<script type="module">${code}</script>`)
    await rm(out, { recursive: true }); await mkdir(out)
    await writeFile(`${out}/index.html`, html.replace('<!--preload-->\n', ''))
  } else {
    const rel = f => './' + f.slice(out.length + 1)
    // The learning content is a chunk of its own: ask for it at once instead of after the app code.
    const chunks = result.metafile.outputs[js].imports.filter(i => i.kind === 'import-statement').map(i => `<link rel="modulepreload" href="${rel(i.path)}">`)
    await writeFile(`${out}/index.html`, template
      .replace('<!--preload-->', chunks.join('\n'))
      .replace('<!--styles-->', `<link rel="stylesheet" href="${rel(css)}">`)
      .replace('<!--scripts-->', `<script type="module" src="${rel(js)}"></script>`))
    // Service worker: precache every file; the cache name changes with the content.
    const all = (await readdir(out, { recursive: true, withFileTypes: true }))
      .filter(f => f.isFile() && !f.name.endsWith('.txt'))
      .map(f => './' + `${f.parentPath}/${f.name}`.slice(out.length + 1)).sort()
    const hash = createHash('sha256')
    for (const f of all) hash.update(f).update(await readFile(`${out}/${f}`))
    const sw = (await readFile('src/sw.js', 'utf8'))
      .replace('__CACHE__', `it-kompass-${version}-${hash.digest('hex').slice(0, 10)}`)
      .replace('__FILES__', JSON.stringify(['./', ...all]))
    await writeFile(`${out}/sw.js`, sw)
    await writeFile(`${out}/.nojekyll`, '')
  }
}
