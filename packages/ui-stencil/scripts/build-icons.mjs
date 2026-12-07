// Writes the icon set as files, for pages that use the icons without the components:
//   dist/icons/<name>.svg   one file per icon
//   dist/icons/sprite.svg   every icon as a <symbol id="ds-icon-<name>">, for <svg><use href="…#ds-icon-check"/></svg>
// Line icons are drawn in currentColor, so they take the text color. Runs after the lib build.
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { iconData, lineAttributes } from '../dist/icon-data.js'

const outDir = new URL('../dist/icons/', import.meta.url)
const attributes = (object) =>
  Object.entries(object)
    .map(([name, value]) => `${name}="${value}"`)
    .join(' ')

await rm(outDir, { recursive: true, force: true })
await mkdir(outDir, { recursive: true })

const symbols = []
for (const [name, { viewBox, line, body }] of Object.entries(iconData)) {
  const paint = line ? ` ${attributes(lineAttributes)}` : ''
  await writeFile(
    new URL(`${name}.svg`, outDir),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${paint}>${body}</svg>\n`,
  )
  // A <g> carries the paint attributes: browsers don't all pass a <symbol>'s on to its shapes.
  symbols.push(`  <symbol id="ds-icon-${name}" viewBox="${viewBox}">${line ? `<g${paint}>${body}</g>` : body}</symbol>`)
}

await writeFile(
  new URL('sprite.svg', outDir),
  // No style attribute, which a strict Content Security Policy would block if it's pasted into a page.
  `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true">\n${symbols.join('\n')}\n</svg>\n`,
)
console.log(`Wrote ${symbols.length} icons and sprite.svg to dist/icons/`)
