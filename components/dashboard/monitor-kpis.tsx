"use client"

import Link from "next/link"
import { AlarmClock, CalendarClock, Clock, UserX, type LucideIcon } from "lucide-react"
import { enterStyle, HOME_FOCUS } from "@/components/home/home-ui"
import { Skeleton } from "@/components/ui/skeleton"
import { statusSoftClass, type StatusTone } from "@/lib/ui/status-colors"
import { cn } from "@/lib/utils"

type Kpi = {
  key: string
  label: string
  value: number | null
  /** Cor só quando há algo a ver; zero fica neutro. */
  tone: StatusTone
  icon: LucideIcon
  action: { href: string } | { onClick: () => void }
}

function KpiTile({ kpi, isLoading }: { kpi: Kpi; isLoading?: boolean }) {
  const Icon = kpi.icon
  const className = cn(
    "glass glass-interactive flex h-full min-h-[7.5rem] w-full flex-col justify-between gap-3 p-4 text-left",
    HOME_FOCUS,
  )
  const content = (
    <>
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full",
          statusSoftClass(kpi.value ? kpi.tone : "neutral"),
        )}
        aria-hidden
      >
        <Icon className="size-[1.125rem]" />
      </span>
      <span className="block">
        {isLoading ? (
          <Skeleton className="h-7 w-10 bg-foreground/10" />
        ) : (
          <span className="block text-3xl font-semibold leading-none tracking-tight">{kpi.value ?? "—"}</span>
        )}
        <span className="mt-1.5 block text-sm leading-snug text-muted-foreground">{kpi.label}</span>
      </span>
    </>
  )
  return "href" in kpi.action ? (
    <Link href={kpi.action.href} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={kpi.action.onClick} className={className}>
      {content}
    </button>
  )
}

/** Quatro números da operação. `null` = os fretes não carregaram (mostra "—", nunca zero). */
export function MonitorKpis({
  dueToday,
  late,
  notStarted,
  withoutDriver,
  onOpenToday,
  onOpenLate,
  onOpenNotStarted,
  isLoading,
  className,
}: {
  dueToday: number | null
  late: number | null
  notStarted: number | null
  withoutDriver: number | null
  onOpenToday: () => void
  onOpenLate: () => void
  onOpenNotStarted: () => void
  isLoading?: boolean
  className?: string
}) {
  const kpis: Kpi[] = [
    { key: "today", label: "Entregas hoje", value: dueToday, tone: "info", icon: CalendarClock, action: { onClick: onOpenToday } },
    { key: "late", label: "Entregas atrasadas", value: late, tone: "danger", icon: AlarmClock, action: { onClick: onOpenLate } },
    { key: "not-started", label: "Viagens a iniciar", value: notStarted, tone: "warning", icon: Clock, action: { onClick: onOpenNotStarted } },
    { key: "no-driver", label: "Fretes sem motorista", value: withoutDriver, tone: "warning", icon: UserX, action: { href: "/dashboard/fretes" } },
  ]
  return (
    <ul
      className={cn("home-enter grid grid-cols-2 gap-3 md:gap-4", className)}
      style={enterStyle(60)}
      aria-label="Números da operação"
      aria-busy={isLoading}
    >
      {kpis.map((k) => (
        <li key={k.key}>
          <KpiTile kpi={k} isLoading={isLoading} />
        </li>
      ))}
    </ul>
  )
}
