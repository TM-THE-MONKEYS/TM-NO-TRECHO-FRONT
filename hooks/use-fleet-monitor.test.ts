import { expect, it, vi } from "vitest"
import { listActiveFreights } from "./use-fleet-monitor"

vi.stubEnv("NEXT_PUBLIC_API_URL", "http://backend.invalid")
vi.stubEnv("NEXT_PUBLIC_USE_MOCKS", "false")

let respond: (path: string) => unknown
vi.mock("@/lib/api/client", () => ({ apiRequest: (path: string) => respond(path) }))

function backendWith(total: number) {
  const queries: URLSearchParams[] = []
  respond = (path) => {
    const q = new URLSearchParams(path.split("?")[1])
    queries.push(q)
    const [page, size] = [Number(q.get("page")), Number(q.get("size"))]
    const all = Array.from({ length: total }, (_, i) => ({ id: String(i), status: "em_transporte" }))
    return Promise.resolve({ items: all.slice((page - 1) * size, page * size), total, page })
  }
  return queries
}

it.each([
  [0, 1, 0, false],
  [85, 1, 85, false],
  [100, 1, 100, false],
  [101, 2, 101, false],
  [300, 3, 300, false],
  [301, 3, 300, true],
])("%s fretes ativos: %s chamada(s), %s lidos", async (total, calls, read, truncated) => {
  const queries = backendWith(total)
  const result = await listActiveFreights()
  expect(queries).toHaveLength(calls)
  expect(queries[0].getAll("status")).toEqual(["em_coleta", "em_transporte", "confirmado"])
  expect(result.items).toHaveLength(read)
  expect(result.truncated).toBe(truncated)
})
