/**
 * Dados que os Termos de uso e a Política de privacidade mostram.
 *
 * `null` = falta preencher. Enquanto faltar algum, a página completa só aparece fora
 * de produção, com o nome do campo entre colchetes; em produção segue o aviso curto.
 */
export type LegalInfo = Record<LegalField, string | null>

export type LegalField =
  | "publishedAt"
  | "name"
  | "document"
  | "address"
  | "forum"
  | "supportHours"
  | "backupPlace"
  | "backupCountry"
  | "backupRetention"
  | "transferMechanism"

export const legalInfo: LegalInfo = {
  /** Ex.: "10 de janeiro de 2027" */
  publishedAt: null,
  /**
   * Quem assina o contrato. Vem da Vercel, nunca do código: o repositório é público e
   * hoje os dados são de pessoa física. Com o CNPJ, basta trocar lá e publicar de novo.
   */
  /** Razão social ou nome completo */
  name: process.env.LEGAL_NAME ?? null,
  /** Ex.: "CNPJ 00.000.000/0001-00" ou "CPF 000.000.000-00" */
  document: process.env.LEGAL_DOCUMENT ?? null,
  address: process.env.LEGAL_ADDRESS ?? null,
  /** Cidade/UF. Precisa ter relação com uma das partes ou com o negócio (Lei 14.879/2024). */
  forum: "Montenegro/RS",
  /** Completa "O suporte é por WhatsApp e e-mail, ..." */
  supportHours: "todos os dias, das 7h à meia-noite",
  backupPlace: "Backblaze B2",
  backupCountry: "Estados Unidos",
  /** Prazo total até a última cópia ser apagada. Completa "em até ...". Ex.: "30 dias" */
  backupRetention: null,
  /** Base do art. 33 da LGPD para dados fora do Brasil. Definir com advogado. */
  transferMechanism: null,
}

const LABELS: Record<LegalField, string> = {
  publishedAt: "DATA DE PUBLICAÇÃO",
  name: "RAZÃO SOCIAL OU NOME COMPLETO",
  document: "CNPJ OU CPF",
  address: "ENDEREÇO COMPLETO",
  forum: "CIDADE/UF DO FORO",
  supportHours: "HORÁRIO DE ATENDIMENTO",
  backupPlace: "LOCAL DOS BACKUPS",
  backupCountry: "PAÍS DOS BACKUPS",
  backupRetention: "PRAZO DE GUARDA DOS BACKUPS",
  transferMechanism: "MECANISMO DO ART. 33 DA LGPD",
}

export function legalText(field: LegalField, info: LegalInfo = legalInfo): string {
  return info[field]?.trim() || `[${LABELS[field]}]`
}

export function missingLegalFields(info: LegalInfo = legalInfo): LegalField[] {
  return (Object.keys(LABELS) as LegalField[]).filter((field) => !info[field]?.trim())
}

/** Texto completo no ar? Em produção, só com todos os dados preenchidos. */
export function showFullLegalText(
  info: LegalInfo = legalInfo,
  vercelEnv: string | undefined = process.env.VERCEL_ENV,
): boolean {
  return vercelEnv !== "production" || missingLegalFields(info).length === 0
}
