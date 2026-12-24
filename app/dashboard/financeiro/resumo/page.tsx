import { Suspense } from "react"
import { MonthlySummaryView } from "@/components/financeiro/resumo/monthly-summary-view"

export default function ResumoDoMesPage() {
  return (
    <Suspense fallback={null}>
      <MonthlySummaryView />
    </Suspense>
  )
}
