"use client"

import { AlertTriangle, CircleOff, CirclePause, Truck, type LucideIcon } from "lucide-react"
import { HOME_FOCUS, HomeBlockError, HomeSection } from "@/components/home/home-ui"
import { Skeleton } from "@/components/ui/skeleton"
import { fleetUsage } from "@/lib/fleet/monitor-dashboard"
import type { MonitorFilter } from "@/lib/fleet/monitor-status"
import { statusDotClass, statusTextClass, type StatusTone } from "@/lib/ui/status-colors"
import { cn } from "@/lib/utils"

type Counts = { emViagem: number; parados: number; atencao: number; inativos: number; total: number }

type Segment = {
  key: Exclude<keyof Counts, "total">
  label: string
  tone: StatusTone
  icon: LucideIcon
  /** Sem filtro próprio: só aparece em "Todos". */
  filter?: MonitorFilter
}

/** Amarelo entre verde e vermelho: os dois nunca se encostam na barra. */
const SEGMENTS: Segment[] = [
  { key: "emViagem", label: "Em viagem", tone: "success", icon: Truck, filter: "em_viagem" },
  { key: "atencao", label: "Atenção", tone: "warning", icon: AlertTriangle, filter: "atencao" },
  { key: "parados", label: "Parados", tone: "danger", icon: CirclePause, filter: "parados" },
  { key: "inativos", label: "Inativos", tone: "neutral", icon: CircleOff },
]

function LegendItem({ segment, count }: { segment: Segment; count: number }) {
  const Icon = segment.icon
  return (
    <>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className={cn("size-3.5 shrink-0", statusTextClass(segment.tone))} aria-hidden />
        {segment.label}
      </span>
      <span className="mt-1 block text-xl font-semibold leading-none tabular-nums">{count}</span>
    </>
  )
}

/** Uso da frota agora: % em viagem, barra por estado e legenda que filtra a grade. */
export function FleetUsagePanel({
  counts,
  value,
  onSelect,
  isLoading,
  error,
  onRetry,
  className,
}: {
  counts: Counts
  value: MonitorFilter
  onSelect: (filter: MonitorFilter) => void
  isLoading?: boolean
  error?: unknown
  onRetry: () => void
  className?: string
}) {
  const { operating, percent } = fleetUsage(counts)
  const segments = SEGMENTS.filter((s) => s.key !== "inativos" || counts.inativos > 0)

  return (
    <HomeSection id="fleet-usage" title="Frota agora" className={className}>
      {isLoading ? (
        <div className="flex flex-1 flex-col justify-between gap-5" aria-busy="true" aria-label="Carregando frota">
          <Skeleton className="h-14 w-40 bg-foreground/10" />
          <Skeleton className="h-4 w-full rounded-full bg-foreground/10" />
          <Skeleton className="h-14 w-full bg-foreground/10" />
        </div>
      ) : error ? (
        <HomeBlockError message="Não foi possível ler a frota agora." onRetry={onRetry} />
      ) : (
        <div className="flex flex-1 flex-col justify-between gap-5">
          <p className="flex flex-wrap items-end gap-x-3 gap-y-1">
            <span className="text-5xl font-semibold leading-none tracking-tight md:text-6xl">
              {percent == null ? "—" : `${percent}%`}
            </span>
            <span className="pb-1 text-sm leading-snug text-muted-foreground">
              da frota em viagem
              <span className="block text-foreground">
                {counts.emViagem} de {operating} {operating === 1 ? "caminhão" : "caminhões"}
              </span>
            </span>
          </p>

          <div className="flex h-4 gap-0.5 overflow-hidden rounded-full bg-foreground/[0.06]" aria-hidden>
            {segments.map((s) =>
              counts[s.key] > 0 ? (
                <span
                  key={s.key}
                  title={`${s.label}: ${counts[s.key]}`}
                  className={cn(
                    "h-full min-w-1.5 transition-[flex-grow,opacity] duration-500 motion-reduce:transition-none",
                    statusDotClass(s.tone),
                    value !== "todos" && s.filter !== value && "opacity-30",
                  )}
                  style={{ flexGrow: counts[s.key], flexBasis: 0 }}
                />
              ) : null,
            )}
          </div>

          <ul className={cn("grid grid-cols-2 gap-2", segments.length === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3")}>
            {segments.map((s) => {
              const { filter } = s
              return (
                <li key={s.key}>
                  {filter ? (
                    <button
                      type="button"
                      aria-pressed={value === filter}
                      onClick={() => onSelect(value === filter ? "todos" : filter)}
                      className={cn(
                        "w-full rounded-xl border border-transparent px-3 py-2.5 text-left transition-colors hover:bg-foreground/[0.04]",
                        HOME_FOCUS,
                        value === filter && "border-primary/60 bg-primary/[0.06]",
                      )}
                    >
                      <LegendItem segment={s} count={counts[s.key]} />
                    </button>
                  ) : (
                    <div className="border border-transparent px-3 py-2.5">
                      <LegendItem segment={s} count={counts[s.key]} />
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </HomeSection>
  )
}
