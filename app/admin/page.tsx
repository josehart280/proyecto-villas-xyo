"use client"

import { useEffect, useState } from "react"
import { AdminDB } from "@/lib/admin-db"
import { useAuth } from "@/context/auth-context"
import {
  CalendarCheck,
  Users,
  DollarSign,
  TrendingUp,
  BedDouble,
  Image as ImageIcon,
  ArrowRight,
  Clock,
} from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { es } from "date-fns/locale"

interface Stats {
  totalReservations: number
  confirmedReservations: number
  cancelledReservations: number
  totalUsers: number
  totalRevenue: number
  monthRevenue: number
}

const QUICK_ACTIONS = [
  { href: "/admin/reservaciones", label: "Reservaciones", description: "Ver y gestionar reservaciones", icon: CalendarCheck, color: "bg-primary/10 text-primary" },
  { href: "/admin/usuarios", label: "Usuarios", description: "Administrar usuarios", icon: Users, color: "bg-accent/10 text-accent" },
  { href: "/admin/habitaciones", label: "Habitaciones", description: "Editar habitaciones y cabinas", icon: BedDouble, color: "bg-villa-gold/10 text-villa-gold" },
  { href: "/admin/galeria", label: "Galería", description: "Gestionar fotos del sitio", icon: ImageIcon, color: "bg-chart-5/10 text-chart-5" },
]

function formatCRC(amount: number) {
  return new Intl.NumberFormat("es-CR", { style: "currency", currency: "CRC", minimumFractionDigits: 0 }).format(amount)
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<Stats | null>(null)
  const [upcoming, setUpcoming] = useState<any[]>([])
  const [monthlyData, setMonthlyData] = useState<{ month: string; revenue: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [s, u, m] = await Promise.all([
          AdminDB.getStats(),
          AdminDB.getUpcomingCheckins(7),
          AdminDB.getMonthlyRevenue(),
        ])
        setStats(s)
        setUpcoming(u || [])
        setMonthlyData(m)
      } catch (err) {
        console.error("Error loading dashboard:", err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const firstName = user?.nombre?.split(" ")[0] || user?.nombre || "Admin"

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const maxRevenue = Math.max(...monthlyData.map(d => d.revenue), 1)

  return (
    <div className="p-6 lg:p-10 space-y-8">
      {/* Welcome */}
      <div className="bg-villa-dark rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-villa-gold/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="relative z-10">
          <p className="text-villa-warm/60 text-sm font-medium uppercase tracking-widest mb-1">Panel de Administración</p>
          <h1 className="font-serif text-3xl md:text-4xl font-bold mb-2">
            Bienvenido/a, {firstName} 👋
          </h1>
          <p className="text-white/60 text-base max-w-lg">
            Desde aquí puedes gestionar reservaciones, usuarios, habitaciones y la galería de tu sitio web.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={CalendarCheck} label="Reservaciones" value={String(stats.confirmedReservations)} subtitle={`${stats.cancelledReservations} canceladas`} color="text-primary" bg="bg-primary/5" />
          <StatCard icon={Users} label="Usuarios" value={String(stats.totalUsers)} subtitle="registrados" color="text-accent" bg="bg-accent/5" />
          <StatCard icon={DollarSign} label="Ingresos Totales" value={formatCRC(stats.totalRevenue)} subtitle="acumulado" color="text-villa-gold" bg="bg-villa-gold/5" />
          <StatCard icon={TrendingUp} label="Este Mes" value={formatCRC(stats.monthRevenue)} subtitle="ingresos" color="text-chart-2" bg="bg-chart-2/5" />
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-bold text-foreground mb-4">Acciones Rápidas</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group bg-card border border-border rounded-xl p-5 hover:shadow-md hover:border-primary/20 transition-all duration-200"
              >
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center mb-3 ${action.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{action.label}</h3>
                <p className="text-xs text-muted-foreground mt-1">{action.description}</p>
                <ArrowRight className="h-4 w-4 text-muted-foreground/50 mt-3 group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </Link>
            )
          })}
        </div>
      </div>

      {/* Revenue Chart + Upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mini Revenue Chart */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-bold text-foreground mb-4">Ingresos Mensuales</h2>
          {monthlyData.length > 0 ? (
            <div className="space-y-3">
              {monthlyData.slice(-6).map((d) => {
                const pct = (d.revenue / maxRevenue) * 100
                const [y, m] = d.month.split("-")
                const monthName = format(new Date(parseInt(y), parseInt(m) - 1), "MMM yyyy", { locale: es })
                return (
                  <div key={d.month} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-20 shrink-0 capitalize">{monthName}</span>
                    <div className="flex-1 h-7 bg-secondary rounded-lg overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary/80 to-primary rounded-lg transition-all duration-500"
                        style={{ width: `${Math.max(pct, 2)}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-foreground w-24 text-right">{formatCRC(d.revenue)}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No hay datos de ingresos aún.</p>
          )}
        </div>

        {/* Upcoming Check-ins */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-foreground">Próximos Check-ins</h2>
            <Clock className="h-5 w-5 text-muted-foreground" />
          </div>
          {upcoming.length > 0 ? (
            <div className="space-y-3">
              {upcoming.slice(0, 5).map((r: any) => (
                <div key={r.id} className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                  <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                    <BedDouble className="h-5 w-5 text-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-foreground truncate">{r.guest_name || r.guest_email}</p>
                    <p className="text-xs text-muted-foreground">{r.rooms?.name} · {format(new Date(r.check_in), "dd MMM", { locale: es })}</p>
                  </div>
                  <span className="text-xs font-bold text-accent">{r.number_of_guests || 1}p</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No hay check-ins próximos en los próximos 7 días.</p>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, subtitle, color, bg }: { icon: any; label: string; value: string; subtitle: string; color: string; bg: string }) {
  return (
    <div className={`${bg} border border-border rounded-xl p-5`}>
      <div className="flex items-center justify-between mb-3">
        <Icon className={`h-5 w-5 ${color}`} />
      </div>
      <p className="text-xl font-bold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground mt-1">{label} · {subtitle}</p>
    </div>
  )
}
