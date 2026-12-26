import { describe, expect, it } from "vitest"
import { legalInfo, legalText, missingLegalFields, showFullLegalText, type LegalInfo } from "./legal"

const complete = Object.fromEntries(
  Object.keys(legalInfo).map((field) => [field, "ok"]),
) as LegalInfo

describe("dados dos termos e da privacidade", () => {
  it("não publica em produção com dado faltando ou em branco", () => {
    expect(showFullLegalText({ ...complete, document: null }, "production")).toBe(false)
    expect(showFullLegalText({ ...complete, document: "  " }, "production")).toBe(false)
  })

  it("publica em produção com tudo preenchido", () => {
    expect(missingLegalFields(complete)).toEqual([])
    expect(showFullLegalText(complete, "production")).toBe(true)
  })

  it("fora de produção mostra o texto com o campo entre colchetes", () => {
    const info = { ...complete, document: null }
    expect(showFullLegalText(info, "preview")).toBe(true)
    expect(legalText("document", info)).toBe("[CNPJ OU CPF]")
    expect(legalText("name", info)).toBe("ok")
  })
})
