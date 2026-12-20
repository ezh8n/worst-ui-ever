import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Package the Vite output so a double click also works with a file:// origin.
const out = resolve('dist')
const read = (file) => readFileSync(resolve(out, file), 'utf8')
const files = readdirSync(resolve(out, 'assets'))
function asset(ext) {
  const matches = files.filter((f) => f.endsWith(ext))
  if (matches.length !== 1) throw Error('Expected a single ' + ext + ' asset')
  return matches[0]
}
function uri(name, mime) {
  return 'data:' + mime + ';base64,' + readFileSync(resolve(out, 'assets', name)).toString('base64')
}
const svg = asset('.svg')
const font = asset('.woff2')
const icon = uri(svg, 'image/svg+xml')
const css = read('assets/' + asset('.css')).replaceAll('./' + font, uri(font, 'font/woff2'))
const js = read('assets/' + asset('.js'))
  .replaceAll(svg, icon)
  .replace(/<\/script/gi, '<\\/script')
const notices = ['Pretendard', 'Lucide'].map((name) => read(name + '-LICENSE.txt')).join('\n\n')
const html = read('index.html')
  .replace('./assets/' + svg, icon)
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace(/<script type="module"[^>]+><\/script>/, () => '<script type="module">' + js + '</script>')
  .replace(
    '</body>',
    () => '<script type="text/plain" id="third-party-notices">' + notices + '</script>\n</body>',
  )
if (html.includes('./assets/') || html.includes('.woff2') || !html.includes('data:font/woff2')) {
  throw Error('Found unpackaged assets. Check the generated index.')
}
writeFileSync(resolve(out, 'Worst-UI-Ever.html'), html)
console.log('Offline file ready in dist/Worst-UI-Ever.html')
