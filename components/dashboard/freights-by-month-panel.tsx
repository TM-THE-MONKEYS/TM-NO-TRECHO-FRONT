"use client"

import { useMemo } from "react"
import Link from "next/link"
import useSWR from "swr"
import { HOME_FOCUS, HomeBlockError, HomeSection } from "@/components/home/home-ui"
import { Skeleton } from "@/components/ui/skeleton"
import { getFreightsPerTruck } from "@/lib/api/services/dashboard"
import { closedMonthsFreightAverage } from "@/lib/fleet/monitor-dashboard"
import { formatCompetenciaLabel } from "@/lib/format/dates"
import { shortMonthLabel } from "@/lib/freight/monthly-closing"
import { businessYmd } from "@/lib/home/day"
import { cn } from "@/lib/utils"

/** Fretes por mês. Mesma chave SWR da Frota; não entra na atualização de 60 s. */
export function FreightsByMonthPanel({ className }: { className?: string }) {
  const competencia = useMemo(() => {
    const [ano, mes] = businessYmd(new Date()).split("-").map(Number)
    return { mes, ano }
  }, [])
  const { data, error, mutate } = useSWR(["freights-per-truck", competencia.mes, competencia.ano], () =>
    getFreightsPerTruck(competencia),
  )
  const months = data?.meses ?? []
  const current = months.at(-1)
  const max = Math.max(1, ...months.map((m) => m.fretes))
  const average = closedMonthsFreightAverage(months)

  return (
    <HomeSection
      id="by-month"
      title="Fretes por mês"
      delay={90}
      className={className}
      action={
        <Link
          href="/dashboard/frota"
          className={cn("shrink-0 rounded text-xs font-medium text-primary hover:underline", HOME_FOCUS)}
        >
          Por caminhão
        </Link>
      }
    >
      {!data && error ? (
        <HomeBlockError message="Não foi possível carregar os meses." onRetry={() => void mutate()} />
      ) : !current ? (
        <Skeleton className="h-40 w-full bg-foreground/10" aria-label="Carregando fretes por mês" />
      ) : (
        <div className="flex flex-1 flex-col justify-between gap-4">
          <p className="flex items-end gap-2">
            <span className="text-3xl font-semibold leading-none tracking-tight">{current.fretes}</span>
            <span className="text-sm leading-snug text-muted-foreground">
              {current.em_andamento ? "neste mês, até agora" : "neste mês"}
            </span>
          </p>
          <ul className="flex items-end gap-1.5">
            {months.map((m, i) => (
              <li
                key={`${m.ano}-${m.mes}`}
                className="min-w-0 flex-1 text-center"
                title={`${formatCompetenciaLabel(m.mes, m.ano)}: ${m.fretes} ${m.fretes === 1 ? "frete" : "fretes"}`}
              >
                <span className="block text-xs font-medium tabular-nums">{m.fretes}</span>
                <span className="mt-1 flex h-20 items-end justify-center border-b border-border" aria-hidden>
                  <span
                    className={cn("block w-6 max-w-[70%] rounded-t bg-primary", i < months.length - 1 && "opacity-50")}
                    style={{ height: `${(m.fretes / max) * 100}%` }}
                  />
                </span>
                <span className="mt-1 block text-[11px] text-muted-foreground">{shortMonthLabel(m.mes, m.ano)}</span>
              </li>
            ))}
          </ul>
          {average != null ? (
            <p className="text-xs text-muted-foreground">Média dos meses fechados: {average} por mês</p>
          ) : null}
        </div>
      )}
    </HomeSection>
  )
}
