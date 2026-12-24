"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { KeyRound, UserPlus } from "lucide-react"
import { toast } from "sonner"
import { z } from "zod"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FormDialog } from "@/components/shared/form-dialog"
import { ProvisionalPasswordField } from "@/components/shared/provisional-password-field"
import { generateProvisionalPassword, passwordSchema } from "@/lib/auth/password-policy"
import { createAccountForDriver } from "@/lib/motoristas/create-driver-account"
import { resetDriverPassword } from "@/lib/api/services/drivers"
import { formatDriverSaveError } from "@/lib/motoristas/driver-errors"
import type { Driver } from "@/types"

const createAccountSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: passwordSchema,
})

const resetPasswordSchema = z.object({
  password: passwordSchema,
})

type CreateAccountForm = z.infer<typeof createAccountSchema>
type ResetPasswordForm = z.infer<typeof resetPasswordSchema>

type CreateAccountDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  driverId: string
  onCreated: (result: { driver: Driver; email: string; password: string }) => void
}

export function CreateDriverAccountDialog({
  open,
  onOpenChange,
  driverId,
  onCreated,
}: CreateAccountDialogProps) {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateAccountForm>({
    resolver: zodResolver(createAccountSchema),
    defaultValues: {
      email: "",
      password: generateProvisionalPassword(),
    },
  })

  useEffect(() => {
    if (!open) return
    reset({
      email: "",
      password: generateProvisionalPassword(),
    })
  }, [open, reset])

  async function onSubmit(data: CreateAccountForm) {
    try {
      const result = await createAccountForDriver(driverId, data.email, data.password)
      onOpenChange(false)
      onCreated({
        driver: result.driver,
        email: data.email.trim().toLowerCase(),
        password: result.provisionalPassword,
      })
    } catch (e) {
      toast.error(formatDriverSaveError(e))
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      icon={UserPlus}
      title="Criar conta de acesso"
      description="O motorista entra com CPF e a senha provisória. O e-mail fica para cadastro e recuperação."
      submitLabel="Criar conta"
      submittingLabel="Criando..."
      loading={isSubmitting}
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="space-y-2">
        <Label htmlFor="account-email">E-mail de login</Label>
        <Input
          id="account-email"
          type="email"
          placeholder="motorista@empresa.com.br"
          autoComplete="off"
          {...register("email")}
        />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>
      <ProvisionalPasswordField
        id="account-password"
        label="Senha provisória"
        error={errors.password?.message}
        registration={register("password")}
        onGenerate={() =>
          setValue("password", generateProvisionalPassword(), { shouldValidate: true })
        }
      />
    </FormDialog>
  )
}

type ResetPasswordDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  driverId: string
  onReset: (password: string) => void
}

export function ResetDriverPasswordDialog({
  open,
  onOpenChange,
  driverId,
  onReset,
}: ResetPasswordDialogProps) {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: generateProvisionalPassword(),
    },
  })

  useEffect(() => {
    if (!open) return
    reset({ password: generateProvisionalPassword() })
  }, [open, reset])

  async function onSubmit(data: ResetPasswordForm) {
    try {
      await resetDriverPassword(driverId, { password: data.password })
      onOpenChange(false)
      onReset(data.password)
      toast.success("Senha redefinida")
    } catch (e) {
      toast.error(formatDriverSaveError(e))
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      icon={KeyRound}
      title="Redefinir senha"
      description="Defina uma nova senha provisória e repasse ao motorista. Sessões atuais serão invalidadas."
      submitLabel="Redefinir senha"
      loading={isSubmitting}
      onSubmit={handleSubmit(onSubmit)}
    >
      <ProvisionalPasswordField
        id="reset-password"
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
