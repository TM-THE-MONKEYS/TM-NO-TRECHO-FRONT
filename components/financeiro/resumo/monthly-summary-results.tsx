import Link from "next/link"
import { Card } from "@/components/ui/card"
import { formatBRL } from "@/lib/format/currency"
import { SEMANTIC } from "@/lib/ui/status-colors"
import { cn } from "@/lib/utils"
import type { FreightMonthResult, TruckMonthResult } from "@/types/monthly-summary"

const oneDecimal = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const formatKm = (km: number | null) =>
  km == null ? "—" : `${Math.round(km).toLocaleString("pt-BR")} km`
const formatKmL = (v: number | null) => (v == null ? "—" : `${oneDecimal.format(v)} km/l`)

function Money({ value, className }: { value: number; className?: string }) {
  return (
    <span
      className={cn(
        "font-medium tabular-nums",
        value < 0 ? SEMANTIC.negative : SEMANTIC.positive,
        className,
      )}
    >
      {formatBRL(value)}
    </span>
  )
}

/** Resultado por caminhão: tabela no computador, lista no celular. */
export function TruckResults({ trucks }: { trucks: TruckMonthResult[] }) {
  if (trucks.length === 0) return null
  return (
    <Card variant="glass" size="none" className="p-4 md:p-5">
      <section aria-labelledby="summary-trucks">
        <h2 id="summary-trucks" className="text-base font-semibold tracking-tight">
          Resultado por caminhão
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Fretes entregues, menos os custos do frete e a comissão. O consumo é aproximado.
        </p>

        <ul className="mt-2 divide-y divide-foreground/10 md:hidden print:hidden">
          {trucks.map((t) => (
            <li key={t.truck_id} className="py-3 last:pb-0">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 truncate">
                  <span className="font-medium">{t.placa}</span>{" "}
                  <span className="text-muted-foreground">{t.modelo}</span>
                </span>
                {t.fretes_entregues > 0 ? <Money value={t.resultado} className="shrink-0" /> : null}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                {t.fretes_entregues === 0
                  ? "Nenhum frete entregue"
                  : [
                      `${t.fretes_entregues} ${t.fretes_entregues === 1 ? "frete" : "fretes"}`,
                      t.km_rodado == null ? null : formatKm(t.km_rodado),
                      t.consumo_km_l == null ? null : formatKmL(t.consumo_km_l),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-3 hidden overflow-x-auto md:block print:block">
          <table className="w-full text-sm tabular-nums print:text-xs">
            <thead>
              <tr className="border-b border-foreground/10 text-xs text-muted-foreground">
                <th scope="col" className="py-2 pr-3 text-left font-medium">Caminhão</th>
                {["Fretes", "Receita", "Custos", "Resultado", "Km", "Consumo"].map((h) => (
                  <th key={h} scope="col" className="px-3 py-2 print:px-1.5 text-right font-medium last:pr-0">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/10">
              {trucks.map((t) => (
                <tr key={t.truck_id}>
                  <th scope="row" className="py-2.5 pr-3 text-left font-normal">
                    <span className="font-medium">{t.placa}</span>{" "}
                    <span className="text-muted-foreground">{t.modelo}</span>
                  </th>
                  <td className="px-3 py-2.5 print:px-1.5 text-right">{t.fretes_entregues}</td>
                  <td className="px-3 py-2.5 print:px-1.5 text-right">{formatBRL(t.receita)}</td>
                  <td className="px-3 py-2.5 print:px-1.5 text-right">{formatBRL(t.custos)}</td>
                  <td className="px-3 py-2.5 print:px-1.5 text-right">
                    {t.fretes_entregues > 0 ? <Money value={t.resultado} /> : "—"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 print:px-1.5 text-right">{formatKm(t.km_rodado)}</td>
                  <td className="whitespace-nowrap py-2.5 pl-3 text-right">{formatKmL(t.consumo_km_l)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </Card>
  )
}

export function FreightResults({
  worst,
  best,
}: {
  worst: FreightMonthResult[]
  best: FreightMonthResult[]
}) {
  if (worst.length === 0) return null
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <FreightList title={best.length ? "Fretes com menor resultado" : "Resultado dos fretes"} freights={worst} />
      {best.length > 0 ? <FreightList title="Fretes com maior resultado" freights={best} /> : null}
    </div>
  )
}

function FreightList({ title, freights }: { title: string; freights: FreightMonthResult[] }) {
  return (
    <Card variant="glass" size="none" className="p-4 md:p-5">
      <h2 className="text-base font-semibold tracking-tight">{title}</h2>
      <ul className="mt-1 divide-y divide-foreground/10">
        {freights.map((f) => (
          <li key={f.freight_id}>
            <Link
              href={`/dashboard/fretes/${f.freight_id}`}
              className="flex items-baseline justify-between gap-3 rounded py-2.5 text-sm hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">{f.rota || f.codigo}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {[f.codigo, f.cliente, f.placa].filter(Boolean).join(" · ")}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <Money value={f.resultado} />
                <span className="block text-xs text-muted-foreground tabular-nums">
                  de {formatBRL(f.receita)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}
