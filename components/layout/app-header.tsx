"use client"

import { useSyncExternalStore } from "react"
import Image from "next/image"
import Link from "next/link"
import { Building2, ChevronDown, KeyRound, LogOut, UserRound, UsersRound } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ToggleTheme } from "@/components/ui/toggle-theme"
import { useAuth } from "@/components/providers/auth-provider"
import { getDefaultHomeRoute, isAdminRole, TEAM_ROUTE } from "@/lib/rbac/permissions"
import { getUserRoleLabel } from "@/lib/navigation/user-role-labels"
import { productBrand, siteConfig } from "@/lib/site-config"

function subscribeNoop() {
  return () => {}
}

function useIsClient() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false)
}

export function AppHeader() {
  const { resolvedTheme } = useTheme()
  const { user, logout } = useAuth()
  const mounted = useIsClient()

  const homeRoute = getDefaultHomeRoute()
  const roleLabel = getUserRoleLabel(user?.role)
  const accountName = user?.tenant?.nome?.trim()
  const logoSrc =
    mounted && resolvedTheme === "dark"
      ? siteConfig.branding.navbarLogoDark
      : siteConfig.branding.navbarLogo

  return (
    <header className="text-chrome-foreground">
      <div className="flex h-14 items-center gap-3 px-4 md:gap-4 md:px-6">
        <Link
          href={homeRoute}
          className="flex min-w-0 shrink items-center gap-2.5"
          title={productBrand}
        >
          <Image
            src={logoSrc}
            alt=""
            width={40}
            height={40}
            className="h-9 w-9 object-contain"
            priority
          />
          <span className="flex min-w-0 items-baseline gap-1.5 text-sm font-semibold tracking-tight sm:text-base">
            <span className="hidden sm:inline">{siteConfig.company}</span>
            <span aria-hidden className="hidden text-muted-foreground/60 sm:inline">
              |
            </span>
            <span className="whitespace-nowrap">{siteConfig.name}</span>
          </span>
        </Link>

        <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-3">
          <ToggleTheme />

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="h-10 shrink-0 gap-2 px-3"
                  aria-label="Menu do usuário"
                >
                  <UserRound className="h-4 w-4 text-muted-foreground" />
                  <span className="hidden min-w-0 max-w-[12rem] flex-col items-start leading-tight sm:flex">
                    <span className="max-w-full truncate text-sm font-medium">
                      {user.name || roleLabel}
                    </span>
                    {accountName && (
                      <span className="max-w-full truncate text-[11px] font-normal text-muted-foreground">
                        {accountName}
                      </span>
                    )}
                  </span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-0.5">
                    <span className="truncate font-medium">{user.name || roleLabel}</span>
                    <span className="text-xs font-normal text-muted-foreground">{roleLabel}</span>
                    {accountName && (
                      <span className="mt-1 flex items-center gap-1.5 text-xs font-normal text-muted-foreground">
                        <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        <span className="truncate" title={accountName}>
                          {accountName}
                        </span>
                      </span>
                    )}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/conta/alterar-senha" className="cursor-pointer">
                    <KeyRound />
                    Minha conta
                  </Link>
                </DropdownMenuItem>
                {isAdminRole(user.role) && !user.must_change_password && (
                  <DropdownMenuItem asChild>
                    <Link href={TEAM_ROUTE} className="cursor-pointer">
                      <UsersRound />
                      Equipe do escritório
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer text-destructive focus:text-destructive"
                  onClick={logout}
                >
                  <LogOut />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  )
}
