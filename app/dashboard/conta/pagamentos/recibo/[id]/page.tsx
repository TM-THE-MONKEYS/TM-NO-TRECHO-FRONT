import { SettlementReceiptView } from "@/components/financeiro/fechamento/settlement-receipt"

/** Recibo visto pelo motorista: a API só devolve o dele, sem comissão por frete. */
export default async function MeuReciboPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <SettlementReceiptView settlementId={id} audience="motorista" />
}
