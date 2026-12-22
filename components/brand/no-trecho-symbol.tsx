import { useId } from "react"

type NoTrechoSymbolProps = {
  className?: string
}

/**
 * Símbolo do No Trecho: "N" cuja diagonal é a estrada.
 * Decorativo: o nome sempre aparece em texto ao lado.
 * Mesmo desenho de `public/branding/no-trecho-icon.svg` e dos ícones em `app/`.
 */
export function NoTrechoSymbol({ className }: NoTrechoSymbolProps) {
  const gradientId = useId()
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden focusable="false">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#2F7BFF" />
          <stop offset="1" stopColor="#1347C4" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill={`url(#${gradientId})`} />
      <path d="M106 112h80v288h-80zM326 112h80v288h-80z" fill="#fff" />
      <path d="M106 112h80l220 288h-80z" fill="#FFC53D" />
      <path
        d="M172.5 146.7 339.5 365.3"
        stroke="#0A1A3C"
        strokeWidth="14"
        strokeDasharray="46 30.4"
        fill="none"
      />
    </svg>
  )
}
