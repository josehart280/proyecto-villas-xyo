"use client"

import { useEffect, useState } from "react"
import { AdminDB } from "@/lib/admin-db"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  Search,
  Trash2,
  Eye,
  Users as UsersIcon,
  Mail,
  Calendar,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { isAdminEmail } from "@/lib/admin-db"

function formatCRC(amount: number) {
  return new Intl.NumberFormat("es-CR", { style: "currency", currency: "CRC", minimumFractionDigits: 0 }).format(amount)
}

export default function AdminUsuarios() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [selectedUser, setSelectedUser] = useState<any | null>(null)
  const [userReservations, setUserReservations] = useState<any[]>([])
  const [loadingRes, setLoadingRes] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    loadUsers()
  }, [])

  async function loadUsers() {
    try {
      const data = await AdminDB.getAllUsers()
      setUsers(data || [])
    } catch (err) {
      console.error("Error loading users:", err)
      toast.error("Error al cargar usuarios")
    } finally {
      setLoading(false)
    }
  }

  async function viewUserReservations(user: any) {
    setSelectedUser(user)
    setLoadingRes(true)
    try {
      const data = await AdminDB.getUserReservations(user.email)
      setUserReservations(data || [])
    } catch (err) {
      console.error("Error loading user reservations:", err)
    } finally {
      setLoadingRes(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await AdminDB.deleteUser(deleteTarget.id)
      toast.success(`Usuario "${deleteTarget.nombre}" eliminado`)
      setDeleteTarget(null)
      loadUsers()
    } catch (err) {
      toast.error("Error al eliminar usuario")
    } finally {
      setDeleting(false)
    }
  }

  const filtered = users.filter((u) => {
    if (!search) return true
    return (
      u.nombre?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
    )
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
        <h1 className="font-serif text-3xl font-bold text-foreground">Usuarios</h1>
        <p className="text-muted-foreground mt-1">Administra los usuarios registrados</p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nombre o email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <p className="text-sm text-muted-foreground">
        {filtered.length} usuario{filtered.length !== 1 ? "s" : ""} encontrado{filtered.length !== 1 ? "s" : ""}
      </p>

      {/* User Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((u) => (
          <div key={u.id} className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <Avatar className="h-12 w-12 border-2 border-secondary shrink-0">
                <AvatarImage src={u.foto_url} alt={u.nombre} />
                <AvatarFallback className="bg-villa-warm text-villa-dark font-bold text-lg uppercase">
                  {u.nombre?.charAt(0) || "?"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-foreground truncate">{u.nombre || "Sin nombre"}</h3>
                  {isAdminEmail(u.email) && (
                    <Badge variant="outline" className="bg-villa-gold/10 text-villa-gold border-villa-gold/20 text-[9px]">Admin</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate flex items-center gap-1 mt-0.5">
                  <Mail className="h-3 w-3" /> {u.email}
                </p>
                {u.created_at && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Calendar className="h-3 w-3" /> {format(new Date(u.created_at), "dd MMM yyyy", { locale: es })}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 gap-1 text-xs"
                onClick={() => viewUserReservations(u)}
              >
                <Eye className="h-3 w-3" /> Reservaciones
              </Button>
              {!isAdminEmail(u.email) && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-1 text-xs"
                  onClick={() => setDeleteTarget(u)}
                >
                  <Trash2 className="h-3 w-3" /> Eliminar
                </Button>
              )}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            No se encontraron usuarios
          </div>
        )}
      </div>

      {/* User Reservations Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={() => { setSelectedUser(null); setUserReservations([]) }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              Reservaciones de {selectedUser?.nombre}
            </DialogTitle>
            <DialogDescription>{selectedUser?.email}</DialogDescription>
          </DialogHeader>
          {loadingRes ? (
            <div className="py-8 flex justify-center">
              <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : userReservations.length > 0 ? (
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {userReservations.map((r: any) => (
                <div key={r.id} className="p-3 bg-secondary/50 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-foreground">{r.rooms?.name || "—"}</span>
                    <Badge variant="outline" className="text-[10px]">{r.status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {r.check_in ? format(new Date(r.check_in), "dd MMM", { locale: es }) : "?"} → {r.check_out ? format(new Date(r.check_out), "dd MMM yyyy", { locale: es }) : "?"}
                  </p>
                  {r.total_price && (
                    <p className="text-xs font-bold text-foreground mt-1">{formatCRC(r.total_price)}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-muted-foreground text-sm">Este usuario no tiene reservaciones.</p>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar usuario?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará permanentemente a <strong>{deleteTarget?.nombre}</strong> ({deleteTarget?.email}).
              Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Eliminando..." : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
