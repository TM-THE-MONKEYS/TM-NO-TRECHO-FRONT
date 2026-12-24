/**
 * Painéis do Monitoramento (`/dashboard`): uso da frota, agenda de entregas,
 * pendências e fretes por mês. Puro (sem React/SWR); tudo sai das mesmas
 * listas da grade, para os números nunca divergirem dos cards.
 */
import { dayNumber, daysUntil, shortDayMonth, ymdFromToday } from "@/lib/home/day"
import { isActiveFreight, isAssignedNotStarted, isLate } from "@/lib/home/freights"
import {
  adminPendingItems,
  lateItem,
  rankPending,
  type PendingItem,
  type PendingKind,
} from "@/lib/home/pending-items"
import type { MonitorTruck } from "@/lib/fleet/monitor-status"
import type { Driver, FreightOrder, FreightsPerTruckMonth } from "@/types"

/** Dias mostrados na agenda, contando hoje. */
export const AGENDA_DAYS = 7
export const LATE_KEY = "atrasadas"

const WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"]

/** % da frota em operação (sem inativos) que está em viagem; `null` sem frota em operação. */
export function fleetUsage(counts: { emViagem: number; inativos: number; total: number }) {
  const operating = counts.total - counts.inativos
  return {
    operating,
    percent: operating > 0 ? Math.round((counts.emViagem / operating) * 100) : null,
  }
}

export interface AgendaDay {
  /** `YYYY-MM-DD` ou `LATE_KEY`. */
  key: string
  /** "Atrasadas", "Hoje", "sex". */
  label: string
  /** "25/12"; vazio em atrasadas. */
  date: string
  isLate: boolean
  freights: FreightOrder[]
}

export interface DeliveryAgenda {
  days: AgendaDay[]
  /** Fretes ativos com entrega depois da janela. */
  later: number
  /** Fretes ativos sem prazo cadastrado. */
  withoutDeadline: number
}

function byDeadline(a: FreightOrder, b: FreightOrder): number {
  const d = (dayNumber(a.deadline_at) ?? 0) - (dayNumber(b.deadline_at) ?? 0)
  return d !== 0 ? d : a.code.localeCompare(b.code, "pt-BR")
}

/** Fretes ativos por dia de entrega: atrasadas + hoje + próximos dias. */
export function buildDeliveryAgenda(freights: FreightOrder[], now: Date): DeliveryAgenda {
  const late: AgendaDay = { key: LATE_KEY, label: "Atrasadas", date: "", isLate: true, freights: [] }
  const days: AgendaDay[] = Array.from({ length: AGENDA_DAYS }, (_, i) => {
    const key = ymdFromToday(now, i)
    return {
      key,
      label: i === 0 ? "Hoje" : WEEKDAYS[new Date(`${key}T00:00:00Z`).getUTCDay()],
      date: shortDayMonth(key),
      isLate: false,
      freights: [],
    }
  })
  let later = 0
  let withoutDeadline = 0
  for (const f of freights) {
    if (!isActiveFreight(f)) continue
    const offset = daysUntil(f.deadline_at, now)
    if (offset == null) withoutDeadline++
    else if (offset < 0) late.freights.push(f)
    else if (offset < AGENDA_DAYS) days[offset].freights.push(f)
    else later++
  }
  const all = [late, ...days]
  for (const d of all) d.freights.sort(byDeadline)
  return { days: all, later, withoutDeadline }
}

/** Dia aberto ao entrar: atrasadas, senão o primeiro dia com entrega, senão hoje. */
export function defaultAgendaKey(agenda: DeliveryAgenda): string {
  return (agenda.days.find((d) => d.freights.length > 0) ?? agenda.days[1]).key
}

const MONITOR_PENDING_ORDER: PendingKind[] = [
  "late",
  "trip_not_started",
  "cnh_expired",
  "maintenance_due",
  "no_driver",
  "cnh_expiring",
  "maintenance_soon",
]

/** Pendências do admin + entregas atrasadas, que vêm primeiro. Frete atrasado aparece uma vez só. */
export function monitorPendingItems(input: {
  trucks: MonitorTruck[]
  freights: FreightOrder[]
  drivers: Driver[]
  now: Date
}): PendingItem[] {
  const late = input.freights.filter((f) => isLate(f, input.now))
  const lateHrefs = new Set(late.map((f) => `/dashboard/fretes/${f.id}`))
  const others = adminPendingItems(input).filter((i) => !lateHrefs.has(i.href))
  return rankPending([...late.map(lateItem), ...others], MONITOR_PENDING_ORDER)
}

export function countNotStarted(freights: FreightOrder[]): number {
  return freights.filter(isAssignedNotStarted).length
}

/** Recorte por filial: a lista de fretes não traz filial, então vale a do caminhão. */
export function scopeToTrucks(
  input: { freights: FreightOrder[]; drivers: Driver[] },
  trucks: MonitorTruck[],
): { freights: FreightOrder[]; drivers: Driver[] } {
  const truckIds = new Set(trucks.map((t) => t.truck.id))
  const freights = input.freights.filter((f) => f.truck_id && truckIds.has(f.truck_id))
  const driverIds = new Set(freights.map((f) => f.driver_id))
  return { freights, drivers: input.drivers.filter((d) => driverIds.has(d.id)) }
}

/** Prazo no card do caminhão. `null` = frete sem prazo. */
export function deadlineInfo(
  freight: Pick<FreightOrder, "deadline_at">,
  now: Date,
): { label: string; urgency: "late" | "today" | "normal" } | null {
  const days = daysUntil(freight.deadline_at, now)
  if (days == null) return null
  if (days < 0) return { label: `Atrasado desde ${shortDayMonth(freight.deadline_at)}`, urgency: "late" }
  if (days === 0) return { label: "Entrega hoje", urgency: "today" }
  return { label: `Entrega ${shortDayMonth(freight.deadline_at)}`, urgency: "normal" }
}

/** Média de fretes dos meses fechados com movimento; `null` se não houver nenhum. */
export function closedMonthsFreightAverage(months: FreightsPerTruckMonth[]): number | null {
  const closed = months.filter((m) => !m.em_andamento && m.fretes > 0)
  if (closed.length === 0) return null
  return Math.round(closed.reduce((sum, m) => sum + m.fretes, 0) / closed.length)
}
