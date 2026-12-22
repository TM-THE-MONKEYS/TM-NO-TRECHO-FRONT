import { ChangePasswordForm } from "@/components/auth/change-password-form"
import { ProfileNameForm } from "@/components/auth/profile-name-form"
import { PageHeader } from "@/components/shared/page-header"

export default function AlterarSenhaPage() {
  return (
    <div>
      <PageHeader
        title="Minha conta"
        description="Seu nome e sua senha de acesso"
        density="compact"
      />
      <div className="space-y-6">
        <ProfileNameForm />
        <ChangePasswordForm />
      </div>
    </div>
  )
}
