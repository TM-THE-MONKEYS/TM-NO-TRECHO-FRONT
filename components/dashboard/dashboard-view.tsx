"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AppCanvas } from "@/components/layout/app-canvas"
import { PageHeader } from "@/components/shared/page-header"
import { QueryErrorState } from "@/components/shared/query-error-state"
import { StatusFilterChips } from "@/components/shared/status-filter-chips"
import { ListSearchField } from "@/components/shared/list-search-field"
import { EntityFilterSelect } from "@/components/shared/entity-filter-select"
import { useTenant } from "@/components/providers/tenant-provider"
import { DeliveryAgendaPanel } from "@/components/dashboard/delivery-agenda-panel"
import { FleetMonitorGrid, FleetMonitorGridSkeleton } from "@/components/dashboard/fleet-monitor-grid"
import { FleetUsagePanel } from "@/components/dashboard/fleet-usage-panel"
import { FreightsByMonthPanel } from "@/components/dashboard/freights-by-month-panel"
import { MonitorKpis } from "@/components/dashboard/monitor-kpis"
import { MonitorUpdatedAt } from "@/components/dashboard/monitor-updated-at"
import { NeedsYouList } from "@/components/home/needs-you-list"
import { useFleetMonitor } from "@/hooks/use-fleet-monitor"
import { usePermission } from "@/hooks/use-permission"
import {
  LATE_KEY,
  buildDeliveryAgenda,
  countNotStarted,
  defaultAgendaKey,
  monitorPendingItems,
  scopeToTrucks,
} from "@/lib/fleet/monitor-dashboard"
import {
  MONITOR_FILTERS,
  countMonitor,
  MONITOR_FILTER_LABELS,
  matchesMonitorFilter,
  matchesMonitorSearch,
  parseMonitorFilter,
  type MonitorFilter,
} from "@/lib/fleet/monitor-status"
import { businessYmd } from "@/lib/home/day"
import { isMissingDriver } from "@/lib/home/freights"
import { incompleteReason } from "@/lib/home/incomplete"
import { PERMISSIONS } from "@/lib/rbac/permissions"
import { statusDotClass, type StatusTone } from "@/lib/ui/status-colors"

const FILTER_TONE: Partial<Record<MonitorFilter, StatusTone>> = {
  em_viagem: "success",
  parados: "danger",
  atencao: "warning",
}

const CHIP_COUNT = { todos: "total", em_viagem: "emViagem", parados: "parados", atencao: "atencao" } as const

/** Leva até o bloco só se ele estiver fora da tela (no computador quase sempre já está visível). */
function reveal(el: HTMLElement | null) {
  if (!el) return
  const { top } = el.getBoundingClientRect()
  if (top >= 0 && top < window.innerHeight * 0.6) return
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
}

/** Monitoramento (admin): painel da operação + caminhões e viagens agora. */
export function DashboardView() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const filter = parseMonitorFilter(searchParams.get("estado"))
  const [search, setSearch] = useState("")
  const [branch, setBranch] = useState<string | undefined>()
  const { branches } = useTenant()
  const canFreightWrite = usePermission(PERMISSIONS.freightWrite)
  const canFleetWrite = usePermission(PERMISSIONS.fleetWrite)
  const canFinance = usePermission(PERMISSIONS.financeRead)

  const monitor = useFleetMonitor()

  function setFilter(next: MonitorFilter) {
    const qs = new URLSearchParams(searchParams.toString())
    if (next === "todos") qs.delete("estado")
    else qs.set("estado", next)
    const query = qs.toString()
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  const inBranch = useMemo(
    () => (branch ? monitor.items.filter((i) => i.truck.branch_id === branch) : monitor.items),
    [monitor.items, branch],
  )
  const visible = useMemo(
    () => inBranch.filter((i) => matchesMonitorFilter(i, filter) && matchesMonitorSearch(i, search)),
    [inBranch, filter, search],
  )
  const counts = useMemo(() => countMonitor(inBranch), [inBranch])

  const { freights, drivers } = useMemo(
    () =>
      branch
        ? scopeToTrucks({ freights: monitor.freights, drivers: monitor.drivers }, inBranch)
        : { freights: monitor.freights, drivers: monitor.drivers },
    [branch, inBranch, monitor.freights, monitor.drivers],
  )
  const agenda = useMemo(() => buildDeliveryAgenda(freights, new Date()), [freights])
  const pending = useMemo(
    () => monitorPendingItems({ trucks: inBranch, freights, drivers, now: new Date() }),
    [inBranch, freights, drivers],
  )
  const driverNames = useMemo(() => new Map(monitor.drivers.map((d) => [d.id, d.name])), [monitor.drivers])
  const plates = useMemo(() => new Map(monitor.items.map((i) => [i.truck.id, i.truck.plate])), [monitor.items])

  // Sem fretes, motoristas e alertas lidos, zero seria falso: os painéis esperam.
  const panelsLoading = monitor.isLoading || (!monitor.error && monitor.detailsLoading)
  const [agendaKey, setAgendaKey] = useState<string | null>(null)
  const agendaRef = useRef<HTMLDivElement>(null)
  const trucksRef = useRef<HTMLElement>(null)

  function openAgenda(key: string) {
    setAgendaKey(key)
    reveal(agendaRef.current)
  }
  function filterTrucks(next: MonitorFilter) {
    setFilter(next)
    if (next !== "todos") reveal(trucksRef.current)
  }

  // Link que já chega filtrado (Início → "Parados") abre direto na lista.
  const arrivedFiltered = useRef(filter !== "todos")
  useEffect(() => {
    if (panelsLoading || !arrivedFiltered.current) return
    arrivedFiltered.current = false
    reveal(trucksRef.current)
  }, [panelsLoading])

  const freightNumber = (n: number) => (monitor.error || monitor.freightsUnavailable ? null : n)

  return (
    <AppCanvas>
      <div className="mx-auto flex w-full max-w-[110rem] flex-col gap-4 md:gap-5">
        <PageHeader
          className="mb-0"
          title="Monitoramento"
          description="A operação agora: frota, entregas e pendências"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {branches.length > 1 ? (
                <EntityFilterSelect
                  value={branch}
                  onValueChange={setBranch}
                  items={branches.map((b) => ({ id: b.id, label: b.name }))}
                  allLabel="Todas as filiais"
                  className="sm:w-48"
                />
              ) : null}
              <MonitorUpdatedAt
                lastUpdated={monitor.lastUpdated}
                isValidating={monitor.isValidating}
                onRefresh={monitor.refresh}
              />
              {canFreightWrite ? (
                <Button asChild>
                  <Link href="/dashboard/fretes/novo">Novo frete</Link>
                </Button>
              ) : null}
            </div>
          }
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 md:gap-5">
          <FleetUsagePanel
            className="lg:col-span-7 xl:col-span-5"
            counts={counts}
            value={filter}
            onSelect={filterTrucks}
            isLoading={panelsLoading}
            error={monitor.error}
            onRetry={monitor.refresh}
          />
          <MonitorKpis
            className="lg:col-span-5 xl:col-span-4"
            isLoading={panelsLoading}
            dueToday={freightNumber(agenda.days[1].freights.length)}
            late={freightNumber(agenda.days[0].freights.length)}
            notStarted={freightNumber(countNotStarted(freights))}
            withoutDriver={freightNumber(freights.filter(isMissingDriver).length)}
            onOpenToday={() => openAgenda(businessYmd(new Date()))}
            onOpenLate={() => openAgenda(LATE_KEY)}
            onOpenNotStarted={() => filterTrucks("atencao")}
          />
          <FreightsByMonthPanel className="max-lg:order-last lg:col-span-12 xl:col-span-3" />
          <div ref={agendaRef} className="flex scroll-mt-32 lg:col-span-7">
            <DeliveryAgendaPanel
              className="w-full min-w-0"
              agenda={agenda}
              selectedKey={agendaKey ?? defaultAgendaKey(agenda)}
              onSelect={setAgendaKey}
              driverNames={driverNames}
              plates={plates}
              isLoading={panelsLoading}
              unavailable={Boolean(monitor.error) || monitor.freightsUnavailable}
              onRetry={monitor.refresh}
            />
          </div>
          <NeedsYouList
            className="lg:col-span-5"
            items={pending}
            isLoading={panelsLoading}
            error={monitor.error}
            incomplete={incompleteReason({
              unavailable: monitor.detailsUnavailable,
              truncated:
                monitor.freightsTruncated ||
                monitor.driversTruncated ||
                monitor.totalTrucks > monitor.items.length,
            })}
            onRetry={monitor.refresh}
          />
        </div>
        <p className="sr-only" aria-live="polite">
          {monitor.isLoading
            ? ""
            : `${counts.emViagem} em viagem, ${counts.parados} parados, ${counts.atencao} com atenção, ${counts.inativos} inativos, ${counts.total} no total.`}
        </p>

        <section
          ref={trucksRef}
          aria-labelledby="monitor-trucks-title"
          className="mt-2 flex scroll-mt-32 flex-col gap-4"
        >
          <h2 id="monitor-trucks-title" className="text-lg font-semibold tracking-tight">
            Caminhões
          </h2>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <StatusFilterChips
              value={filter === "todos" ? "all" : filter}
              onChange={(v) => setFilter(v === "all" ? "todos" : v)}
              chips={MONITOR_FILTERS.map((f) => ({
                value: f === "todos" ? ("all" as const) : f,
                label: MONITOR_FILTER_LABELS[f],
                count: monitor.isLoading ? undefined : counts[CHIP_COUNT[f]],
                dotClassName: FILTER_TONE[f] ? statusDotClass(FILTER_TONE[f]) : undefined,
              }))}
            />
            <ListSearchField
              value={search}
              onChange={setSearch}
              placeholder="Buscar placa ou motorista"
              debounceMs={150}
              className="sm:w-72"
            />
          </div>

          {monitor.detailsUnavailable && !monitor.error ? (
            <p role="status" className="text-xs text-muted-foreground">
              Detalhes das viagens indisponíveis no momento; os caminhões aparecem com o status do sistema.
            </p>
          ) : null}
          {monitor.totalTrucks > monitor.items.length || monitor.freightsTruncated || monitor.driversTruncated ? (
            <p role="status" className="text-xs text-muted-foreground">
              Mostrando {monitor.items.length} de {monitor.totalTrucks} caminhões
              {monitor.freightsTruncated || monitor.driversTruncated
                ? ` (lista incompleta: ${[
                    monitor.freightsTruncated ? "fretes ativos" : null,
                    monitor.driversTruncated ? "motoristas" : null,
                  ]
                    .filter(Boolean)
                    .join(" e ")})`
                : ""}
              .
            </p>
          ) : null}

          {monitor.isLoading ? (
            <FleetMonitorGridSkeleton />
          ) : monitor.error ? (
            <QueryErrorState
              description={
                monitor.error instanceof Error ? monitor.error.message : "Falha ao carregar a frota."
              }
              onRetry={monitor.refresh}
            />
          ) : (
            <FleetMonitorGrid
              items={visible}
              hasTrucks={monitor.items.length > 0}
              onShowAll={() => {
                setSearch("")
                setFilter("todos")
              }}
              onCreateTruck={canFleetWrite ? () => router.push("/dashboard/frota/novo") : undefined}
            />
          )}
        </section>

        {canFinance ? (
          <div className="flex justify-end">
            <Button asChild variant="link" size="sm" className="text-muted-foreground">
              <Link href="/dashboard/financeiro">
                Ver financeiro
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
        ) : null}
      </div>
    </AppCanvas>
  )
}
