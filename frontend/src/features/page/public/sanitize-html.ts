// File: frontend/src/features/page/public/sanitize-html.ts
// Limpieza básica del HTML que escribe el panel antes de insertarlo en la tienda:
// quita scripts, iframes, objetos, manejadores on* y URLs javascript:/data: en enlaces.

const BLOCKED_TAGS = /<\s*(script|style|iframe|object|embed|form|input|button|textarea|select|meta|link|base)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>|<\s*(script|style|iframe|object|embed|form|input|button|textarea|select|meta|link|base)\b[^>]*\/?>/gi;
const EVENT_HANDLERS = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const DANGEROUS_URLS = /\s+(href|src|xlink:href|action|formaction)\s*=\s*(?:"\s*(?:javascript|vbscript|data):[^"]*"|'\s*(?:javascript|vbscript|data):[^']*'|(?:javascript|vbscript|data):[^\s>]*)/gi;

export function sanitizeHtml(html: string): string {
    return html.replace(BLOCKED_TAGS, "").replace(EVENT_HANDLERS, "").replace(DANGEROUS_URLS, "");
}
