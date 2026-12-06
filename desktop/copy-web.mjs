// Kopiert die fertig gebaute Web-Version in die Desktop-App (app/web).
// Quelle: ../dist (im Projekt) oder ../web (im Veröffentlichungs-Repository).
import { cpSync, existsSync, rmSync } from 'node:fs'
const candidates = ['../dist/', '../web/'].map((p) => new URL(p, import.meta.url))
const src = candidates.find((u) => existsSync(new URL('index.html', u)))
const dst = new URL('./app/web/', import.meta.url)
if (!src) {
  console.error('Keine gebaute Web-Version gefunden. Zuerst im Hauptordner "npm run build" ausführen.')
  process.exit(1)
}
rmSync(dst, { recursive: true, force: true })
cpSync(src, dst, { recursive: true })
console.log('Web-Version kopiert:', src.pathname, '->', dst.pathname)
