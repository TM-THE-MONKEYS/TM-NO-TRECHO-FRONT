import { describe, expect, it } from "vitest"
import type { TrackingUpdate } from "@/types"
import {
  formatOccurrenceObservation,
  parseOccurrenceFromTracking,
  trackingUpdatesToOccurrences,
  trackingUpdatesWithoutOccurrences,
} from "./occurrences"

function update(observacao?: string): TrackingUpdate {
  return {
    id: "t1",
    freight_id: "f1",
    status: "em_transito",
    observacao,
    created_at: "2026-12-24T10:00:00Z",
  } as TrackingUpdate
}

describe("ocorrências no rastreamento", () => {
  it("reconhece a marca como o back devolve, em maiúsculas", () => {
    const saved = update(formatOccurrenceObservation("atraso", "Pneu furado").toUpperCase())
    expect(parseOccurrenceFromTracking(saved)).toMatchObject({
      type: "atraso",
      description: "PNEU FURADO",
    })
    expect(trackingUpdatesToOccurrences([saved])).toHaveLength(1)
    expect(trackingUpdatesWithoutOccurrences([saved])).toHaveLength(0)
  })

  it("continua lendo a marca em minúsculas", () => {
    const saved = update(formatOccurrenceObservation("avaria", "Caixa amassada"))
    expect(parseOccurrenceFromTracking(saved)).toMatchObject({
      type: "avaria",
      description: "Caixa amassada",
    })
  })

  it("deixa atualizações comuns fora das ocorrências", () => {
    const common = update("SAIU DO PÁTIO")
    expect(parseOccurrenceFromTracking(common)).toBeNull()
    expect(trackingUpdatesWithoutOccurrences([common, update()])).toHaveLength(2)
  })
})
