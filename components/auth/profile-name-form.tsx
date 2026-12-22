"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { updateUserName } from "@/lib/api/services/users"
import { isMotoristaRole } from "@/lib/fuel/eligibility"

const schema = z.object({
  nome: z
    .string()
    .trim()
    .min(2, "Informe seu nome")
    .max(150, "Use até 150 caracteres"),
})

type FormData = z.infer<typeof schema>

/**
 * Nome exibido na saudação do Início e no menu do usuário.
 * Motorista não edita aqui: o nome dele vem do cadastro feito pelo administrador.
 */
export function ProfileNameForm() {
  const { user, refreshUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { nome: user?.name ?? "" },
  })

  if (!user || user.must_change_password || isMotoristaRole(user)) return null
  const userId = user.id

  async function onSubmit(data: FormData) {
    setLoading(true)
    try {
      const saved = await updateUserName(userId, data.nome)
      reset({ nome: saved.nome })
      toast.success("Nome salvo")
      await refreshUser()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha ao salvar o nome")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader>
        <CardTitle>Seu nome</CardTitle>
        <CardDescription>Aparece na saudação do Início e no menu do usuário.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="profile-name">Nome</Label>
            <Input
              id="profile-name"
              autoComplete="name"
              aria-invalid={errors.nome ? true : undefined}
              aria-describedby={errors.nome ? "profile-name-error" : undefined}
              {...register("nome")}
            />
            {errors.nome && (
              <p id="profile-name-error" role="alert" className="text-sm text-destructive">
                {errors.nome.message}
              </p>
            )}
          </div>
          <Button type="submit" disabled={loading || !isDirty}>
            {loading ? "Salvando..." : "Salvar nome"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
