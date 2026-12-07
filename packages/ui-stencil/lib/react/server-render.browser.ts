// `#server-render` outside Node (browsers, edge runtimes): no server renderer. The React
// wrappers then render tags without a shadow root, and the components draw it in the browser.
// The real one is ./server-render.ts.

import type { ServerRender, ServerShadow } from './server-render.js'

export type { ServerRender, ServerShadow }

export function serverRender(): ServerRender {
  return { status: 'done', shadow: null }
}

export function withHostId(shadow: ServerShadow): string {
  return shadow.html
}
