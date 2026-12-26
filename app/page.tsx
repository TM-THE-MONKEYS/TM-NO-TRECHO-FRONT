import Link from "next/link"
import { Suspense } from "react"
import { Fuel, MapPin, Truck, Wallet } from "lucide-react"
import { ForceLightTheme } from "@/components/auth/force-light-theme"
import { LoginForm } from "@/components/auth/login-form"
import { RedirectIfAuthenticated } from "@/components/auth/redirect-if-authenticated"
import { NoTrechoMark } from "@/components/brand/no-trecho-mark"
import { Skeleton } from "@/components/ui/skeleton"
import { siteConfig } from "@/lib/site-config"

const highlights = [
  { icon: Truck, title: "Fretes e frota", text: "Do pedido à entrega, com caminhão e motorista." },
  { icon: MapPin, title: "Motorista no app", text: "Início de viagem, KM e ocorrências pelo celular." },
  { icon: Fuel, title: "Abastecimento e pedágio", text: "Lançados pelo motorista no trecho, direto no frete." },
  { icon: Wallet, title: "Financeiro", text: "Receitas, despesas e comissões sem planilha." },
]

export default function HomePage() {
  const year = new Date().getFullYear()

  return (
    <div className="flex min-h-dvh flex-col bg-background lg:flex-row">
      <ForceLightTheme />

      {/* Painel da marca (telas grandes) */}
      <section
        aria-label={siteConfig.name}
        className="relative z-10 m-4 hidden w-[65%] overflow-hidden rounded-[2rem] shadow-[0_20px_50px_rgba(2,6,23,0.25)] lg:flex"
      >
        <div
          className="absolute inset-0 bg-cover bg-[position:72%_center]"
          style={{ backgroundImage: `url(${siteConfig.branding.loginImage})` }}
          role="img"
          aria-label={siteConfig.branding.loginImageAlt}
        />
        {/* Escurece só onde há texto: nome no céu, chamada na base. O caminhão fica visível. */}
        <div
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,18,48,0.94)_0%,rgba(6,18,48,0.72)_24%,rgba(6,18,48,0.12)_48%,rgba(6,18,48,0.58)_64%,rgba(6,18,48,0.95)_88%)]"
          aria-hidden
        />

        <div className="relative z-10 flex h-full w-full flex-col justify-between px-12 py-12 text-white xl:px-16 xl:py-14">
          <NoTrechoMark tone="light" size="hero" />

          <div className="space-y-6">
            <h1 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-balance xl:text-4xl">
              A operação da sua transportadora, do pátio à entrega.
            </h1>

            <ul className="grid grid-cols-2 gap-x-8 gap-y-4 border-t border-white/20 pt-6 2xl:grid-cols-4">
              {highlights.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#FFC53D]" aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold leading-5">{title}</span>
                    <span className="mt-0.5 block text-xs leading-5 text-white/75">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Capa da marca (celular e tablet): o cartão de acesso sobe por cima da foto. */}
      <section
        aria-label={siteConfig.name}
        className="relative flex h-[21rem] shrink-0 flex-col justify-between overflow-hidden bg-[#061230] px-6 pb-14 pt-7 text-white [@media(max-height:42rem)]:h-[16rem] sm:h-[26rem] sm:px-10 sm:pt-10 lg:hidden"
      >
        <div
          className="absolute inset-0 bg-cover bg-[position:60%_38%]"
          style={{ backgroundImage: `url(${siteConfig.branding.loginImageMobile})` }}
          aria-hidden
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,18,48,0.92)_0%,rgba(6,18,48,0.6)_28%,rgba(6,18,48,0.05)_52%,rgba(6,18,48,0.55)_70%,rgba(6,18,48,0.95)_92%)]"
          aria-hidden
        />
        <NoTrechoMark tone="light" size="large" className="relative" />
        <p className="relative max-w-xs text-lg font-semibold leading-snug tracking-tight text-balance sm:max-w-md sm:text-2xl">
          Sua transportadora, do pátio à entrega.
        </p>
      </section>

      {/* Acesso */}
      <main className="relative z-10 -mt-8 flex flex-1 flex-col rounded-t-[2rem] bg-background px-6 pb-6 pt-8 sm:px-10 lg:mt-0 lg:rounded-none lg:bg-transparent lg:px-8 lg:py-8 xl:px-10">
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col pb-8 lg:justify-center lg:py-8">
          <div className="mb-6 space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Entrar
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Equipe do escritório entra com e-mail. Motorista entra com CPF e a senha recebida
              do administrador.
            </p>
          </div>

          <Suspense fallback={<Skeleton className="h-72 w-full" />}>
            <RedirectIfAuthenticated />
            <LoginForm variant="inline" />
          </Suspense>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Problemas para acessar?{" "}
            <a
              href={`mailto:${siteConfig.supportEmail}`}
              className="font-medium text-foreground underline-offset-2 hover:underline"
            >
              Fale com o suporte
            </a>
          </p>
        </div>

        <footer className="flex flex-col items-center gap-1 text-center text-xs text-muted-foreground sm:flex-row sm:justify-between lg:flex-col lg:justify-center">
          <span className="font-medium text-foreground/80">{siteConfig.signature}</span>
          <span className="flex gap-3">
            <Link href="/termos" className="underline-offset-2 hover:text-foreground hover:underline">
              Termos
            </Link>
            <Link href="/privacidade" className="underline-offset-2 hover:text-foreground hover:underline">
              Privacidade
            </Link>
          </span>
          <span>
            © {year}{" "}
            <a
              href={siteConfig.companyWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-2 hover:text-foreground hover:underline"
            >
              {siteConfig.company}
            </a>
          </span>
        </footer>
      </main>
    </div>
  )
}
