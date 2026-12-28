import { Link, router, usePage } from "@inertiajs/react"
import { Compass, LogOut, Map, Plus, Route, Trophy } from "lucide-react"
import type { ReactNode } from "react"

import type { Account } from "@/types/domain"

type Section = "home" | "map" | "plans"

export function AppLayout({
  children,
  active,
  onUpload,
  wide = false,
}: {
  children: ReactNode
  active: Section
  onUpload?: () => void
  wide?: boolean
}) {
  const { account } = usePage<{ account: Account }>().props
  const links = [
    { href: "/", label: "Rekordy życiowe", icon: Trophy, key: "home" },
    { href: "/map", label: "Mapa przygód", icon: Map, key: "map" },
    { href: "/plans", label: "Plany", icon: Route, key: "plans" },
  ] as const

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <Link href="/" className="brand">
            <span className="brand-mark">
              <Compass size={21} />
            </span>
            <span>
              <strong>Waymark</strong>
              <small>Osobisty atlas</small>
            </span>
          </Link>
          {onUpload && (
            <button
              className="button primary sidebar-action"
              onClick={onUpload}
            >
              <Plus size={18} /> Wgraj GPX / FIT
            </button>
          )}
          <nav className="main-nav" aria-label="Nawigacja główna">
            {links.map(({ href, label, icon: Icon, key }) => (
              <Link
                href={href}
                key={key}
                className={active === key ? "nav-link active" : "nav-link"}
                aria-current={active === key ? "page" : undefined}
              >
                <Icon size={18} />
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="sidebar-footer">
          <span className="avatar">
            {account.name.slice(0, 2).toUpperCase()}
          </span>
          <span className="identity">
            <strong>{account.name}</strong>
            <small>Dziennik prywatny</small>
          </span>
          <button
            className="icon-button"
            aria-label="Wyloguj"
            title="Wyloguj"
            onClick={() => router.delete("/logout")}
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      <main className={wide ? "workspace wide" : "workspace"}>{children}</main>
    </div>
  )
}
