import { NextRequest } from "next/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

let cookieValue: string | undefined
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => (cookieValue ? { value: cookieValue } : undefined) }),
}))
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
    const { apiCallerHeaders } = await import("./client-ip")
    const request = new Request("http://site.test", { headers: { "X-Client-IP": "1.1.1.1" } })
    expect(apiCallerHeaders(request)).toEqual({})
  })
})

describe("chave do site em toda chamada do servidor à API", () => {
  afterEach(() => vi.unstubAllEnvs())

  it("vai no login, no proxy, na sessão, na renovação e na saída", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://backend.invalid")
    vi.stubEnv("SITE_SHARED_KEY", "chave-de-teste")
    cookieValue = "token"
    const login = await import("@/app/api/auth/login/route")
    const me = await import("@/app/api/auth/me/route")
    const logout = await import("@/app/api/auth/logout/route")
    const proxy = await import("@/app/api/v1/[...path]/route")
    const { refreshSession } = await import("./refresh-session")
    const { isAccessTokenValid } = await import("@/lib/security/validate-session-token")

    await login.POST(
      new Request("http://site.test/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ identifier: "a@teste.com.br", password: "x" }),
      }),
    )
    await proxy.GET(
      // O navegador não escolhe a chave.
      new NextRequest("http://site.test/api/v1/clients", { headers: { "X-Site-Key": "falsa" } }),
      { params: Promise.resolve({ path: ["clients"] }) },
    )
    await me.GET()
    await logout.POST()
    await refreshSession("outro-token")
    await isAccessTokenValid("token")

    expect(sent.map((h) => h.get("X-Site-Key"))).toEqual(Array(6).fill("chave-de-teste"))
  })
})
