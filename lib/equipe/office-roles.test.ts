import { describe, expect, it } from "vitest"
import { toUserUpdatePayload } from "@/lib/api/adapters/users"
import { toOfficeRole } from "@/lib/equipe/office-roles"

describe("papéis do escritório", () => {
  it("usa o nome da API e não oferece papel que a tela não gerencia", () => {
    expect(toOfficeRole("operacional")).toBe("operador")
    expect(toOfficeRole("operador")).toBe("operador")
    expect(toOfficeRole("admin")).toBe("admin")
    expect(toOfficeRole("motorista")).toBeUndefined()
    expect(toOfficeRole("cliente")).toBeUndefined()
  })

  it("edição manda só o que mudou", () => {
    expect(toUserUpdatePayload({ is_active: false })).toEqual({ is_active: false })
    expect(toUserUpdatePayload({ nome: " Ana ", email: " Ana@X.com ", role: "financeiro" })).toEqual({
      nome: "Ana",
      email: "ana@x.com",
      role: "financeiro",
    })
  })
})
