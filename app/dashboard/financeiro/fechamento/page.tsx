import { Suspense } from "react"
import { FechamentoView } from "@/components/financeiro/fechamento/fechamento-view"

export default function FechamentoPage() {
  return (
    <Suspense fallback={null}>
      <FechamentoView />
    </Suspense>
  )
}
