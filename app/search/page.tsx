"use client"

import { CONFIG } from "@/lib/config"
import { Booking } from "@/lib/booking"
import { DB } from "@/lib/db"
import { getImageUrl } from "@/lib/utils"
import { useEffect, useState, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Users,
  UtensilsCrossed,
  CreditCard,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

function isHighSeason(date: Date): boolean {
  const month = date.getMonth() + 1 // 1-12
  return month === 12 || month <= 4 || month === 7
}

function getBreakfastPrice(date: Date): number {
  return isHighSeason(date) ? 18000 : 15000
}

interface ReservationData {
  roomId: string
  from: string
  to: string
  guests: string
  breakfast: boolean
}

function SearchContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [availability, setAvailability] = useState<Record<number, boolean>>({})
  const [loadingAvailability, setLoadingAvailability] = useState(true)
  const [rooms, setRooms] = useState<any[]>([])
  const [loadingRooms, setLoadingRooms] = useState(true)

  useEffect(() => {
    async function loadRooms() {
      try {
        const data = await DB.getRooms()
        setRooms(data || [])
      } catch (err) {
        console.error("Error loading rooms:", err)
      } finally {
        setLoadingRooms(false)
      }
    }
    loadRooms()
  }, [])

  let reservations: ReservationData[] = []
  const dataParam = searchParams.get("data")
  if (dataParam) {
    try {
      reservations = JSON.parse(dataParam)
    } catch { }
  }

  if (reservations.length === 0) {
    const room = searchParams.get("room")
    const from = searchParams.get("from")
    const to = searchParams.get("to")
    const guests = searchParams.get("guests")
    const breakfast = searchParams.get("breakfast")
    if (room && from && to) {
      reservations = [{ roomId: room, from, to, guests: guests || "1", breakfast: breakfast === "true" }]
    }
  }

  useEffect(() => {
    const checkAll = async () => {
      setLoadingAvailability(true)
      const results: Record<number, boolean> = {}
      for (let i = 0; i < reservations.length; i++) {
        const res = reservations[i]
        try {
          const available = await DB.checkAvailability(res.roomId, res.from, res.to)
          results[i] = !!available
        } catch (e) {
          results[i] = true // Fallback
        }
      }
      setAvailability(results)
      setLoadingAvailability(false)
    }
    if (reservations.length > 0) checkAll()
  }, [reservations.length])

  if (reservations.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-[var(--font-playfair)] text-2xl font-bold text-foreground mb-4">No hay reservaciones</h2>
          <p className="text-muted-foreground mb-6">No se encontraron datos. Por favor vuelve e intenta de nuevo.</p>
          <Link href="/reservaciones"><Button>Ir a Reservaciones</Button></Link>
        </div>
      </div>
    )
  }

  if (loadingRooms) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Cargando detalles de habitaciones...</p>
        </div>
      </div>
    )
  }

  const handlePay = (index: number) => {
    const res = reservations[index]
    const pricing = Booking.calculatePrice(res.roomId, res.from, res.to, parseInt(res.guests), res.breakfast)
    if (!pricing) return
    const params = new URLSearchParams({
      room: res.roomId,
      total: String(pricing.total),
      from: res.from,
      to: res.to,
      guests: res.guests,
      breakfast: res.breakfast ? "true" : "false"
    })
    router.push(`/pagos?${params.toString()}`)
  }

  const grandTotal = reservations.reduce((sum, res) => {
    const p = Booking.calculatePrice(res.roomId, res.from, res.to, parseInt(res.guests), res.breakfast)
    return sum + (p?.total || 0)
  }, 0)

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-villa-dark text-white py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <Link href="/reservaciones" className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white mb-6">
            <ArrowLeft className="h-4 w-4" /> Volver a reservaciones
          </Link>
          <h1 className="font-[var(--font-playfair)] text-4xl md:text-5xl font-bold mb-2">Resumen de Reserva</h1>
          <p className="text-white/70 text-lg">Revisa los detalles antes de proceder al pago</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex flex-col gap-6">
          {reservations.map((res, idx) => {
            const room = rooms.find(r => r.id === res.roomId)
            if (!room) return null
            const pricing = Booking.calculatePrice(res.roomId, res.from, res.to, parseInt(res.guests), res.breakfast)
            if (!pricing) return null
            const isAvailable = availability[idx] ?? true

            return (
              <div key={idx} className="bg-card rounded-lg border border-border shadow-sm overflow-hidden flex flex-col md:flex-row">
                <div className="relative w-full md:w-64 h-48 md:h-auto shrink-0">
                  <Image src={getImageUrl(room.images?.[0])} alt={room.name} fill className="object-cover" />
                </div>
                <div className="flex-1 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="font-[var(--font-playfair)] text-xl font-bold">{room.name}</h3>
                    {loadingAvailability ? (
                       <span className="text-xs text-muted-foreground">Verificando...</span>
                    ) : isAvailable ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent bg-accent/10 px-2.5 py-1 rounded-full">
                        <CheckCircle className="h-3.5 w-3.5" /> Disponible
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive bg-destructive/10 px-2.5 py-1 rounded-full">
                        <XCircle className="h-3.5 w-3.5" /> No disponible
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                    <div><span className="font-medium">Fechas:</span> {Booking.formatDate(res.from)} - {Booking.formatDate(res.to)}</div>
                    <div className="flex items-center gap-2"><Users className="h-4 w-4" /> {res.guests} personas</div>
                    <div><span className="font-medium">Noches:</span> {pricing.nights}</div>
                    <div className="flex items-center gap-2"><UtensilsCrossed className="h-4 w-4" /> Desayuno: {res.breakfast ? "Si" : "No"}</div>
                  </div>
                  <Separator className="my-4" />
                  <div className="flex flex-col gap-1 text-sm">
                    <div className="flex justify-between text-muted-foreground"><span>Base</span> <span>{Booking.formatCurrency(pricing.breakdown.baseCost)}</span></div>
                    {pricing.breakdown.breakfastCost > 0 && <div className="flex justify-between text-muted-foreground"><span>Desayuno</span> <span>{Booking.formatCurrency(pricing.breakdown.breakfastCost)}</span></div>}
                    <div className="flex justify-between text-muted-foreground"><span>IVA (13%)</span> <span>{Booking.formatCurrency(pricing.iva)}</span></div>
                    <Separator className="my-2" />
                    <div className="flex justify-between font-bold text-base"><span>Total</span> <span>{Booking.formatCurrency(pricing.total)}</span></div>
                  </div>
                  <Button onClick={() => handlePay(idx)} disabled={!isAvailable || loadingAvailability} className="mt-6 gap-2"><CreditCard className="h-4 w-4" /> Pagar ahora</Button>
                </div>
              </div>
            )
          })}
        </div>
        {reservations.length > 1 && (
          <div className="mt-8 bg-card rounded-lg border border-border p-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-left md:text-left">
              <p className="text-muted-foreground text-sm mb-1">Total general para {reservations.length} habitaciones</p>
              <p className="text-2xl font-bold">{Booking.formatCurrency(grandTotal)}</p>
            </div>
            <Button 
                onClick={() => {
                   const params = new URLSearchParams({ data: JSON.stringify(reservations) })
                   router.push(`/pagos?${params.toString()}`)
                }}
                disabled={loadingAvailability}
                size="lg" 
                className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-8 gap-2"
            >
                <CreditCard className="h-5 w-5" />
                Pagar Todo
            </Button>
          </div>
        )}

      </div>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <SearchContent />
    </Suspense>
  )
}
