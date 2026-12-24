import type { UserRead } from "@/types"
import type { CreateUserInput, UpdateUserInput } from "@/lib/api/services/users"

export function toUserCreatePayload(input: CreateUserInput): Record<string, unknown> {
  return {
    nome: input.nome.trim(),
    email: input.email.trim().toLowerCase(),
    password: input.password,
    role: input.role,
    is_active: input.is_active ?? true,
  }
}

/** Só manda o que mudou. */
export function toUserUpdatePayload(input: UpdateUserInput): Record<string, unknown> {
  const payload: Record<string, unknown> = {}
  if (input.nome !== undefined) payload.nome = input.nome.trim()
  if (input.email !== undefined) payload.email = input.email.trim().toLowerCase()
  if (input.role !== undefined) payload.role = input.role
  if (input.is_active !== undefined) payload.is_active = input.is_active
  return payload
}

export function normalizeUserRead(raw: Record<string, unknown>): UserRead {
  return {
    id: String(raw.id),
    nome: String(raw.nome ?? raw.name ?? ""),
    email: String(raw.email),
    role: raw.role as UserRead["role"],
    is_active: Boolean(raw.is_active ?? true),
    created_at: String(raw.created_at ?? new Date().toISOString()),
    updated_at: String(raw.updated_at ?? new Date().toISOString()),
  }
}
