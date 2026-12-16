/**
 * Valor digitado em reais para número: "1.250,50", "1250,5", "1250.50", "R$ 300".
 * Devolve null se não for um valor válido. Não aceita negativo.
 */
export function parseMoneyInput(raw: string | null | undefined): number | null {
  if (raw == null) return null
  let s = raw.replace(/R\$/gi, "").replace(/\s/g, "")
  if (!s || /[^\d.,]/.test(s)) return null
  const lastComma = s.lastIndexOf(",")
  const lastDot = s.lastIndexOf(".")
  if (lastComma > -1 && lastDot > -1) {
    // O separador que vem por último é o decimal.
    const decimal = lastComma > lastDot ? "," : "."
    const thousands = decimal === "," ? "." : ","
    s = s.split(thousands).join("").replace(decimal, ".")
  } else if (lastComma > -1) {
    if (s.indexOf(",") !== lastComma) return null
    s = s.replace(",", ".")
  } else if (lastDot > -1 && s.indexOf(".") !== lastDot) {
    // "1.250.000": só milhar.
    s = s.split(".").join("")
  } else if (lastDot > -1 && /^\d{1,3}\.\d{3}$/.test(s)) {
    // "1.250" em BR é mil duzentos e cinquenta.
    s = s.replace(".", "")
  }
  if (!/^\d+(\.\d+)?$/.test(s)) return null
  const n = Number(s)
  if (!Number.isFinite(n)) return null
  return Math.round(n * 100) / 100
}

/** Data de hoje no fuso do navegador, em YYYY-MM-DD (toISOString usa UTC e vira o dia às 21h). */
export function todayLocalISO(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}
