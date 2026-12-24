"use client"

import { useState } from "react"
import Link from "next/link"
import { AlarmClock, ChevronRight } from "lucide-react"
import { HOME_FOCUS, HomeBlockError, HomeSection } from "@/components/home/home-ui"
import { Skeleton } from "@/components/ui/skeleton"
import type { AgendaDay, DeliveryAgenda } from "@/lib/fleet/monitor-dashboard"
import { formatFreightRouteShort } from "@/lib/freight/route-label"
import { shortDayMonth } from "@/lib/home/day"
import { cn } from "@/lib/utils"
import type { FreightOrder } from "@/types"

const LIST_LIMIT = 4

function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`
}

function DayColumn({
  day,
  max,
  selected,
  onSelect,
}: {
  day: AgendaDay
  max: number
  selected: boolean
  onSelect: () => void
}) {
  const count = day.freights.length
  return (
    <li className="min-w-0 flex-1">
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`${day.label}${day.date ? ` ${day.date}` : ""}: ${plural(count, "entrega", "entregas")}`}
        onClick={onSelect}
        className={cn(
          "group flex w-full flex-col items-center rounded-xl px-0.5 pb-2 pt-2 transition-colors hover:bg-foreground/[0.04]",
          HOME_FOCUS,
          selected && "bg-foreground/[0.06]",
        )}
      >
        <span className={cn("text-sm font-semibold tabular-nums", count === 0 && "font-normal text-muted-foreground")}>
          {count}
        </span>
        <span className="mt-1 flex h-24 w-full items-end lg:h-40 justify-center border-b border-border">
          {count > 0 ? (
            <span
              className={cn("block w-6 max-w-[70%] rounded-t", day.isLate ? "bg-status-danger" : "bg-primary")}
              style={{ height: `${Math.max(6, (count / max) * 100)}%` }}
            />
          ) : null}
        </span>
        <span className="mt-1.5 flex h-4 items-center text-xs font-medium">
          {day.isLate ? (
            <AlarmClock className="size-3.5 text-status-danger" aria-hidden />
          ) : (
            day.label
          )}
        </span>
        <span className="h-4 text-[11px] tabular-nums text-muted-foreground">
          {day.isLate ? (
            "Atraso"
          ) : (
            <>
              {day.date.slice(0, 2)}
              {/* Em 320px só cabe o dia. */}
              <span className="max-[22.5rem]:hidden">{day.date.slice(2)}</span>
            </>
          )}
        </span>
      </button>
    </li>
  )
}

function DeliveryRow({
  freight,
  driverName,
  plate,
  showDate,
}: {
  freight: FreightOrder
  driverName?: string
  plate?: string
  showDate: boolean
}) {
  const detail = [
    showDate ? `Prazo ${shortDayMonth(freight.deadline_at)}` : null,
    freight.code,
    driverName ?? "Sem motorista",
    plate ?? "Sem caminhão",
  ]
  return (
    <li>
      <Link
        href={`/dashboard/fretes/${freight.id}`}
        className={cn(
          "group -mx-2 flex min-h-12 items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-foreground/[0.04]",
          HOME_FOCUS,
        )}
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{formatFreightRouteShort(freight)}</span>
          <span className="mt-0.5 line-clamp-2 text-xs text-muted-foreground sm:line-clamp-1">
            {detail.filter(Boolean).join(" · ")}
          </span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      </Link>
    </li>
  )
}

function DayDeliveries({
  day,
  driverNames,
  plates,
}: {
  day: AgendaDay
  driverNames: Map<string, string>
  plates: Map<string, string>
}) {
  const [expanded, setExpanded] = useState(false)
  const total = day.freights.length
  const title = day.isLate ? "Entregas atrasadas" : day.label === "Hoje" ? "Entregas de hoje" : `Entregas de ${day.date}`
  return (
    <div className="min-w-0">
      <h3 className="text-sm font-medium" aria-live="polite">
        {title}
      </h3>
      {total === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">
          {day.isLate ? "Nenhuma entrega atrasada." : "Nenhuma entrega prevista."}
        </p>
      ) : (
        <ul className="mt-1 divide-y divide-border/60">
          {(expanded ? day.freights : day.freights.slice(0, LIST_LIMIT)).map((f) => (
            <DeliveryRow
              key={f.id}
              freight={f}
              showDate={day.isLate}
              driverName={f.driver_id ? driverNames.get(f.driver_id) : undefined}
              plate={f.truck_id ? plates.get(f.truck_id) : undefined}
            />
          ))}
        </ul>
      )}
      {total > LIST_LIMIT ? (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className={cn("min-h-11 rounded-lg text-sm font-medium text-primary hover:underline", HOME_FOCUS)}
        >
          {expanded ? "Mostrar menos" : `Ver todas (${total})`}
        </button>
      ) : null}
    </div>
  )
}

/** Entregas por dia (atrasadas + 7 dias). Tocar numa coluna mostra os fretes daquele dia. */
export function DeliveryAgendaPanel({
  agenda,
  selectedKey,
  onSelect,
  driverNames,
  plates,
  isLoading,
  unavailable,
  onRetry,
  className,
}: {
  agenda: DeliveryAgenda
  selectedKey: string
  onSelect: (key: string) => void
  driverNames: Map<string, string>
  plates: Map<string, string>
  isLoading?: boolean
  unavailable?: boolean
  onRetry: () => void
  className?: string
}) {
  const max = Math.max(1, ...agenda.days.map((d) => d.freights.length))
  const selected = agenda.days.find((d) => d.key === selectedKey) ?? agenda.days[1]
  const outside = [
    agenda.later > 0 ? `${plural(agenda.later, "entrega", "entregas")} depois disso` : null,
    agenda.withoutDeadline > 0 ? `${plural(agenda.withoutDeadline, "frete ativo", "fretes ativos")} sem prazo` : null,
  ].filter(Boolean)

  return (
    <HomeSection
      id="agenda"
      title="Agenda de entregas"
      description="Atrasadas e próximos 7 dias"
      delay={120}
      className={className}
    >
      {isLoading ? (
        <Skeleton className="h-44 w-full bg-foreground/10" aria-label="Carregando agenda" />
      ) : unavailable ? (
        <HomeBlockError message="Não foi possível carregar as entregas." onRetry={onRetry} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
            <ul className="flex items-end self-start">
              {agenda.days.map((d) => (
                <DayColumn
                  key={d.key}
                  day={d}
                  max={max}
                  selected={d.key === selected.key}
                  onSelect={() => onSelect(d.key)}
                />
              ))}
            </ul>
            <DayDeliveries key={selected.key} day={selected} driverNames={driverNames} plates={plates} />
          </div>
          {outside.length > 0 ? <p className="text-xs text-muted-foreground">{outside.join(" · ")}</p> : null}
        </>
      )}
    </HomeSection>
  )
}
