import Link from "next/link"
import { siteConfig } from "@/lib/site-config"

const PROSE = [
  "space-y-4 text-sm leading-relaxed text-foreground/90 sm:text-base",
  "[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:tracking-tight [&_h1]:text-foreground sm:[&_h1]:text-3xl",
  "[&_h2]:pt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground",
  "[&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5",
  "[&_a]:break-words [&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-2",
  "[&_table]:w-full [&_table]:text-left [&_table]:text-sm",
  "[&_th]:border-b [&_th]:py-2 [&_th]:pr-4 [&_th]:font-semibold [&_th]:text-foreground",
  "[&_td]:border-b [&_td]:py-2 [&_td]:pr-4 [&_td]:align-top",
].join(" ")

export function LegalPage({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-svh bg-background px-6 py-10 sm:py-14">
      <article className={`mx-auto max-w-2xl ${PROSE}`}>
        {children}
        <p className="pt-6">
          <Link href="/">Voltar</Link>
        </p>
      </article>
    </main>
  )
}

/** Aviso curto enquanto faltam dados para publicar o texto completo. */
export function LegalPending({ title }: { title: string }) {
  return (
    <LegalPage>
      <h1>{title}</h1>
      <p>
        O documento completo do {siteConfig.name} está em preparação. Dúvidas ou pedidos sobre
        dados pessoais: <a href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a>.
      </p>
    </LegalPage>
  )
}
