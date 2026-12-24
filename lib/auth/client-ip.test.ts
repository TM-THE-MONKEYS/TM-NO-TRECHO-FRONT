import { NextRequest } from "next/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }))
vi.stubEnv("NEXT_PUBLIC_API_URL", "http://backend.invalid")
vi.stubEnv("NEXT_PUBLIC_USE_MOCKS", "false")

const sent: Headers[] = []

beforeEach(() => {
  sent.length = 0
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    sent.push(new Headers(init.headers))
    return new Response("{}", { status: 400 })
  })
})

describe("IP do usuário repassado à API", () => {
  it("vai no login e nas demais chamadas, sempre o da Vercel", async () => {
    const login = await import("@/app/api/auth/login/route")
    const proxy = await import("@/app/api/v1/[...path]/route")
    const headers = { "x-real-ip": "203.0.113.7", "X-Client-IP": "1.1.1.1" }

    await login.POST(
      new Request("http://site.test/api/auth/login", {
        method: "POST",
        headers,
        body: JSON.stringify({ identifier: "a@teste.com.br", password: "x" }),
      }),
    )
    await proxy.POST(
      new NextRequest("http://site.test/api/v1/clients", { method: "POST", headers, body: "{}" }),
      { params: Promise.resolve({ path: ["clients"] }) },
    )
    expect(sent.map((h) => h.get("X-Client-IP"))).toEqual(["203.0.113.7", "203.0.113.7"])
  })

  it("sem IP conhecido, não inventa nem repassa o que o navegador mandou", async () => {
    const { clientIpHeaders } = await import("./client-ip")
    const request = new Request("http://site.test", { headers: { "X-Client-IP": "1.1.1.1" } })
    expect(clientIpHeaders(request)).toEqual({})
  })
})
