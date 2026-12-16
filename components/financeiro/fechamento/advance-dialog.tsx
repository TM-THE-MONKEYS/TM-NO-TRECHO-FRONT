"use client"

import { HandCoins } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { FormDialog } from "@/components/shared/form-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createDriverAdvance } from "@/lib/api/services/driver-settlements"
import { parseMoneyInput, todayLocalISO } from "@/lib/format/money-input"
import type { FormaPagamento } from "@/types/driver-settlement"
import { FORMA_PAGAMENTO_LABEL, errorMessage } from "./settlement-format"

const MAX_ADVANCE = 1_000_000

/** Montado só enquanto aberto (o pai renderiza condicionalmente): o estado nasce limpo. */
export function AdvanceDialog({
  open,
  onOpenChange,
  driverId,
  driverName,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  driverId: string
  driverName: string
  onSaved: () => unknown
}) {
  const [valor, setValor] = useState("")
  const [data, setData] = useState(todayLocalISO)
  const [forma, setForma] = useState<FormaPagamento>("pix")
  const [descricao, setDescricao] = useState("")
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit() {
    const parsed = parseMoneyInput(valor)
    if (parsed == null || parsed <= 0) {
      setError("Informe um valor maior que zero.")
      return
    }
    if (parsed > MAX_ADVANCE) {
      setError("Valor alto demais para um adiantamento. Confira os dígitos.")
      return
    }
    if (data > todayLocalISO()) {
      setError("A data não pode ser no futuro.")
      return
    }
    try {
      await createDriverAdvance({
        driver_id: driverId,
        valor: parsed,
        data,
        forma_pagamento: forma,
        descricao: descricao.trim() || undefined,
      })
      toast.success("Adiantamento registrado. Ele será descontado no próximo fechamento.")
      await onSaved()
      onOpenChange(false)
    } catch (e) {
      setError(errorMessage(e, "Não foi possível registrar o adiantamento."))
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Novo adiantamento"
      description={`Dinheiro entregue a ${driverName} antes do fechamento.`}
      icon={HandCoins}
      size="sm"
      submitLabel="Registrar adiantamento"
      submittingLabel="Registrando..."
      onSubmit={handleSubmit}
    >
      <div className="space-y-1.5">
        <Label htmlFor="adv-valor">Valor (R$)</Label>
        <Input
          id="adv-valor"
          inputMode="decimal"
          autoFocus
          placeholder="0,00"
          value={valor}
          onChange={(e) => {
            setValor(e.target.value)
            setError(null)
          }}
          aria-invalid={Boolean(error)}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="adv-data">Data</Label>
          <Input
            id="adv-data"
            type="date"
            max={todayLocalISO()}
            value={data}
            onChange={(e) => setData(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="adv-forma">Forma</Label>
          <Select value={forma} onValueChange={(v) => setForma(v as FormaPagamento)}>
            <SelectTrigger id="adv-forma">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(FORMA_PAGAMENTO_LABEL) as FormaPagamento[]).map((k) => (
                <SelectItem key={k} value={k}>
                  {FORMA_PAGAMENTO_LABEL[k]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="adv-desc">Observação (opcional)</Label>
        <Input
          id="adv-desc"
          maxLength={200}
          placeholder="Ex.: diesel na estrada, vale"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </FormDialog>
  )
}
