import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const preview = process.env.PREVIEW === '1'

/** يكتب قائمة الملفات ورقم النسخة داخل sw.js بعد البناء. */
const precache = (): Plugin => ({
  name: 'precache', apply: 'build',
  closeBundle() {
    const files = ['./', 'manifest.webmanifest', 'basket-192.png', 'badge-96.png', 'config.js', ...readdirSync('dist/assets').filter(f => !f.endsWith('.woff')).map(f => 'assets/' + f)]
    const v = createHash('sha1').update(files.join() + readFileSync('dist/index.html')).digest('hex').slice(0, 8)
    const sw = readFileSync('dist/sw.js', 'utf8').replace('__FILES__', JSON.stringify(files)).replace('__V__', v)
    writeFileSync('dist/sw.js', sw)
  },
})
/** نسخة المعاينة ملف واحد بلا ملفات خارجية. */
const strip = (): Plugin => ({
  name: 'strip', transformIndexHtml: { order: 'pre', handler: h => h.replace(/<!--pwa-->[\s\S]*?<!--\/pwa-->/g, '') },
})

export default defineConfig({
  base: './',
  plugins: [react(), tailwind(), ...(preview ? [strip(), viteSingleFile()] : [precache()])],
  publicDir: preview ? false : 'public',
  build: { outDir: preview ? 'dist-preview' : 'dist', assetsInlineLimit: preview ? 1e8 : 0 },
})
