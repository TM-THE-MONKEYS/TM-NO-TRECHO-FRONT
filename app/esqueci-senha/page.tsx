import { Suspense } from "react"
import { ForceLightTheme } from "@/components/auth/force-light-theme"
import { BrandingBackground } from "@/components/auth/login-branding-panel"
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form"
import { NoTrechoMark } from "@/components/brand/no-trecho-mark"
import { Skeleton } from "@/components/ui/skeleton"

export default function EsqueciSenhaPage() {
  return (
    <BrandingBackground>
      <ForceLightTheme />
      <div className="flex flex-1 flex-col items-center justify-center gap-6 p-4">
        <NoTrechoMark className="rounded-2xl bg-background/85 px-5 py-3 shadow-sm backdrop-blur-sm" />
        <Suspense fallback={<Skeleton className="h-96 w-full max-w-md bg-background/80" />}>
          <ForgotPasswordForm />
        </Suspense>
      </div>
    </BrandingBackground>
  )
}
