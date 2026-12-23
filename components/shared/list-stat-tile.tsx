"use client"

import { cn } from "@/lib/utils"

type ListStatTileProps = {
  icon: React.ElementType
  label: string
  value: string | number
  accent: string
  onClick?: () => void
  className?: string
}

/**
 * Tile de estatística nas listagens.
 * Usa `glass` + blur (mesmo idioma da home) — requer `.app-canvas` pai.
 */
export function ListStatTile({
  icon: Icon,
  label,
  value,
  accent,
  onClick,
  className,
}: ListStatTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={cn(
        // Celular: ícone e rótulo em cima, número na largura toda embaixo.
        "glass glass-interactive grid grid-cols-[auto_minmax(0,1fr)] content-center items-center gap-x-2.5 gap-y-1.5 p-3.5 text-left sm:gap-x-3 sm:gap-y-0 sm:p-4",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        onClick ? "cursor-pointer" : "cursor-default",
        className,
      )}
    >
      <span className={cn("flex size-7 items-center justify-center rounded-lg sm:row-span-2 sm:size-10 sm:rounded-xl", accent)}>
        <Icon className="size-3.5 text-white sm:size-4" />
      </span>
      <span className="text-[11px] font-medium uppercase leading-tight tracking-wide text-muted-foreground sm:self-end">
        {label}
      </span>
      <span className="col-span-2 whitespace-nowrap text-lg font-semibold leading-tight tracking-tight tabular-nums sm:col-span-1 sm:col-start-2 sm:self-start sm:text-xl">
        {value}
      </span>
    </button>
  )
}
