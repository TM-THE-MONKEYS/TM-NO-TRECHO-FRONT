"use client"

import useSWR from "swr"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { QueryErrorState } from "@/components/shared/query-error-state"
import { getFreightsPerTruck } from "@/lib/api/services/dashboard"
import { formatCompetenciaLabel } from "@/lib/format/dates"
import {
  closedMonthsSummary,
  formatFreightAverage,
  monthColumnHeight,
  shortMonthLabel,
} from "@/lib/freight/monthly-closing"
import { cn } from "@/lib/utils"
import type { FreightsPerTruck, FreightsPerTruckMonth } from "@/types"

/** Fechamento do mês na Frota: fretes, caminhões que rodaram e média por caminhão. */
export function FleetMonthlyClosing({ competencia }: { competencia: { mes: number; ano: number } }) {
  const { data, isLoading, error, mutate } = useSWR(
    ["freights-per-truck", competencia.mes, competencia.ano],
    () => getFreightsPerTruck(competencia),
    { keepPreviousData: true },
  )

  if (isLoading && !data) return <Skeleton className="h-56 w-full rounded-xl" />
  if (error && !data) {
    return (
      <QueryErrorState
        description="Não foi possível carregar o fechamento do mês."
        onRetry={() => void mutate()}
      />
    )
  }
  const current = data?.meses.at(-1)
  if (!data || !current) return null

  const summary = closedMonthsSummary(data.media_meses_fechados, data.meses_fechados)

  return (
    <Card variant="glass" size="none" className="p-4 md:p-5">
      <section aria-labelledby="fleet-closing-title" className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="fleet-closing-title" className="text-base font-semibold tracking-tight">
            Fretes por caminhão em {formatCompetenciaLabel(current.mes, current.ano)}
          </h2>
          {current.em_andamento ? <Badge variant="secondary">Mês em andamento</Badge> : null}
        </div>

        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <div className="space-y-3">
            <dl className="grid grid-cols-3 gap-3">
              <Stat label="Média por caminhão" value={formatFreightAverage(current.media_por_caminhao)} />
              <Stat label="Fretes no mês" value={String(current.fretes)} />
              <Stat label="Caminhões que rodaram" value={String(current.caminhoes)} />
            </dl>
            {summary ? <p className="text-sm text-muted-foreground">{summary}</p> : null}
            {current.fretes_sem_caminhao > 0 ? (
              <p className="text-xs text-muted-foreground">
                {current.fretes_sem_caminhao === 1
                  ? "1 frete sem caminhão definido ficou fora da média."
                  : `${current.fretes_sem_caminhao} fretes sem caminhão definido ficaram fora da média.`}
              </p>
            ) : null}
          </div>
          <MonthColumns months={data.meses} />
        </div>

        <TruckBreakdown trucks={data.por_caminhao} />
      </section>
    </Card>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col-reverse justify-end gap-1">
      <dt className="text-xs leading-snug text-muted-foreground">{label}</dt>
      <dd className="text-2xl font-semibold leading-none tracking-tight tabular-nums md:text-3xl">{value}</dd>
    </div>
  )
}

function MonthColumns({ months }: { months: FreightsPerTruckMonth[] }) {
  return (
    <div>
      <p className="mb-2 text-xs text-muted-foreground">Média por caminhão, mês a mês</p>
      <ul className="flex items-end gap-2">
        {months.map((month, index) => {
          const average = formatFreightAverage(month.media_por_caminhao)
          return (
            <li
              key={`${month.ano}-${month.mes}`}
              className="min-w-0 flex-1 text-center"
              title={`${formatCompetenciaLabel(month.mes, month.ano)}: ${month.fretes} fretes, ${month.caminhoes} caminhões, média ${average}`}
            >
              <span className="block text-xs font-medium tabular-nums">{average}</span>
              <span className="mt-1 flex h-20 items-end justify-center border-b border-border" aria-hidden>
                <span
                  className={cn(
                    "block w-6 rounded-t bg-primary",
                    index < months.length - 1 && "opacity-50",
                  )}
                  style={{ height: `${monthColumnHeight(month, months)}%` }}
                />
              </span>
              <span className="mt-1 block text-[11px] text-muted-foreground">
                {shortMonthLabel(month.mes, month.ano)}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function TruckBreakdown({ trucks }: { trucks: FreightsPerTruck["por_caminhao"] }) {
  if (trucks.length === 0) return null
  const max = Math.max(1, ...trucks.map((t) => t.fretes))
  return (
    <details>
      <summary className="w-fit cursor-pointer rounded text-sm font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        Ver por caminhão
      </summary>
      <ul className="mt-3 grid grid-cols-1 max-h-80 gap-x-8 gap-y-3 overflow-y-auto pr-2 md:grid-cols-2">
        {trucks.map((truck) => (
          <li key={truck.truck_id}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">
                <span className="font-medium">{truck.placa}</span>{" "}
                <span className="text-muted-foreground">{truck.modelo}</span>
              </span>
              <span className="shrink-0 tabular-nums">
                {truck.fretes === 0
                  ? "Nenhum frete"
                  : `${truck.fretes} ${truck.fretes === 1 ? "frete" : "fretes"}`}
              </span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-foreground/10" aria-hidden>
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${(truck.fretes / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </details>
  )
}
