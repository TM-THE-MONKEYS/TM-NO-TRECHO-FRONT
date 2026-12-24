import type { FreightOccurrence, TrackingUpdate } from "@/types"

/** Marcador em tm_tracking_updates.descricao / observacao (backend tracking). */
export const OCCURRENCE_TAG = "[[ocorrencia:"

/** O back grava a descrição em maiúsculas: a marca é reconhecida nas duas formas. */
const OCCURRENCE_PATTERN = /\[\[ocorrencia:([^\]]+)\]\]\s*([\s\S]*)/i

export function formatOccurrenceObservation(type: string, description: string): string {
  return `${OCCURRENCE_TAG}${type}]] ${description.trim()}`
}

export function isOccurrenceTrackingUpdate(update: TrackingUpdate): boolean {
  return (update.observacao ?? "").toLowerCase().includes(OCCURRENCE_TAG)
}

export function parseOccurrenceFromTracking(update: TrackingUpdate): FreightOccurrence | null {
  const text = update.observacao ?? ""
  if (!isOccurrenceTrackingUpdate(update)) return null
  const match = text.match(OCCURRENCE_PATTERN)
  const type = match?.[1]?.trim().toLowerCase() ?? "geral"
  const description = match?.[2]?.trim() ?? text
  return {
    id: update.id,
    freight_id: update.freight_id,
    type,
    description,
    created_at: update.evento_at ?? update.created_at,
  }
}

export function trackingUpdatesToOccurrences(updates: TrackingUpdate[]): FreightOccurrence[] {
  return updates
    .filter(isOccurrenceTrackingUpdate)
    .map(parseOccurrenceFromTracking)
    .filter((o): o is FreightOccurrence => o !== null)
}

export function trackingUpdatesWithoutOccurrences(updates: TrackingUpdate[]): TrackingUpdate[] {
  return updates.filter((u) => !isOccurrenceTrackingUpdate(u))
}
