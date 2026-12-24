import { describe, expect, it } from "vitest"
import type { MonitorTruck } from "@/lib/fleet/monitor-status"
import type { Driver, FreightOrder, FreightsPerTruckMonth, Truck } from "@/types"
import {
  LATE_KEY,
  buildDeliveryAgenda,
  closedMonthsFreightAverage,
  countNotStarted,
  deadlineInfo,
  defaultAgendaKey,
  fleetUsage,
  monitorPendingItems,
  scopeToTrucks,
} from "./monitor-dashboard"

/** 22h de 24/12 em São Paulo: em UTC já é dia 25. */
const NOW = new Date("2026-12-25T01:00:00Z")

function freight(over: Partial<FreightOrder>): FreightOrder {
  return {
    id: "f1",
    code: "OF-1",
    origin_city: "Santos",
    origin_state: "SP",
    destination_city: "Curitiba",
    destination_state: "PR",
    status: "em_transporte",
    km_inicial: 100,
    driver_id: "d1",
    truck_id: "t1",
    ...over,
  } as FreightOrder
}

function truck(id: string, over: Partial<MonitorTruck> = {}): MonitorTruck {
  return {
    truck: { id, plate: id.toUpperCase() } as Truck,
    state: "em_viagem",
    freightMissing: false,
    flags: [],
    ...over,
  }
}

function month(fretes: number, em_andamento = false): FreightsPerTruckMonth {
  return { mes: 1, ano: 2026, fretes, em_andamento, fretes_sem_caminhao: 0, caminhoes: 1, media_por_caminhao: 1 }
}

describe("fleetUsage", () => {
  it("ignora inativos no percentual", () => {
    expect(fleetUsage({ emViagem: 6, inativos: 2, total: 12 })).toEqual({ operating: 10, percent: 60 })
  })
  it("não inventa percentual sem frota em operação", () => {
    expect(fleetUsage({ emViagem: 0, inativos: 3, total: 3 }).percent).toBeNull()
  })
})

describe("buildDeliveryAgenda", () => {
  const agenda = buildDeliveryAgenda(
    [
      freight({ id: "late2", code: "B", deadline_at: "2026-12-23" }),
      freight({ id: "late1", code: "A", deadline_at: "2026-12-20" }),
      freight({ id: "today", deadline_at: "2026-12-24" }),
      freight({ id: "last", deadline_at: "2026-12-30" }),
      freight({ id: "after", deadline_at: "2026-12-31" }),
      freight({ id: "none", deadline_at: null }),
      freight({ id: "done", status: "entregue", deadline_at: "2026-12-24" }),
    ],
    NOW,
  )
  it("separa por dia de São Paulo, atrasadas primeiro", () => {
    expect(agenda.days).toHaveLength(8)
    expect(agenda.days[0].freights.map((f) => f.id)).toEqual(["late1", "late2"])
    expect(agenda.days[1]).toMatchObject({ key: "2026-12-24", label: "Hoje", date: "24/12" })
    expect(agenda.days[1].freights.map((f) => f.id)).toEqual(["today"])
    expect(agenda.days[2]).toMatchObject({ label: "sex", date: "25/12", freights: [] })
    expect(agenda.days[7].freights.map((f) => f.id)).toEqual(["last"])
  })
  it("conta o que ficou fora da janela e sem prazo", () => {
    expect(agenda.later).toBe(1)
    expect(agenda.withoutDeadline).toBe(1)
  })
  it("abre em atrasadas; sem nada, abre em hoje", () => {
    expect(defaultAgendaKey(agenda)).toBe(LATE_KEY)
    expect(defaultAgendaKey(buildDeliveryAgenda([], NOW))).toBe("2026-12-24")
  })
})

describe("monitorPendingItems", () => {
  it("põe atraso primeiro e não repete o mesmo frete", () => {
    const f = freight({ id: "x", km_inicial: null, status: "confirmado", deadline_at: "2026-12-20" })
    const other = freight({ id: "y", code: "OF-2", km_inicial: null, status: "confirmado", truck_id: "t2" })
    const items = monitorPendingItems({
      trucks: [
        truck("t1", { state: "aguardando_inicio", freight: f }),
        truck("t2", { state: "aguardando_inicio", freight: other }),
      ],
      freights: [f, other],
      drivers: [],
      now: NOW,
    })
    expect(items.map((i) => i.id)).toEqual(["late:x", "notstarted:y"])
  })
})

describe("scopeToTrucks", () => {
  it("fica só com fretes e motoristas dos caminhões da filial", () => {
    const scoped = scopeToTrucks(
      {
        freights: [freight({}), freight({ id: "f2", truck_id: "t2", driver_id: "d2" }), freight({ id: "f3", truck_id: null })],
        drivers: [{ id: "d1" }, { id: "d2" }] as Driver[],
      },
      [truck("t2")],
    )
    expect(scoped.freights.map((f) => f.id)).toEqual(["f2"])
    expect(scoped.drivers.map((d) => d.id)).toEqual(["d2"])
  })
})

describe("deadlineInfo", () => {
  it("diz atraso, hoje, data ou nada", () => {
    expect(deadlineInfo({ deadline_at: "2026-12-23" }, NOW)).toEqual({ label: "Atrasado desde 23/12", urgency: "late" })
    expect(deadlineInfo({ deadline_at: "2026-12-24" }, NOW)?.label).toBe("Entrega hoje")
    expect(deadlineInfo({ deadline_at: "2026-12-26" }, NOW)?.label).toBe("Entrega 26/12")
    expect(deadlineInfo({ deadline_at: null }, NOW)).toBeNull()
  })
})

describe("contagens", () => {
  it("conta só viagem com motorista e sem KM inicial", () => {
    expect(countNotStarted([freight({}), freight({ km_inicial: null }), freight({ km_inicial: null, driver_id: null })])).toBe(1)
  })
  it("média ignora mês em andamento e meses sem frete", () => {
    expect(closedMonthsFreightAverage([month(0), month(10), month(15), month(99, true)])).toBe(13)
    expect(closedMonthsFreightAverage([month(5, true)])).toBeNull()
  })
})
