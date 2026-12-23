"use client"

import Link from "next/link"
import { ArrowLeft, Users } from "lucide-react"
import { useCallback } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import useSWR from "swr"
import { AppCanvas } from "@/components/layout/app-canvas"
import { CompetenciaNavigator } from "@/components/shared/competencia-navigator"
import { PageHeader } from "@/components/shared/page-header"
import { QueryErrorState } from "@/components/shared/query-error-state"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/providers/auth-provider"
import { useCompetencia } from "@/hooks/use-competencia"
import {
  getSettlementOverview,
  invalidateSettlementCaches,
  settlementKeys,
} from "@/lib/api/services/driver-settlements"
import { isAdminRole } from "@/lib/rbac/permissions"
import { cn } from "@/lib/utils"
import { DriverSettlementPanel } from "./driver-settlement-panel"
import { SettlementOverviewList } from "./settlement-overview-list"

const DRIVER_PARAM = "motorista"

export function FechamentoView() {
  const { user } = useAuth()
  const canAdmin = isAdminRole(user?.role) || user?.role === "financeiro"
  const { competencia, shift, canGoForward } = useCompetencia()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const driverId = searchParams.get(DRIVER_PARAM) ?? undefined

  const setDriver = useCallback(
    (id: string | undefined) => {
      const params = new URLSearchParams(searchParams.toString())
      if (id) params.set(DRIVER_PARAM, id)
      else params.delete(DRIVER_PARAM)
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [pathname, router, searchParams],
  )

  const overview = useSWR(canAdmin ? settlementKeys.overview(competencia) : null, () =>
    getSettlementOverview(competencia),
  )

  const backHref = `/dashboard/financeiro?competencia=${competencia.ano}-${String(competencia.mes).padStart(2, "0")}`

  if (!canAdmin) {
    return (
      <AppCanvas>
        <p className="p-6 text-sm text-muted-foreground">Acesso restrito ao financeiro.</p>
      </AppCanvas>
    )
  }

  return (
    <AppCanvas>
      <PageHeader
        title="Fechamento de motoristas"
        description="Comissões do mês menos os adiantamentos já entregues. Feche para pagar o líquido."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <CompetenciaNavigator
              mes={competencia.mes}
              ano={competencia.ano}
              onPrevious={() => shift(-1)}
              onNext={() => shift(1)}
              nextDisabled={!canGoForward}
            />
            <Button variant="outline" size="sm" asChild>
              <Link href={backHref}>
                <ArrowLeft className="h-4 w-4" />
                Financeiro
              </Link>
            </Button>
          </div>
        }
      />

      {overview.error ? (
        <QueryErrorState onRetry={() => void overview.mutate()} />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:h-[calc(100dvh-12rem)] lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
          <div className={cn("min-h-0", driverId && "hidden lg:flex lg:flex-col")}>
            <SettlementOverviewList
              data={overview.data}
              isLoading={overview.isLoading}
              selectedId={driverId}
              onSelect={setDriver}
            />
          </div>
          <div className={cn("min-h-0", !driverId && "hidden lg:block")}>
            {driverId ? (
              <DriverSettlementPanel
                key={driverId}
                driverId={driverId}
                competencia={competencia}
                onBack={() => setDriver(undefined)}
                onChanged={async () => {
                  invalidateSettlementCaches()
                  await overview.mutate()
                }}
              />
            ) : (
              <div className="glass flex h-full flex-col items-center justify-center gap-3 p-10 text-center">
                <Users className="h-10 w-10 text-muted-foreground opacity-40" />
                <p className="max-w-xs text-sm text-muted-foreground">
                  Escolha um motorista para ver as comissões, lançar adiantamentos e fechar o mês.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </AppCanvas>
  )
}
