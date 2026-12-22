import { NoTrechoSymbol } from "@/components/brand/no-trecho-symbol"
import { siteConfig } from "@/lib/site-config"
import { cn } from "@/lib/utils"

const SIZES = {
  default: {
    root: "gap-3",
    symbol: "h-11 w-11",
    text: "leading-tight",
    name: "text-lg tracking-tight",
    byline: "text-xs",
  },
  large: {
    root: "gap-4",
    symbol: "h-16 w-16",
    text: "leading-none",
    name: "text-4xl tracking-[-0.04em]",
    byline: "mt-1.5 text-sm",
  },
  hero: {
    root: "gap-5 xl:gap-6",
    symbol: "h-20 w-20 drop-shadow-xl xl:h-24 xl:w-24",
    text: "leading-none",
    name: "text-6xl tracking-[-0.045em] xl:text-7xl",
    byline: "mt-2 text-base xl:text-lg",
  },
} as const

type NoTrechoMarkProps = {
  /** "light" sobre foto escura; "default" sobre o fundo do tema. */
  tone?: "default" | "light"
  /** "hero" no painel do login; "large" no login do celular; "default" nos demais lugares. */
  size?: keyof typeof SIZES
  className?: string
}

/** Marca do produto: símbolo + "No Trecho" + "por The Monkeys". */
export function NoTrechoMark({ tone = "default", size = "default", className }: NoTrechoMarkProps) {
  const light = tone === "light"
  const styles = SIZES[size]
  return (
    <div className={cn("flex items-center", styles.root, className)}>
      <NoTrechoSymbol className={cn("shrink-0", styles.symbol)} />
      <span className={styles.text}>
        <span
          className={cn(
            "block whitespace-nowrap font-bold",
            styles.name,
            light ? "text-white" : "text-foreground",
          )}
        >
          {siteConfig.name}
        </span>
        <span
          className={cn(
            "block",
            styles.byline,
            light ? "text-white/80" : "text-muted-foreground",
          )}
        >
          por {siteConfig.company}
        </span>
      </span>
    </div>
  )
}
