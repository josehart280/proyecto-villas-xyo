"use client"

import { useEffect, useState } from "react"
import { AdminDB } from "@/lib/admin-db"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  CalendarCheck,
  Search,
  Filter,
  Eye,
  XCircle,
  CheckCircle,
  Clock,
  AlertTriangle,
  Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

function formatCRC(amount: number) {
  return new Intl.NumberFormat("es-CR", { style: "currency", currency: "CRC", minimumFractionDigits: 0 }).format(amount)
}

const STATUS_CONFIG: Record<string, { label: string; icon: any; className: string }> = {
  confirmed: { label: "Confirmada", icon: CheckCircle, className: "bg-accent/10 text-accent border-accent/20" },
  pending: { label: "Pendiente", icon: Clock, className: "bg-villa-gold/10 text-villa-gold border-villa-gold/20" },
  cancelled: { label: "Cancelada", icon: XCircle, className: "bg-destructive/10 text-destructive border-destructive/20" },
}

export default function AdminReservaciones() {
  const [reservations, setReservations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedRes, setSelectedRes] = useState<any | null>(null)
  const [cancelling, setCancelling] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  useEffect(() => {
    loadReservations()
  }, [])

  async function loadReservations() {
    try {
      const data = await AdminDB.getAllReservations()
      setReservations(data || [])
    } catch (err) {
      console.error("Error loading reservations:", err)
      toast.error("Error al cargar reservaciones")
    } finally {
      setLoading(false)
    }
  }

  async function handleCancel(id: string) {
    setCancelling(id)
    try {
      await AdminDB.cancelReservation(id)
      toast.success("Reservación cancelada exitosamente")
      loadReservations()
      setSelectedRes(null)
    } catch (err) {
      toast.error("Error al cancelar reservación")
    } finally {
      setCancelling(null)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Estás seguro de que deseas ELIMINAR permanentemente esta reservación? Esta acción no se puede deshacer.")) return
    
    setDeleting(id)
    try {
      await AdminDB.deleteReservation(id)
      toast.success("Reservación eliminada para siempre")
      loadReservations()
      setSelectedRes(null)
    } catch (err) {
      console.error("Error deleting reservation:", err)
      toast.error("Error al eliminar reservación")
    } finally {
      setDeleting(null)
    }
  }

  const filtered = reservations.filter((r) => {
    const matchSearch =
      !search ||
      r.guest_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.guest_email?.toLowerCase().includes(search.toLowerCase()) ||
      r.rooms?.name?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === "all" || r.status === statusFilter
    return matchSearch && matchStatus
  })

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-10 space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">Reservaciones</h1>
        <p className="text-muted-foreground mt-1">Gestiona todas las reservaciones del sistema</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre, email o habitación..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="confirmed">Confirmadas</SelectItem>
            <SelectItem value="pending">Pendientes</SelectItem>
            <SelectItem value="cancelled">Canceladas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Count */}
      <p className="text-sm text-muted-foreground">
        {filtered.length} reservación{filtered.length !== 1 ? "es" : ""} encontrada{filtered.length !== 1 ? "s" : ""}
      </p>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">Huésped</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">Habitación</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Check-in</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Check-out</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">Estado</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Total</th>
                <th className="text-right px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const statusCfg = STATUS_CONFIG[r.status] || STATUS_CONFIG.pending
                const StatusIcon = statusCfg.icon
                return (
                  <tr key={r.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-bold text-foreground">{r.guest_name || "—"}</p>
                      <p className="text-xs text-muted-foreground">{r.guest_email}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground">{r.rooms?.name || "—"}</td>
                    <td className="px-4 py-3 text-sm text-foreground hidden md:table-cell">
                      {r.check_in ? format(new Date(r.check_in), "dd MMM yyyy", { locale: es }) : "—"}
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground hidden md:table-cell">
                      {r.check_out ? format(new Date(r.check_out), "dd MMM yyyy", { locale: es }) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={`${statusCfg.className} gap-1 text-[10px]`}>
                        <StatusIcon className="h-3 w-3" />
                        {statusCfg.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-foreground hidden lg:table-cell">
                      {r.total_price ? formatCRC(r.total_price) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => setSelectedRes(r)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {r.status === "confirmed" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Cancelar reservación"
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            onClick={() => handleCancel(r.id)}
                            disabled={cancelling === r.id || deleting === r.id}
                          >
                            {cancelling === r.id ? (
                              <div className="h-4 w-4 border-2 border-destructive border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <XCircle className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          title="Eliminar permanentemente"
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(r.id)}
                          disabled={deleting === r.id || cancelling === r.id}
                        >
                          {deleting === r.id ? (
                            <div className="h-4 w-4 border-2 border-destructive border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                    No se encontraron reservaciones
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedRes} onOpenChange={() => setSelectedRes(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Detalle de Reservación</DialogTitle>
            <DialogDescription>Información completa de la reservación</DialogDescription>
          </DialogHeader>
          {selectedRes && (
            <div className="space-y-4 mt-2">
              <div className="grid grid-cols-2 gap-4">
                <DetailField label="Huésped" value={selectedRes.guest_name || "—"} />
                <DetailField label="Email" value={selectedRes.guest_email || "—"} />
                <DetailField label="Habitación" value={selectedRes.rooms?.name || "—"} />
                <DetailField label="Personas" value={`${selectedRes.number_of_guests || 1}`} />
                <DetailField label="Check-in" value={selectedRes.check_in ? format(new Date(selectedRes.check_in), "dd MMM yyyy", { locale: es }) : "—"} />
                <DetailField label="Check-out" value={selectedRes.check_out ? format(new Date(selectedRes.check_out), "dd MMM yyyy", { locale: es }) : "—"} />
                <DetailField label="Total" value={selectedRes.total_price ? formatCRC(selectedRes.total_price) : "—"} />
                <DetailField label="Estado" value={(STATUS_CONFIG[selectedRes.status] || STATUS_CONFIG.pending).label} />
              </div>
              {selectedRes.special_requests && (
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Notas Especiales</p>
                  <p className="text-sm text-foreground bg-secondary p-3 rounded-lg">{selectedRes.special_requests}</p>
                </div>
              )}
                <div className="flex justify-end gap-2 pt-2 border-t border-border">
                  {selectedRes.status === "confirmed" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCancel(selectedRes.id)}
                      disabled={cancelling === selectedRes.id || deleting === selectedRes.id}
                      className="gap-2 text-destructive border-destructive/20 hover:bg-destructive/10"
                    >
                      <XCircle className="h-4 w-4" />
                      Cancelar
                    </Button>
                  )}
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(selectedRes.id)}
                    disabled={deleting === selectedRes.id || cancelling === selectedRes.id}
                    className="gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Eliminar Permanente
                  </Button>
                </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">{label}</p>
      <p className="text-sm font-bold text-foreground">{value}</p>
    </div>
  )
}
