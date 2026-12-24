/** Cabeçalho lido pela auditoria da API: sem ele, ela só veria o IP do servidor do site. */
export const CLIENT_IP_HEADER = "X-Client-IP"

/** IP de quem usa o site. A Vercel define `x-real-ip` e descarta o que vier do navegador. */
export function clientIpHeaders(request: Request): Record<string, string> {
  const ip = request.headers.get("x-real-ip")?.trim()
  return ip ? { [CLIENT_IP_HEADER]: ip } : {}
}
