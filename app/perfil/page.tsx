"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  User,
  Calendar,
  ArrowLeft,
  Camera,
  Save,
  AlertTriangle,
  Clock,
  CheckCircle,
  XCircle,
  Star,
  MessageCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { cn, getImageUrl } from "@/lib/utils"
import { DB } from "@/lib/db"
import { CONFIG } from "@/lib/config"
import { useAuth } from "@/context/auth-context"
import { useRouter } from "next/navigation"

type Tab = "datos" | "reservaciones"

export default function PerfilPage() {
  const router = useRouter()
  const { user, isLoggedIn, loading, logout, updateProfile } = useAuth()
  const [activeTab, setActiveTab] = useState<Tab>("datos")
  const [nombre, setNombre] = useState("")
  const [email, setEmail] = useState("")
  const [saving, setSaving] = useState(false)
  const [reservations, setReservations] = useState<any[]>([])
  const [loadingReservations, setLoadingReservations] = useState(false)

  // Redirect if not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      router.replace("/login?redirect=/perfil")
    }
  }, [isLoggedIn, router])

  // Populate fields from auth context
  useEffect(() => {
    if (user) {
      setNombre(user.nombre)
      setEmail(user.email)
    }
  }, [user])

  // Fetch reservations
  useEffect(() => {
    const fetchReservations = async () => {
      if (user?.email) {
        setLoadingReservations(true)
        try {
          const data = await DB.getReservationsByEmail(user.email)
          setReservations(data)
        } catch (error) {
          console.error("Error fetching reservations:", error)
        } finally {
          setLoadingReservations(false)
        }
      }
    }
    fetchReservations()
  }, [user])

  // Review state
  const [reviewOpen, setReviewOpen] = useState<string | null>(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState("")

  if (loading || !isLoggedIn) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">
            {loading ? "Cargando perfil..." : "Redirigiendo al inicio de sesion..."}
          </p>
        </div>
      </div>
    )
  }

  const handleSave = async () => {
    if (!nombre.trim()) {
      toast.error("Por favor ingresa tu nombre")
      return
    }
    setSaving(true)
    const { error } = await updateProfile({ nombre })
    if (error) {
      toast.error("Error al actualizar el perfil")
    } else {
      toast.success("Datos actualizados correctamente")
    }
    setSaving(false)
  }

  const handleCancelReservation = () => {
    toast.info(
      "Para cancelar tu reservación, contacta al +506 8869 0583 por WhatsApp. De lo contrario, puede que no se te reembolse el dinero.",
      { duration: 8000 }
    )
  }

  const handleSubmitReview = async () => {
    if (!reviewComment.trim()) {
      toast.error("Escribe un comentario")
      return
    }
    if (!user) return

    setSaving(true)
    try {
      await DB.createReview({
        user_id: user.id,
        comment: reviewComment,
        rating: reviewRating
      })
      toast.success("Reseña enviada exitosamente")
      setReviewOpen(null)
      setReviewComment("")
      setReviewRating(5)
    } catch (err) {
      toast.error("Error al enviar la reseña")
    } finally {
      setSaving(false)
    }
  }

  const upcomingReservations = reservations.filter((r) => 
    new Date(r.check_in) >= new Date() && r.status !== 'cancelled'
  )
  const pastReservations = reservations.filter((r) => 
    new Date(r.check_in) < new Date() && r.status !== 'cancelled'
  )

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-villa-dark text-white py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al inicio
          </Link>
          <h1 className="font-[var(--font-playfair)] text-3xl md:text-4xl font-bold">
            Mi Perfil
          </h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64 shrink-0">
            <nav className="bg-card rounded-lg border border-border overflow-hidden">
              <button
                onClick={() => setActiveTab("datos")}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors",
                  activeTab === "datos"
                    ? "bg-primary text-primary-foreground"
                    : "text-card-foreground hover:bg-secondary"
                )}
              >
                <User className="h-4 w-4" />
                Datos Personales
              </button>
              <button
                onClick={() => setActiveTab("reservaciones")}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors",
                  activeTab === "reservaciones"
                    ? "bg-primary text-primary-foreground"
                    : "text-card-foreground hover:bg-secondary"
                )}
              >
                <Calendar className="h-4 w-4" />
                Reservaciones
              </button>
              <Separator />
              <button
                onClick={() => {
                  logout()
                  router.push("/")
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Cerrar Sesion
              </button>
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1">
            {activeTab === "datos" && (
              <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
                <h2 className="font-[var(--font-playfair)] text-2xl font-bold text-card-foreground mb-6">
                  Datos Personales
                </h2>

                {/* Avatar */}
                <div className="flex items-center gap-4 mb-8">
                  <div className="relative w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold overflow-hidden">
                    {nombre.charAt(0).toUpperCase()}
                    <button
                      className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center"
                      aria-label="Cambiar foto"
                    >
                      <Camera className="h-6 w-6 text-white" />
                    </button>
                  </div>
                  <div>
                    <p className="font-semibold text-card-foreground">{nombre}</p>
                    <p className="text-sm text-muted-foreground">{email}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-4 max-w-md">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="profile-name">Nombre</Label>
                    <Input
                      id="profile-name"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="profile-email">Correo electronico</Label>
                    <Input id="profile-email" value={email} disabled className="bg-muted" />
                    <p className="text-xs text-muted-foreground">
                      El correo no se puede cambiar
                    </p>
                  </div>

                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="self-start bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
                  >
                    <Save className="h-4 w-4" />
                    {saving ? "Guardando..." : "Guardar cambios"}
                  </Button>
                </div>
              </div>
            )}

            {activeTab === "reservaciones" && (
              <div className="flex flex-col gap-8">
                {/* Upcoming */}
                <div>
                  <h2 className="font-[var(--font-playfair)] text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                    <Clock className="h-6 w-6 text-primary" />
                    Proximas Reservaciones
                  </h2>
                  {upcomingReservations.length === 0 ? (
                    <p className="text-muted-foreground">No tienes reservaciones proximas.</p>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {upcomingReservations.map((res) => (
                        <div
                          key={res.id}
                          className="bg-card rounded-lg border border-border overflow-hidden shadow-sm"
                        >
                          <div className="flex flex-col md:flex-row">
                            <div className="relative w-full md:w-40 h-32 md:h-auto shrink-0">
                              <Image
                                src={getImageUrl(res.rooms?.images?.[0])}
                                alt={res.rooms?.name || "Habitación"}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div className="flex-1 p-4">
                              <div className="flex items-start justify-between">
                                <div>
                                  <h4 className="font-semibold text-card-foreground">{res.rooms?.name || "Habitación"}</h4>
                                  <p className="text-sm text-muted-foreground mt-1">
                                    {new Date(res.check_in).toLocaleDateString("es-CR")} -{" "}
                                    {new Date(res.check_out).toLocaleDateString("es-CR")}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    {res.guests} {res.guests === 1 ? "persona" : "personas"}
                                  </p>
                                </div>
                                {res.status === 'confirmed' ? (
                                  <Badge variant="outline" className="gap-1 text-[10px] bg-accent/10 text-accent border-accent/20">
                                    <CheckCircle className="h-3 w-3" />
                                    Confirmada
                                  </Badge>
                                ) : res.status === 'cancelled' ? (
                                  <Badge variant="outline" className="gap-1 text-[10px] bg-destructive/10 text-destructive border-destructive/20">
                                    <XCircle className="h-3 w-3" />
                                    Cancelada
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="gap-1 text-[10px] bg-villa-gold/10 text-villa-gold border-villa-gold/20">
                                    <Clock className="h-3 w-3" />
                                    Pendiente
                                  </Badge>
                                )}
                              </div>
                              <Separator className="my-3" />
                              <div className="flex items-center justify-between">
                                <p className="font-bold text-card-foreground">
                                  CRC {res.total_price?.toLocaleString() || "0"}
                                </p>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="text-destructive border-destructive/30 hover:bg-destructive/10 gap-1"
                                    >
                                      <XCircle className="h-3.5 w-3.5" />
                                      Cancelar
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle className="flex items-center gap-2">
                                        <AlertTriangle className="h-5 w-5 text-destructive" />
                                        Cancelar Reservacion
                                      </AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Para cancelar tu reservacion, debes contactarte con nosotros al{" "}
                                        <strong>+506 8869 0583</strong> por WhatsApp. De lo contrario,
                                        puede que no se te reembolse tu dinero.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Entendido</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={handleCancelReservation}
                                        asChild
                                      >
                                        <a
                                          href="https://wa.me/50688690583"
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-2"
                                        >
                                          <MessageCircle className="h-4 w-4" />
                                          Contactar por WhatsApp
                                        </a>
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Past */}
                <div>
                  <h2 className="font-[var(--font-playfair)] text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                    <Calendar className="h-6 w-6 text-muted-foreground" />
                    Reservaciones Anteriores
                  </h2>
                  {pastReservations.length === 0 ? (
                    <p className="text-muted-foreground">No tienes reservaciones anteriores.</p>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {pastReservations.map((res) => (
                        <div
                          key={res.id}
                          className="bg-card rounded-lg border border-border overflow-hidden shadow-sm"
                        >
                          <div className="flex flex-col md:flex-row">
                            <div className="relative w-full md:w-40 h-32 md:h-auto shrink-0">
                               <Image
                                src={getImageUrl(res.rooms?.images?.[0])}
                                alt={res.rooms?.name || "Habitación"}
                                 fill
                                 className="object-cover"
                               />
                             </div>
                             <div className="flex-1 p-4">
                               <div className="flex items-start justify-between">
                                 <div>
                                   <h4 className="font-semibold text-card-foreground">{res.rooms?.name || "Habitación"}</h4>
                                   <p className="text-sm text-muted-foreground mt-1">
                                     {new Date(res.check_in).toLocaleDateString("es-CR")} -{" "}
                                     {new Date(res.check_out).toLocaleDateString("es-CR")}
                                   </p>
                                   <p className="text-sm text-muted-foreground">
                                     {res.guests} {res.guests === 1 ? "persona" : "personas"}
                                   </p>
                                 </div>
                                 <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                                   Completada
                                 </span>
                               </div>
                               <Separator className="my-3" />
                               <div className="flex items-center justify-between">
                                 <p className="font-bold text-card-foreground">
                                   CRC {res.total_price?.toLocaleString() || "0"}
                                 </p>
                                 <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-1"
                                    onClick={() => setReviewOpen(res.id)}
                                  >
                                    <Star className="h-3.5 w-3.5" />
                                    Dejar reseña
                                  </Button>
                               </div>
                             </div>
                          </div>

                          {/* Review Form */}
                          {reviewOpen === res.id && (
                            <div className="border-t border-border p-4 bg-secondary">
                              <h4 className="font-semibold text-foreground mb-3">
                                Deja tu reseña
                              </h4>
                              <div className="flex items-center gap-1 mb-3">
                                {Array.from({ length: 5 }, (_, i) => (
                                  <button
                                    key={i}
                                    type="button"
                                    onClick={() => setReviewRating(i + 1)}
                                    aria-label={`${i + 1} estrellas`}
                                  >
                                    <Star
                                      className={cn(
                                        "h-6 w-6 transition-colors",
                                        i < reviewRating
                                          ? "fill-villa-gold text-villa-gold"
                                          : "text-muted-foreground"
                                      )}
                                    />
                                  </button>
                                ))}
                              </div>
                              <Textarea
                                placeholder="Escribe tu experiencia..."
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                className="mb-3"
                                rows={3}
                              />
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={handleSubmitReview}
                                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                                >
                                  Enviar reseña
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setReviewOpen(null)}
                                >
                                  Cancelar
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
