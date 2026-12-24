/** Cabeçalho lido pela API: sem ele, ela só veria o IP do servidor do site. */
export const CLIENT_IP_HEADER = "X-Client-IP"
/** Prova que a chamada veio do servidor do site. Com a chave ligada na API, sem ela é 403. */
export const SITE_KEY_HEADER = "X-Site-Key"

/** Chave do site, para toda chamada do servidor à API. Nunca vai ao navegador. */
export function siteKeyHeaders(): Record<string, string> {
  const key = process.env.SITE_SHARED_KEY?.trim()
  return key ? { [SITE_KEY_HEADER]: key } : {}
}

/** Chave e IP de quem usa o site. A Vercel define `x-real-ip` e descarta o que vier do navegador. */
export function apiCallerHeaders(request: Request): Record<string, string> {
  const ip = request.headers.get("x-real-ip")?.trim()
  return { ...siteKeyHeaders(), ...(ip ? { [CLIENT_IP_HEADER]: ip } : {}) }
}
