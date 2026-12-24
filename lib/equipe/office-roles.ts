import type { OfficeRole } from "@/lib/api/services/users"
import type { UserRole } from "@/types"

export const OFFICE_ROLES: { value: OfficeRole; label: string; description: string }[] = [
  {
    value: "operador",
    label: "Operacional",
    description: "Fretes, frota, motoristas, manutenção e abastecimento. Não vê o financeiro.",
  },
  {
    value: "financeiro",
    label: "Financeiro",
    description: "Financeiro, fretes e abastecimento.",
  },
  {
    value: "admin",
    label: "Administrador",
    description: "Acesso total, inclusive a esta tela de usuários.",
  },
]

/** Papel da API para o seletor; undefined quando a tela não gerencia esse papel. */
export function toOfficeRole(role: UserRole): OfficeRole | undefined {
  if (role === "operacional") return "operador"
  return OFFICE_ROLES.find((r) => r.value === role)?.value
}
