import { expect, it } from "vitest"
import { selectableDrivers } from "./selectable-drivers"

const drivers = [
  { id: "a", status: "ativo" as const },
  { id: "i", status: "inativo" as const },
  { id: "f", status: "ferias" as const },
  { id: "s", status: "suspenso" as const },
  { id: "x" }, // back antigo: catálogo sem status
]
const ids = (keep?: string | null) => selectableDrivers(drivers, keep).map((d) => d.id)

it("tira só os inativos", () => {
  expect(ids()).toEqual(["a", "f", "s", "x"])
})

it("mantém o inativo já escolhido no frete", () => {
  expect(ids("i")).toEqual(["a", "i", "f", "s", "x"])
  expect(ids(null)).toEqual(["a", "f", "s", "x"])
})
