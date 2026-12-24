"use client"

import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { KeyRound, UserPlus, UserRoundPen } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { AppDialog } from "@/components/shared/app-dialog"
import { CopyField } from "@/components/shared/copy-field"
import { FormDialog } from "@/components/shared/form-dialog"
import { FormField } from "@/components/shared/form-field"
import { ProvisionalPasswordField } from "@/components/shared/provisional-password-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createUser, resetUserPassword, updateUser } from "@/lib/api/services/users"
import { generateProvisionalPassword, passwordSchema } from "@/lib/auth/password-policy"
import { OFFICE_ROLES, toOfficeRole } from "@/lib/equipe/office-roles"
import type { UserRead } from "@/types"

/** Acesso recém-criado ou redefinido, para o admin repassar à pessoa. */
export type IssuedAccess = { email: string; password: string; isNew: boolean }

const baseSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome").max(150, "Máximo 150 caracteres"),
  email: z.string().trim().email("E-mail inválido"),
  role: z.enum(["admin", "operador", "financeiro"], { required_error: "Escolha o papel" }),
})
const createSchema = baseSchema.extend({ password: passwordSchema })
const editSchema = baseSchema.extend({
  role: baseSchema.shape.role.optional(),
  password: z.string().optional(),
})
type UserForm = z.infer<typeof editSchema>

const errorMessage = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback)

type UserDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Sem usuário = cadastro novo. */
  user?: UserRead
  isSelf?: boolean
  onSaved: () => unknown
  onIssued: (access: IssuedAccess) => void
}

export function TeamUserDialog({
  open,
  onOpenChange,
  user,
  isSelf = false,
  onSaved,
  onIssued,
}: UserDialogProps) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<UserForm>({ resolver: zodResolver(user ? editSchema : createSchema) })

  useEffect(() => {
    if (!open) return
    reset({
      nome: user?.nome ?? "",
      email: user?.email ?? "",
      role: user ? toOfficeRole(user.role) : "operador",
      password: user ? undefined : generateProvisionalPassword(),
    })
  }, [open, user, reset])

  const selectedRole = watch("role")
  const roleHint = isSelf
    ? "Você não pode mudar o próprio papel."
    : OFFICE_ROLES.find((r) => r.value === selectedRole)?.description

  async function onSubmit({ nome, email, role, password }: UserForm) {
    try {
      if (user) {
        await updateUser(user.id, { nome, email, role: isSelf ? undefined : role })
        toast.success("Usuário atualizado")
      } else if (role && password) {
        const created = await createUser({ nome, email, role, password })
        onIssued({ email: created.email, password, isNew: true })
      }
      onOpenChange(false)
      await onSaved()
    } catch (e) {
      toast.error(errorMessage(e, "Não foi possível salvar o usuário"))
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      icon={user ? UserRoundPen : UserPlus}
      title={user ? "Editar usuário" : "Novo usuário"}
      description={
        user
          ? "Mudar o papel encerra o acesso atual da pessoa, que precisa entrar de novo."
          : "A pessoa entra com o e-mail e a senha provisória, e cria a própria senha no primeiro acesso."
      }
      submitLabel={user ? "Salvar" : "Criar usuário"}
      loading={isSubmitting}
      onSubmit={handleSubmit(onSubmit)}
    >
      <FormField label="Nome" htmlFor="team-nome" error={errors.nome?.message} required>
        <Input id="team-nome" autoComplete="off" {...register("nome")} />
      </FormField>
      <FormField label="E-mail" htmlFor="team-email" error={errors.email?.message} required>
        <Input
          id="team-email"
          type="email"
          autoComplete="off"
          placeholder="pessoa@empresa.com.br"
          {...register("email")}
        />
      </FormField>
      <FormField
        label="Papel"
        htmlFor="team-role"
        error={errors.role?.message}
        hint={roleHint}
        required
      >
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <Select value={field.value ?? ""} onValueChange={field.onChange} disabled={isSelf}>
              <SelectTrigger id="team-role">
                <SelectValue placeholder="Escolha o papel" />
              </SelectTrigger>
              <SelectContent>
                {OFFICE_ROLES.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </FormField>
      {!user && (
        <ProvisionalPasswordField
          id="team-password"
          label="Senha provisória"
          error={errors.password?.message}
          registration={register("password")}
          onGenerate={() =>
            setValue("password", generateProvisionalPassword(), { shouldValidate: true })
          }
        />
      )}
    </FormDialog>
  )
}

const resetSchema = z.object({ password: passwordSchema })

export function TeamResetPasswordDialog({
  user,
  onOpenChange,
  onIssued,
}: {
  user: UserRead | null
  onOpenChange: (open: boolean) => void
  onIssued: (access: IssuedAccess) => void
}) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof resetSchema>>({ resolver: zodResolver(resetSchema) })

  useEffect(() => {
    if (user) reset({ password: generateProvisionalPassword() })
  }, [user, reset])

  async function onSubmit({ password }: z.infer<typeof resetSchema>) {
    if (!user) return
    try {
      await resetUserPassword(user.id, password)
      onOpenChange(false)
      onIssued({ email: user.email, password, isNew: false })
    } catch (e) {
      toast.error(errorMessage(e, "Não foi possível redefinir a senha"))
    }
  }

  return (
    <FormDialog
      open={!!user}
      onOpenChange={onOpenChange}
      icon={KeyRound}
      title="Redefinir senha"
      description={`${user?.nome ?? "A pessoa"} sai de todos os aparelhos e cria uma senha nova ao entrar com a provisória.`}
      submitLabel="Redefinir senha"
      loading={isSubmitting}
      onSubmit={handleSubmit(onSubmit)}
    >
      <ProvisionalPasswordField
        id="team-reset-password"
        label="Nova senha provisória"
        error={errors.password?.message}
        registration={register("password")}
        onGenerate={() =>
          setValue("password", generateProvisionalPassword(), { shouldValidate: true })
        }
      />
    </FormDialog>
  )
}

export function IssuedAccessDialog({
  access,
  onClose,
}: {
  access: IssuedAccess | null
  onClose: () => void
}) {
  return (
    <AppDialog
      open={!!access}
      onOpenChange={(next) => !next && onClose()}
      icon={KeyRound}
      title={access?.isNew ? "Usuário criado" : "Senha provisória gerada"}
      description="Repasse o e-mail e a senha à pessoa. A senha não será exibida de novo, e o sistema pede a troca no primeiro acesso."
      footer={<Button onClick={onClose}>Entendi</Button>}
    >
      <div className="space-y-4">
        <CopyField
          id="team-issued-email"
          label="E-mail para login"
          value={access?.email ?? ""}
          copied="E-mail copiado!"
        />
        <CopyField
          id="team-issued-password"
          label="Senha provisória"
          value={access?.password ?? ""}
          copied="Senha copiada!"
        />
      </div>
    </AppDialog>
  )
}
