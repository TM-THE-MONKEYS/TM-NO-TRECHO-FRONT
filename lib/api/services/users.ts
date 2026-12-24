import { apiRequest } from "@/lib/api/client"
import { shouldUseMocks } from "@/lib/api/config"
import { normalizeUserRead, toUserCreatePayload, toUserUpdatePayload } from "@/lib/api/adapters/users"
import * as mock from "@/lib/mocks/handlers"
import type { Paginated, UserRead } from "@/types"

/** Papéis da equipe do escritório, com o nome que a API usa. */
export type OfficeRole = "admin" | "operador" | "financeiro"

export type CreateUserInput = {
  nome: string
  email: string
  password: string
  role: OfficeRole | "motorista"
  is_active?: boolean
  /** Mock only — vincula driver_id no usuário criado. */
  driver_id?: string
}

export type UserListFilters = {
  search?: string
  isActive?: boolean
}

export type UpdateUserInput = {
  nome?: string
  email?: string
  role?: OfficeRole
  is_active?: boolean
}

/** Equipe do escritório (só admin). Motoristas ficam na tela Motoristas. */
export async function listOfficeUsers(
  page = 1,
  pageSize = 20,
  filters?: UserListFilters,
): Promise<Paginated<UserRead>> {
  if (shouldUseMocks()) return mock.mockListOfficeUsers(page, pageSize, filters)
  const qs = new URLSearchParams({
    page: String(page),
    size: String(pageSize),
    office_only: "true",
  })
  if (filters?.search?.trim()) qs.set("search", filters.search.trim())
  if (filters?.isActive != null) qs.set("is_active", String(filters.isActive))
  const raw = await apiRequest<Paginated<Record<string, unknown>>>(`/users?${qs}`, { auth: true })
  return { ...raw, items: raw.items.map(normalizeUserRead) }
}

export async function createUser(input: CreateUserInput): Promise<UserRead> {
  if (shouldUseMocks()) return mock.mockCreateUser(input)
  const raw = await apiRequest<Record<string, unknown>>("/users", {
    method: "POST",
    body: toUserCreatePayload(input),
    auth: true,
  })
  return normalizeUserRead(raw)
}

export async function updateUser(userId: string, input: UpdateUserInput): Promise<UserRead> {
  if (shouldUseMocks()) return mock.mockUpdateUser(userId, input)
  const raw = await apiRequest<Record<string, unknown>>(`/users/${encodeURIComponent(userId)}`, {
    method: "PATCH",
    body: toUserUpdatePayload(input),
    auth: true,
  })
  return normalizeUserRead(raw)
}

/** Senha provisória nova: encerra as sessões e a API exige a troca no próximo acesso. */
export async function resetUserPassword(userId: string, password: string): Promise<void> {
  if (shouldUseMocks()) return mock.mockResetUserPassword(userId, password)
  await apiRequest(`/users/${encodeURIComponent(userId)}/reset-password`, {
    method: "POST",
    body: { password },
    auth: true,
  })
}

/** A API aceita que cada usuário altere o próprio nome; o de outros, só o admin. */
export async function updateUserName(userId: string, nome: string): Promise<UserRead> {
  if (shouldUseMocks()) return mock.mockUpdateUserName(userId, nome)
  const raw = await apiRequest<Record<string, unknown>>(`/users/${encodeURIComponent(userId)}`, {
    method: "PATCH",
    body: { nome: nome.trim() },
    auth: true,
  })
  return normalizeUserRead(raw)
}

export async function deleteUser(userId: string): Promise<void> {
  if (shouldUseMocks()) return mock.mockDeleteUser(userId)
  await apiRequest(`/users/${userId}`, { method: "DELETE", auth: true })
}
