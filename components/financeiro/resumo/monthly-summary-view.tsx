"use client"

import Link from "next/link"
import { ArrowLeft, Printer } from "lucide-react"
import useSWR from "swr"
import { AppCanvas } from "@/components/layout/app-canvas"
import { useAuth } from "@/components/providers/auth-provider"
import { CompetenciaNavigator } from "@/components/shared/competencia-navigator"
import { PageHeader } from "@/components/shared/page-header"
import { QueryErrorState } from "@/components/shared/query-error-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useCompetencia } from "@/hooks/use-competencia"
import { MONTHLY_SUMMARY_KEY, getMonthlySummary } from "@/lib/api/services/monthly-summary"
import {
  competenciaParam,
  percentChange,
  suggestionLink,
  summaryNotes,
} from "@/lib/finance/monthly-summary"
import { formatBRL } from "@/lib/format/currency"
import { formatCompetenciaLabel } from "@/lib/format/dates"
import { isAdminRole } from "@/lib/rbac/permissions"
import { SEMANTIC } from "@/lib/ui/status-colors"
import { cn } from "@/lib/utils"
import type { MonthlySummary } from "@/types/monthly-summary"
import { FreightResults, TruckResults } from "./monthly-summary-results"

export function MonthlySummaryView() {
  const { user } = useAuth()
  const canRead = isAdminRole(user?.role) || user?.role === "financeiro"
  const { competencia, shift, canGoForward } = useCompetencia()
  const { data, error, isLoading, mutate } = useSWR(
    canRead ? [MONTHLY_SUMMARY_KEY, competencia.mes, competencia.ano] : null,
    () => getMonthlySummary(competencia),
  )

  if (!canRead) {
    return (
      <AppCanvas>
        <p className="p-6 text-sm text-muted-foreground">Acesso restrito ao financeiro.</p>
      </AppCanvas>
    )
  }

  return (
    <AppCanvas>
      <PageHeader
        title="Resumo do mês"
        description="Como o mês fechou e o que vale a pena olhar."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <CompetenciaNavigator
              mes={competencia.mes}
              ano={competencia.ano}
              onPrevious={() => shift(-1)}
              onNext={() => shift(1)}
              nextDisabled={!canGoForward}
            />
            <Button variant="outline" size="sm" onClick={() => window.print()} disabled={!data}>
              <Printer className="h-4 w-4" />
              Imprimir
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/dashboard/financeiro?competencia=${competenciaParam(competencia)}`}>
                <ArrowLeft className="h-4 w-4" />
                Financeiro
              </Link>
            </Button>
          </div>
        }
      />
      {error && !data ? (
        <QueryErrorState
          description="Não foi possível carregar o resumo do mês."
          onRetry={() => void mutate()}
        />
      ) : isLoading || !data ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-56 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : (
        <SummaryBody data={data} />
      )}
    </AppCanvas>
  )
}

function SummaryBody({ data }: { data: MonthlySummary }) {
  const { atual } = data
  const isEmpty = atual.fretes === 0 && atual.receitas === 0 && atual.despesas === 0
  const notes = summaryNotes(data)
  return (
    <div className="print-area print-ink space-y-4">
      <h2 className="hidden text-lg font-semibold print:block">
        Resumo do mês: {formatCompetenciaLabel(atual.mes, atual.ano)}
      </h2>
      <Totals data={data} />
      {isEmpty ? (
        <Card variant="glass" size="none" className="p-6 text-center text-sm text-muted-foreground">
          Nenhum frete ou lançamento neste mês.
        </Card>
      ) : null}
      {isEmpty && data.sugestoes.length === 0 ? null : <Suggestions data={data} />}
      {isEmpty ? null : (
        <>
          <TruckResults trucks={data.por_caminhao} />
          <FreightResults worst={data.piores_fretes} best={data.melhores_fretes} />
        </>
      )}
      {notes.length > 0 ? (
        <Card variant="glass" size="none" className="p-4 md:p-5">
          <h2 className="text-base font-semibold tracking-tight">Confira antes de decidir</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  )
}

function Totals({ data }: { data: MonthlySummary }) {
  const { atual, anterior, em_andamento } = data
  const previousLabel = formatCompetenciaLabel(anterior.mes, anterior.ano).split(" ")[0]
  // Mês aberto contra mês inteiro não é comparação justa: mostra só o valor.
  const change = (current: number, previous: number) =>
    em_andamento ? null : percentChange(current, previous)
  const items = [
    {
      label: "Receitas",
      value: formatBRL(atual.receitas),
      before: formatBRL(anterior.receitas),
      change: change(atual.receitas, anterior.receitas),
    },
    {
      label: "Despesas",
      value: formatBRL(atual.despesas),
      before: formatBRL(anterior.despesas),
      change: change(atual.despesas, anterior.despesas),
    },
    {
      label: "Resultado",
      value: formatBRL(atual.resultado),
      before: formatBRL(anterior.resultado),
      change: null,
      tone: atual.resultado < 0 ? SEMANTIC.negative : SEMANTIC.positive,
    },
    { label: "Fretes", value: String(atual.fretes), before: String(anterior.fretes), change: null },
  ]
  return (
    <Card variant="glass" size="none" className="p-4 md:p-5">
      {em_andamento ? (
        <Badge variant="secondary" className="mb-3">
          Mês em andamento: os números ainda vão mudar
        </Badge>
      ) : null}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{item.label}</dt>
            <dd
              className={cn(
                "mt-1 text-lg font-semibold tracking-tight tabular-nums sm:text-2xl",
                item.tone,
              )}
            >
              {item.value}
            </dd>
            <dd className="mt-0.5 text-xs text-muted-foreground tabular-nums">
              <span className="capitalize">{previousLabel}</span>: {item.before}
              {item.change ? ` (${item.change})` : null}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

function Suggestions({ data }: { data: MonthlySummary }) {
  return (
    <Card variant="glass" size="none" className="p-4 md:p-5">
      <section aria-labelledby="summary-suggestions">
        <h2 id="summary-suggestions" className="text-base font-semibold tracking-tight">
          Para olhar este mês
        </h2>
        {data.sugestoes.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Nada fora do normal nos dados registrados.
          </p>
        ) : (
          <ol className="mt-1 divide-y divide-foreground/10">
            {data.sugestoes.map((s, index) => {
              const link = suggestionLink(s, data.atual)
              return (
                <li key={s.tipo} className="flex gap-3 py-3 last:pb-0">
                  <span
                    aria-hidden
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1 sm:flex sm:items-start sm:justify-between sm:gap-6">
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-6">{s.titulo}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">{s.detalhe}</p>
                    </div>
                    {link ? (
                      <Link
                        href={link.href}
                        className="mt-1 inline-flex min-h-9 shrink-0 items-center rounded text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:mt-0 print:hidden"
                      >
                        {link.label}
                      </Link>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </section>
    </Card>
  )
}
