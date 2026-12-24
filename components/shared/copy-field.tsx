"use client"

import { toast } from "sonner"
import { FormField } from "@/components/shared/form-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

/** Valor só leitura com botão de copiar. */
export function CopyField({
  id,
  label,
  value,
  copied,
}: {
  id: string
  label: string
  value: string
  copied: string
}) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      toast.success(copied)
    } catch {
      toast.error("Não foi possível copiar")
    }
  }

  return (
    <FormField label={label} htmlFor={id}>
      <div className="flex items-center gap-2">
        <Input id={id} readOnly value={value} />
        <Button type="button" variant="outline" onClick={() => void copy()}>
          Copiar
        </Button>
      </div>
    </FormField>
  )
}
