import { SettlementReceiptView } from "@/components/financeiro/fechamento/settlement-receipt"

export default async function ReciboFechamentoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <SettlementReceiptView settlementId={id} audience="financeiro" />
}
