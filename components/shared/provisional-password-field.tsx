"use client"

import { RefreshCw } from "lucide-react"
import type { UseFormRegisterReturn } from "react-hook-form"
import { FormField } from "@/components/shared/form-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PASSWORD_HINT } from "@/lib/auth/password-policy"

/** Senha provisória visível, com botão para gerar outra. */
export function ProvisionalPasswordField({
  id,
  label,
  error,
  registration,
  onGenerate,
}: {
  id: string
  label: string
  error?: string
  registration: UseFormRegisterReturn
  onGenerate: () => void
}) {
  return (
    <FormField
      label={label}
      htmlFor={id}
      error={error}
      hint={PASSWORD_HINT}
    >
      <div className="flex gap-2">
        <Input
          id={id}
          type="text"
          className="font-mono"
          autoComplete="new-password"
          {...registration}
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0"
          aria-label="Gerar senha"
          onClick={onGenerate}
        >
          <RefreshCw />
        </Button>
      </div>
    </FormField>
  )
}
