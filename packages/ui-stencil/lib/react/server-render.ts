// Renders a component's shadow DOM on the server, for the React wrappers (./index.ts), with
// Stencil's server renderer (../../hydrate). Server only: the wrappers import this file as
// `#server-render`, which package.json maps here with the `node` condition and to
// ./server-render.browser.ts everywhere else, so browser bundles don't include the renderer.

import { renderToString } from '../../hydrate/index.mjs'

/** A component's shadow root, as Stencil renders it on the server. */
export interface ServerShadow {
  /** Attributes the component sets on its own host on the server, such as `role`. */
  hostAttributes: Record<string, string>
  /** Attributes of the `<template shadowrootmode>`, such as `shadowrootdelegatesfocus`. */
  templateAttributes: Record<string, string>
  /** The shadow root's HTML. Pass it to `withHostId()` before putting it in a page. */
  html: string
  /** The host's id in `html` (Stencil's `s-id`), to be replaced by `withHostId()`. */
  hostId: string
}

/**
 * Where a render stands. `done` with `shadow: null` means it failed; the wrapper then renders
 * the tag without a shadow root, as in the browser before the components load.
 */
export type ServerRender =
  | { status: 'pending'; promise: Promise<void> }
  | { status: 'done'; shadow: ServerShadow | null }

// Renders by tag and attributes: the same props give the same shadow root, so a page renders
// each one once. Stencil renders in microtasks, without timers or I/O, so React can wait for it
// within a Next.js prerender, also with Cache Components.
const cache = new Map<string, ServerRender>()
const maxEntries = 1000

/**
 * Starts rendering `<tagName>` with `attributes` (attribute name → value; `''` for a boolean
 * that is set, `'false'` for one that is explicitly not), or returns the finished render.
 */
export function serverRender(tagName: string, attributes: Record<string, string>): ServerRender {
  const tag = `<${tagName}${Object.entries(attributes)
    .map(([name, value]) => ` ${name}="${escapeAttribute(value)}"`)
    .join('')}></${tagName}>`
  const cached = cache.get(tag)
  if (cached) return cached

  const promise = renderToString(tag, {
    fullDocument: false,
    serializeShadowRoot: 'declarative-shadow-dom',
    prettyHtml: false,
  }).then(
    (result) => {
      const failed = result.diagnostics.some((diagnostic) => diagnostic.level === 'error')
      cache.set(tag, { status: 'done', shadow: failed ? null : parse(result.html ?? '', tagName) })
    },
    () => {
      cache.set(tag, { status: 'done', shadow: null })
    },
  )
  const render: ServerRender = { status: 'pending', promise }
  if (cache.size >= maxEntries) cache.delete(cache.keys().next().value!)
  cache.set(tag, render)
  return render
}

/**
 * The shadow root's HTML with Stencil's host ids (`s-id`, and the `c-id` attributes and
 * comments that point to them) made unique with `id`. The browser runtime finds a component's
 * nodes by its host id when it reuses the server-rendered shadow root, so two components with
 * the same id on a page would take each other's nodes.
 */
export function withHostId(shadow: ServerShadow, id: string): string {
  // Components inside the shadow root, if any, get `id` + X + a number.
  const ids = new Map([[shadow.hostId, id]])
  const unique = (hostId: string) => {
    if (!ids.has(hostId)) ids.set(hostId, `${id}X${ids.size}`)
    return ids.get(hostId)!
  }
  return shadow.html
    .replace(/ s-id="(\d+)"/g, (_, hostId: string) => ` s-id="${unique(hostId)}"`)
    .replace(/ c-id="(\d+)\./g, (_, hostId: string) => ` c-id="${unique(hostId)}.`)
    .replace(/<!--([a-z])\.(\d+)([.-])/g, (_, type: string, hostId: string, next: string) => `<!--${type}.${unique(hostId)}${next}`)
}

/** Splits renderToString's `<tag …><template …>…</template>…` into its parts. */
function parse(html: string, tagName: string): ServerShadow | null {
  const host = new RegExp(`^<${tagName}((?:\\s+[^\\s=>]+(?:="[^"]*")?)*)\\s*>`).exec(html)
  const templateStart = /<template((?:\s+[^\s=>]+(?:="[^"]*")?)*)\s*>/y
  templateStart.lastIndex = host?.[0].length ?? 0
  const template = host && templateStart.exec(html)
  if (!host || !template) return null

  // The shadow root ends at the </template> that closes this one.
  const tags = /<template\b|<\/template>/g
  tags.lastIndex = templateStart.lastIndex
  let depth = 1
  let end = -1
  for (let match = tags.exec(html); match; match = tags.exec(html)) {
    depth += match[0] === '</template>' ? -1 : 1
    if (depth === 0) {
      end = match.index
      break
    }
  }
  if (end === -1) return null

  const { 's-id': hostId, class: _, ...hostAttributes } = parseAttributes(host[1])
  if (!hostId) return null
  return {
    hostAttributes,
    templateAttributes: parseAttributes(template[1]),
    html: html.slice(templateStart.lastIndex, end),
    hostId,
  }
}

function parseAttributes(text: string): Record<string, string> {
  const attributes: Record<string, string> = {}
  for (const [, name, value = ''] of text.matchAll(/([^\s=>]+)(?:="([^"]*)")?/g)) {
    attributes[name] = value.replace(/&(quot|amp|lt|gt|#39|nbsp);/g, (entity) => entities[entity])
  }
  return attributes
}

const entities: Record<string, string> = {
  '&quot;': '"',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&#39;': "'",
  '&nbsp;': ' ',
}

const escapeAttribute = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
