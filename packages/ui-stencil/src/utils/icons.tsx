import { h } from '@stencil/core'
import { iconData, lineAttributes, type IconName } from './icon-data'

export type { IconName } from './icon-data'

/** The shapes of an icon as vnodes. The bodies in `iconData` are only self-closing `<tag attr="value"/>`s. */
function shapes(body: string) {
  return [...body.matchAll(/<(\w+)((?:\s+[\w-]+="[^"]*")*)\s*\/>/g)].map(([, tag, attributes]) => {
    const props: Record<string, string> = {}
    for (const [, name, value] of attributes.matchAll(/([\w-]+)="([^"]*)"/g)) props[name] = value
    return h(tag, props)
  })
}

/** Draws an icon from the built-in set: an `<svg>` with `aria-hidden="true"`. */
export function icon(name: IconName) {
  const { viewBox, line, body } = iconData[name]
  // Not `innerHTML`: Stencil sets attributes, not properties, on SVG elements.
  return line ? (
    <svg viewBox={viewBox} {...lineAttributes} aria-hidden="true">
      {shapes(body)}
    </svg>
  ) : (
    <svg viewBox={viewBox} aria-hidden="true">
      {shapes(body)}
    </svg>
  )
}

export const isIconName = (name: string): name is IconName => Object.hasOwn(iconData, name)
