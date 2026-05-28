"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  BedDouble,
  Image as ImageIcon,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react"
import { useAuth } from "@/context/auth-context"
import { cn } from "@/lib/utils"
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet"

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/reservaciones", label: "Reservaciones", icon: CalendarCheck },
  { href: "/admin/usuarios", label: "Usuarios", icon: Users },
  { href: "/admin/habitaciones", label: "Habitaciones", icon: BedDouble },
  { href: "/admin/galeria", label: "Galería", icon: ImageIcon },
]

function NavList({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const { logout } = useAuth()
  const router = useRouter()

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-white/10">
        <h2 className="font-serif text-xl font-bold text-white tracking-tight">Villas Xyo</h2>
        <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-villa-gold/20 text-villa-gold border border-villa-gold/30">
          Admin
        </span>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href))
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group",
                isActive
                  ? "bg-primary/15 text-white shadow-sm"
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}
            >
              <Icon className={cn("h-5 w-5 shrink-0", isActive ? "text-primary" : "text-white/40 group-hover:text-white/70")} />
              <span className="flex-1">{item.label}</span>
              {isActive && <ChevronRight className="h-4 w-4 text-primary/60" />}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-white/10">
        <button
          onClick={() => {
            logout()
            router.push("/")
            onNavigate?.()
          }}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-red-400/80 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut className="h-5 w-5" />
          Cerrar Sesión
        </button>
      </div>
    </div>
  )
}

export function AdminSidebar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      {/* Desktop Sidebar — Fixed RIGHT */}
      <aside className="hidden lg:flex fixed top-0 right-0 h-screen w-[260px] bg-villa-dark flex-col z-40 shadow-2xl border-l border-white/5">
        <NavList pathname={pathname} />
      </aside>

      {/* Mobile Toggle */}
      <div className="lg:hidden fixed top-4 right-4 z-50">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <button className="bg-villa-dark text-white p-3 rounded-xl shadow-lg border border-white/10 hover:bg-villa-dark/90 transition-colors">
              <Menu className="h-5 w-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[280px] p-0 bg-villa-dark border-l border-white/5">
            <SheetHeader className="sr-only">
              <SheetTitle>Admin Menu</SheetTitle>
            </SheetHeader>
            <NavList pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>
    </>
  )
}
