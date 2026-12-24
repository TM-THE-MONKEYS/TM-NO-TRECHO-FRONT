"use client"

import { useState } from "react"
import { KeyRound, Pencil, Plus, UserCheck, UserX } from "lucide-react"
import { toast } from "sonner"
import useSWR from "swr"
import {
  IssuedAccessDialog,
  TeamResetPasswordDialog,
  TeamUserDialog,
  type IssuedAccess,
} from "@/components/equipe/team-dialogs"
import { useAuth } from "@/components/providers/auth-provider"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterBar } from "@/components/shared/filter-bar"
import { ListPage } from "@/components/shared/list-page"
import { ListPagination } from "@/components/shared/list-pagination"
import { PageHeader } from "@/components/shared/page-header"
import { QueryErrorState } from "@/components/shared/query-error-state"
import { StatusFilterChips } from "@/components/shared/status-filter-chips"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useListFilters } from "@/hooks/use-list-filters"
import { listOfficeUsers, updateUser } from "@/lib/api/services/users"
import { normalizeRole } from "@/lib/api/adapters/auth"
import { getUserRoleLabel } from "@/lib/navigation/user-role-labels"
import type { UserRead } from "@/types"

type StatusFilter = "all" | "ativo" | "inativo"

const INITIAL_FILTERS: { search: string; status: StatusFilter } = { search: "", status: "all" }

const STATUS_CHIPS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "ativo", label: "Ativos" },
  { value: "inativo", label: "Inativos" },
]

function UserCard({
  user,
  isSelf,
  onEdit,
  onReset,
  onToggle,
}: {
  user: UserRead
  isSelf: boolean
  onEdit: () => void
  onReset: () => void
  onToggle: () => void
}) {
  return (
    <li className="glass flex min-w-0 flex-col gap-3 p-4">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold" title={user.nome}>
            {user.nome}
          </p>
          <p className="truncate text-sm text-muted-foreground" title={user.email}>
            {user.email}
          </p>
        </div>
        <Badge variant={user.is_active ? "success" : "secondary"} className="shrink-0">
          {user.is_active ? "Ativo" : "Inativo"}
        </Badge>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">{getUserRoleLabel(normalizeRole(user.role))}</Badge>
          {isSelf && <Badge variant="secondary">Você</Badge>}
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" aria-label={`Editar ${user.nome}`} title="Editar" onClick={onEdit}>
            <Pencil />
          </Button>
          {!isSelf && (
            <>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Redefinir senha de ${user.nome}`}
                title="Redefinir senha"
                onClick={onReset}
              >
                <KeyRound />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`${user.is_active ? "Desativar" : "Reativar"} ${user.nome}`}
                title={user.is_active ? "Desativar" : "Reativar"}
                onClick={onToggle}
              >
                {user.is_active ? <UserX className="text-destructive" /> : <UserCheck />}
              </Button>
            </>
          )}
        </div>
      </div>
    </li>
  )
}

/** Usuários do escritório (admin, operacional, financeiro). Motoristas têm tela própria. */
export function TeamListView() {
  const { user: me } = useAuth()
  const { values, set, clear, activeCount, hasActive, pagination } = useListFilters(INITIAL_FILTERS)
  const { page, pageSize } = pagination
  const [form, setForm] = useState<{ open: boolean; user?: UserRead }>({ open: false })
  const [resetting, setResetting] = useState<UserRead | null>(null)
  const [toggling, setToggling] = useState<UserRead | null>(null)
  const [issued, setIssued] = useState<IssuedAccess | null>(null)

  const { data, error, isLoading, mutate } = useSWR(
    ["office-users", page, pageSize, values.search, values.status],
    () =>
      listOfficeUsers(page, pageSize, {
        search: values.search,
        isActive: values.status === "all" ? undefined : values.status === "ativo",
      }),
  )
  const items = data?.items ?? []
  const total = data?.total ?? 0

  async function handleToggle() {
    if (!toggling) return
    try {
      await updateUser(toggling.id, { is_active: !toggling.is_active })
      toast.success(toggling.is_active ? "Usuário desativado" : "Usuário reativado")
      setToggling(null)
      await mutate()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível alterar o usuário")
    }
  }

  const newUser = () => setForm({ open: true })

  return (
    <ListPage
      header={
        <PageHeader
          title="Equipe do escritório"
          description="Quem acessa o sistema e o que cada pessoa pode ver"
          actions={
            <Button onClick={newUser}>
              <Plus />
              Novo usuário
            </Button>
          }
        />
      }
      toolbar={
        <FilterBar
          search={{
            value: values.search,
            onChange: (search) => set({ search }),
            placeholder: "Buscar por nome ou e-mail...",
          }}
          activeCount={activeCount}
          onClear={clear}
          chips={
            <StatusFilterChips
              value={values.status}
              onChange={(status) => set({ status })}
              chips={STATUS_CHIPS}
            />
          }
        />
      }
    >
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      ) : error ? (
        <QueryErrorState
          description={error instanceof Error ? error.message : undefined}
          onRetry={() => void mutate()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title={hasActive ? "Nenhum resultado" : "Sem usuários"}
          description={
            hasActive
              ? "Ninguém encontrado com os filtros aplicados."
              : "Cadastre a primeira pessoa do escritório."
          }
          actionLabel={hasActive ? "Limpar filtros" : "Novo usuário"}
          onAction={hasActive ? clear : newUser}
        />
      ) : (
        <div className="space-y-4">
          <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {items.map((u) => (
              <UserCard
                key={u.id}
                user={u}
                isSelf={u.id === me?.id}
                onEdit={() => setForm({ open: true, user: u })}
                onReset={() => setResetting(u)}
                onToggle={() => setToggling(u)}
              />
            ))}
          </ul>
          <ListPagination {...pagination} total={total} />
        </div>
      )}

      <TeamUserDialog
        key={form.user?.id ?? "novo"}
        open={form.open}
        onOpenChange={(open) => setForm((current) => ({ ...current, open }))}
        user={form.user}
        isSelf={!!form.user && form.user.id === me?.id}
        onSaved={() => mutate()}
        onIssued={setIssued}
      />
      <TeamResetPasswordDialog
        user={resetting}
        onOpenChange={(open) => !open && setResetting(null)}
        onIssued={setIssued}
      />
      <IssuedAccessDialog access={issued} onClose={() => setIssued(null)} />
      <ConfirmDialog
        open={!!toggling}
        onOpenChange={(open) => !open && setToggling(null)}
        tone={toggling?.is_active ? "danger" : "primary"}
        title={toggling?.is_active ? "Desativar usuário?" : "Reativar usuário?"}
        description={
          toggling?.is_active
            ? `${toggling.nome} perde o acesso na hora. O histórico continua, e você pode reativar depois.`
            : `${toggling?.nome ?? "A pessoa"} volta a entrar com a senha que já tinha.`
        }
        confirmLabel={toggling?.is_active ? "Desativar" : "Reativar"}
        onConfirm={handleToggle}
      />
    </ListPage>
  )
}
