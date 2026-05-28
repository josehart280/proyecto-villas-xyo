"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  ArrowLeft,
  CreditCard,
  Lock,
  CheckCircle,
  Shield,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"

import { DB } from "@/lib/db"
import { EmailService } from "@/lib/email"
import { CONFIG } from "@/lib/config"
import { Booking } from "@/lib/booking"
import { useAuth } from "@/context/auth-context"
import { getImageUrl } from "@/lib/utils"

function PagosContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { user } = useAuth()

  // Fallbacks for single room (legacy/simple flow)
  const f_roomId = searchParams.get("room") || ""
  const f_total = searchParams.get("total") || "0"
  const f_from = searchParams.get("from") || ""
  const f_to = searchParams.get("to") || ""
  const f_guests = searchParams.get("guests") || "1"
  const f_breakfast = searchParams.get("breakfast") === "true"

  const [rooms, setRooms] = useState<any[]>([])
  const [loadingRooms, setLoadingRooms] = useState(true)
  const [reservationsData, setReservationsData] = useState<any[]>([])
  const [cardName, setCardName] = useState("")
  const [cardNumber, setCardNumber] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvv, setCvv] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    const dataParam = searchParams.get("data")
    let initialReservations: any[] = []
    
    if (dataParam) {
      try {
        initialReservations = JSON.parse(dataParam)
      } catch (e) {
        console.error("Error parsing data param:", e)
      }
    } else if (f_roomId) {
      initialReservations = [{
        roomId: f_roomId,
        total: f_total,
        from: f_from,
        to: f_to,
        guests: f_guests,
        breakfast: f_breakfast
      }]
    }

    setReservationsData(initialReservations)

    async function fetchAllRooms() {
      if (initialReservations.length === 0) {
        setLoadingRooms(false)
        return
      }

      const ids = Array.from(new Set(initialReservations.map((r: any) => r.roomId)))
      try {
        // Fetch all rooms in parallel instead of sequentially
        const roomPromises = ids.map(id => DB.getRoomById(id as string))
        const roomDetails = await Promise.all(roomPromises)
        setRooms(roomDetails)
      } catch (err) {
        console.error("Error fetching rooms:", err)
      } finally {
        setLoadingRooms(false)
      }
    }

    fetchAllRooms()
  }, [f_roomId, f_total, f_from, f_to, f_guests, f_breakfast, searchParams])

  const totalAmount = reservationsData.reduce((sum, res) => {
    const pricing = Booking.calculatePrice(
      res.roomId,
      res.from,
      res.to,
      parseInt(res.guests),
      res.breakfast === true || res.breakfast === "true"
    )
    return sum + (pricing?.total || 0)
  }, 0)

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s/g, "").replace(/\D/g, "")
    const matches = v.match(/.{1,4}/g)
    return matches ? matches.join(" ") : ""
  }

  const formatExpiry = (value: string) => {
    const v = value.replace(/\D/g, "")
    if (v.length >= 2) {
      return v.slice(0, 2) + "/" + v.slice(2, 4)
    }
    return v
  }

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cardName || !cardNumber || !expiry || !cvv) {
      toast.error("Completa todos los campos de pago")
      return
    }
    if (cardNumber.replace(/\s/g, "").length < 16) {
      toast.error("Numero de tarjeta invalido")
      return
    }
    if (cvv.length < 3) {
      toast.error("CVV invalido")
      return
    }

    setLoading(true)
    
    try {
      // 1. Create reservations in DB
      for (const res of reservationsData) {
        // Recalculate price to be sure and avoid missing total from params
        const pricing = Booking.calculatePrice(
            res.roomId, 
            res.from, 
            res.to, 
            parseInt(res.guests), 
            res.breakfast === true || res.breakfast === "true"
        )
        
        const reservationData = {
          room_id: res.roomId,
          guest_email: user?.email || "anon@xyo.com",
          guest_name: user?.nombre || cardName,
          check_in: res.from,
          check_out: res.to,
          total_price: pricing?.total || 0,
          number_of_guests: parseInt(res.guests),
          special_requests: (res.breakfast === true || res.breakfast === "true") ? "Incluye desayuno" : "",
          status: 'confirmed'
        }
        await DB.createReservation(reservationData)
        
        // 2. Send confirmation email (one per room or grouped)
        if (user?.email || cardName) {
           const roomObj = rooms.find(r => r.id === res.roomId)
           await EmailService.sendReservationConfirmation(user?.email || "", {
             guestName: user?.nombre || cardName,
             room: roomObj,
             startDate: res.from,
             endDate: res.to,
             numPeople: parseInt(res.guests),
             includeBreakfast: res.breakfast === true || res.breakfast === "true",
             monto_total: pricing?.total || 0
           })
        }
      }

      setSuccess(true)
      toast.success("¡Reservaciones confirmadas!")
    } catch (err: any) {
      console.error("Error en el pago:", err)
      toast.error("Hubo un error al procesar tu reservación. Por favor intenta de nuevo.")
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-accent/10 mb-6">
            <CheckCircle className="h-10 w-10 text-accent" />
          </div>
          <h2 className="font-[var(--font-playfair)] text-3xl font-bold text-foreground mb-4">
            Pago Exitoso
          </h2>
          <p className="text-muted-foreground mb-2">
            Hemos confirmado <strong className="text-foreground">{reservationsData.length} {reservationsData.length === 1 ? "reservacion" : "reservaciones"}</strong>.
          </p>
          <p className="text-xl font-bold text-foreground mb-8">
            Total pagado: CRC {totalAmount.toLocaleString()}
          </p>
          <div className="flex flex-col gap-3">
            <Button
              onClick={() => router.push("/perfil")}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Ver mis reservaciones
            </Button>
            <Link href="/">
              <Button variant="outline" className="w-full">
                Volver al inicio
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (loadingRooms) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Cargando datos de la reservacion...</p>
        </div>
      </div>
    )
  }

  if (reservationsData.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-[var(--font-playfair)] text-2xl font-bold text-foreground mb-4">
            Error en el pago
          </h2>
          <p className="text-muted-foreground mb-6">No se encontraron datos de reservacion.</p>
          <Link href="/reservaciones">
            <Button className="bg-primary text-primary-foreground">Volver a reservar</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-villa-dark text-white py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/search"
            className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al resumen
          </Link>
          <h1 className="font-[var(--font-playfair)] text-3xl md:text-4xl font-bold">
            Pago Seguro
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-3">
            <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <CreditCard className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-card-foreground">Datos de la tarjeta</h3>
                  <p className="text-xs text-muted-foreground">Ingresa la informacion de pago</p>
                </div>
              </div>

              <form onSubmit={handlePayment} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="card-name">Nombre en la tarjeta</Label>
                  <Input
                    id="card-name"
                    placeholder="Juan Perez"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="card-number">Numero de tarjeta</Label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="card-number"
                      placeholder="1234 5678 9012 3456"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      maxLength={19}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="expiry">Fecha de vencimiento</Label>
                    <Input
                      id="expiry"
                      placeholder="MM/AA"
                      value={expiry}
                      onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                      maxLength={5}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="cvv">CVV</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="cvv"
                        placeholder="123"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, ""))}
                        maxLength={4}
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
                  <Shield className="h-4 w-4" />
                  <span>Tu informacion esta protegida con encriptacion SSL</span>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  size="lg"
                  className="w-full mt-4 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Procesando pago...
                    </span>
                  ) : (
                    `Pagar CRC ${totalAmount.toLocaleString()}`
                  )}
                </Button>
              </form>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-card rounded-lg border border-border overflow-hidden shadow-sm sticky top-24">
              <div className="p-5 border-b border-border bg-secondary/30">
                <h4 className="font-[var(--font-playfair)] font-bold text-card-foreground">
                  Resumen de tu estancia
                </h4>
              </div>
              <div className="max-h-[60vh] overflow-y-auto">
                {reservationsData.map((res, idx) => {
                  const room = rooms.find(r => r.id === res.roomId)
                  if (!room) return null
                  return (
                    <div key={idx} className="p-4 border-b border-border last:border-0">
                      <div className="flex gap-3 mb-3">
                        <div className="relative w-20 h-16 rounded overflow-hidden shrink-0">
                           <Image
                             src={getImageUrl(room.images?.[0])}
                             alt={room.name}
                             fill
                             className="object-cover"
                           />
                        </div>
                        <div>
                          <p className="text-sm font-bold leading-tight">{room.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {format(new Date(res.from), "dd MMM", { locale: es })} -{" "}
                            {format(new Date(res.to), "dd MMM yyyy", { locale: es })}
                          </p>
                        </div>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{res.guests} personas</span>
                        <span className="font-semibold text-accent">
                          CRC {Booking.calculatePrice(
                            res.roomId, 
                            res.from, 
                            res.to, 
                            parseInt(res.guests), 
                            res.breakfast === true || res.breakfast === "true"
                          )?.total.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
              
              <div className="p-5 bg-secondary/10">
                <div className="flex justify-between font-bold text-card-foreground text-lg">
                  <span>Total</span>
                  <span>CRC {totalAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default function PagosPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <PagosContent />
    </Suspense>
  )
}
