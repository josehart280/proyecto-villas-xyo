"use client"

import { useState, useEffect, Suspense, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  CalendarIcon,
  Users,
  Bed,
  UtensilsCrossed,
  ArrowLeft,
  Plus,
  Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { useAuth } from "@/context/auth-context"

import { CONFIG } from "@/lib/config"
import { Booking } from "@/lib/booking"
import { DB } from "@/lib/db"
import { getImageUrl } from "@/lib/utils"

export interface RoomInfo {
  id: string
  name: string
  maxGuests: number
  minGuests: number
  image: string
  pricePerNight: number
}

interface Reservation {
  id: string
  roomId: string
  dateFrom: Date | undefined
  dateTo: Date | undefined
  guests: string
  breakfast: boolean
}

function createNewReservation(roomId: string = "", minGuests: number = 1): Reservation {
  return {
    id: Math.random().toString(36).slice(2),
    roomId,
    dateFrom: undefined,
    dateTo: undefined,
    guests: String(minGuests),
    breakfast: false,
  }
}

function ReservacionesContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isLoggedIn } = useAuth()
  const initialRoom = searchParams.get("room") || ""

  const [rooms, setRooms] = useState<RoomInfo[]>([])
  const [loadingRooms, setLoadingRooms] = useState(true)
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [bookedDatesByRoom, setBookedDatesByRoom] = useState<Record<string, string[]>>({})

  // Fetch rooms and reserved dates in PARALLEL on mount
  useEffect(() => {
    async function fetchAll() {
      try {
        // Fetch rooms first (needed for initial reservation)
        const data = await DB.getRooms()
        const mappedRooms = (data || []).map((r: any) => ({
          id: r.id,
          name: r.name,
          maxGuests: r.max_guests || 2,
          minGuests: r.min_guests || 1,
          image: getImageUrl(r.images?.[0]),
          pricePerNight: r.price_per_night || 0,
        }))
        setRooms(mappedRooms)

        // Setup initial reservation immediately (don't wait for dates)
        const room = mappedRooms.find((r: any) => r.id === initialRoom)
        setReservations([createNewReservation(initialRoom, room?.minGuests || 1)])

        // PARALLEL: Fetch reserved dates for all rooms at once
        const uniqueRoomIds = [...new Set(mappedRooms.map(r => r.id))]
        const datePromises = uniqueRoomIds.map(roomId =>
          DB.getReservedDates(roomId)
            .then(dates => ({ roomId, dates }))
            .catch(err => {
              console.error(`Error fetching dates for room ${roomId}:`, err)
              return { roomId, dates: [] }
            })
        )
        const dateResults = await Promise.all(datePromises)
        const datesMap: Record<string, string[]> = {}
        dateResults.forEach(({ roomId, dates }) => {
          datesMap[roomId] = dates
        })
        setBookedDatesByRoom(datesMap)
      } catch (err) {
        console.error("Error fetching rooms:", err)
      } finally {
        setLoadingRooms(false)
      }
    }
    fetchAll()
  }, [initialRoom])

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoggedIn) {
      const currentUrl = `/reservaciones${window.location.search}`
      router.replace(`/login?redirect=${encodeURIComponent(currentUrl)}`)
    }
  }, [isLoggedIn, router])

  const lastInitialRoomRef = useRef(initialRoom)

  useEffect(() => {
    // Solo actualizamos si el parámetro de la URL cambió respecto a lo que ya procesamos
    if (initialRoom && initialRoom !== lastInitialRoomRef.current && rooms.length > 0) {
      lastInitialRoomRef.current = initialRoom
      setReservations((prev) => {
        const updated = [...prev]
        const room = rooms.find(r => r.id === initialRoom)
        updated[0] = { ...updated[0], roomId: initialRoom, guests: String(room?.minGuests || "1") }
        return updated
      })
    }
  }, [initialRoom, rooms])

  if (!isLoggedIn || loadingRooms) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">{!isLoggedIn ? "Redirigiendo al inicio de sesion..." : "Cargando habitaciones..."}</p>
        </div>
      </div>
    )
  }

  const addReservation = () => {
    setReservations((prev) => [...prev, createNewReservation()])
  }

  const removeReservation = (id: string) => {
    if (reservations.length <= 1) return
    setReservations((prev) => prev.filter((r) => r.id !== id))
  }

  const updateReservation = (id: string, updates: Partial<Reservation>) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
    )
  }

  const handleSearch = () => {
    for (const res of reservations) {
      if (!res.roomId || !res.dateFrom || !res.dateTo) {
        toast.error("Completa todos los campos de cada reservacion")
        return
      }
      
      const guestCount = parseInt(res.guests)
      const peopleValid = Booking.validatePeople(res.roomId, guestCount)
      if (!peopleValid.valid) {
        toast.error(peopleValid.error)
        return
      }

      const dateValid = Booking.validateDates(res.dateFrom.toISOString(), res.dateTo.toISOString())
      if (!dateValid.valid) {
        toast.error(dateValid.errors[0])
        return
      }
    }

    const data = reservations.map((res) => ({
      roomId: res.roomId,
      from: res.dateFrom!.toISOString(),
      to: res.dateTo!.toISOString(),
      guests: res.guests,
      breakfast: res.breakfast,
    }))

    const params = new URLSearchParams({ data: JSON.stringify(data) })
    router.push(`/search?${params.toString()}`)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-villa-dark text-white py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al inicio
          </Link>
          <h1 className="font-[var(--font-playfair)] text-4xl md:text-5xl font-bold mb-2">
            Reservaciones
          </h1>
          <p className="text-white/70 text-lg">
            Selecciona tus habitaciones y fechas de estancia
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex flex-col gap-6">
          {reservations.map((res, idx) => {
            const selectedRoom = rooms.find((r) => r.id === res.roomId)
            return (
              <div
                key={res.id}
                className="bg-card rounded-lg border border-border shadow-sm overflow-hidden"
              >
                {/* Card header */}
                <div className="flex items-center justify-between px-6 py-4 bg-secondary border-b border-border">
                  <h3 className="font-semibold text-foreground">
                    Reservacion {idx + 1}
                  </h3>
                  {reservations.length > 1 && (
                    <button
                      onClick={() => removeReservation(res.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      aria-label="Eliminar reservacion"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="p-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Room image preview */}
                    {selectedRoom && (
                      <div className="relative w-full lg:w-48 h-36 rounded-lg overflow-hidden shrink-0">
                        <Image
                          src={selectedRoom.image}
                          alt={selectedRoom.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}

                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Room */}
                      <div className="flex flex-col gap-2">
                        <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                          Habitacion
                        </Label>
                        <Select
                          value={res.roomId}
                          onValueChange={(v) => {
                            const room = rooms.find(r => r.id === v);
                            updateReservation(res.id, { 
                              roomId: v, 
                              guests: room ? String(room.minGuests) : "1" 
                            })
                          }}
                        >
                          <SelectTrigger className="h-11">
                            <Bed className="h-4 w-4 text-muted-foreground mr-2" />
                            <SelectValue placeholder="Elegir habitacion" />
                          </SelectTrigger>
                          <SelectContent>
                            {rooms.map((room) => (
                              <SelectItem key={room.id} value={room.id}>
                                {room.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Date Range */}
                      <div className="flex flex-col gap-2">
                        <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                          Fechas de estancia
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "h-11 justify-start text-left font-normal",
                                !res.dateFrom && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="h-4 w-4 mr-2" />
                              {res.dateFrom ? (
                                res.dateTo ? (
                                  <>
                                    {format(res.dateFrom, "dd MMM", { locale: es })} -{" "}
                                    {format(res.dateTo, "dd MMM yyyy", { locale: es })}
                                  </>
                                ) : (
                                  format(res.dateFrom, "dd MMM yyyy", { locale: es })
                                )
                              ) : (
                                "Selecciona fechas"
                              )}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="range"
                              selected={{ from: res.dateFrom, to: res.dateTo }}
                              onSelect={(range) =>
                                updateReservation(res.id, {
                                  dateFrom: range?.from,
                                  dateTo: range?.to,
                                })
                              }
                              numberOfMonths={2}
                              disabled={(date) => {
                                const today = new Date();
                                today.setHours(0, 0, 0, 0);
                                if (date < today) return true;
                                
                                const bookedDates = (bookedDatesByRoom[res.roomId] || []) as unknown as string[];
                                const year = date.getFullYear();
                                const month = String(date.getMonth() + 1).padStart(2, '0');
                                const day = String(date.getDate()).padStart(2, '0');
                                const dateStr = `${year}-${month}-${day}`;
                                
                                return bookedDates.includes(dateStr);
                              }}
                            />
                          </PopoverContent>
                        </Popover>
                      </div>

                      {/* Guests - Hidden for Cabin as it is irrelevant for room price */}
                      {selectedRoom?.id !== 'fd01b3e9-b545-4205-ac51-21ec73cc6cda' ? (
                        <div className="flex flex-col gap-2">
                          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                            Personas
                          </Label>
                          <Select
                            value={res.guests}
                            onValueChange={(v) =>
                              updateReservation(res.id, { guests: v })
                            }
                          >
                            <SelectTrigger className="h-11">
                              <Users className="h-4 w-4 text-muted-foreground mr-2" />
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Array.from(
                                {
                                  length: selectedRoom
                                    ? selectedRoom.maxGuests
                                    : 6,
                                },
                                (_, i) => i + 1
                              ).map((n) => (
                                <SelectItem key={n} value={String(n)}>
                                  {n} {n === 1 ? "persona" : "personas"}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2 opacity-50 cursor-not-allowed">
                          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                            Personas
                          </Label>
                          <div className="h-11 flex items-center px-3 border border-input rounded-md bg-secondary text-sm">
                            <Users className="h-4 w-4 text-muted-foreground mr-2" />
                            Capacidad: {selectedRoom?.maxGuests} personas (Precio unico)
                          </div>
                        </div>
                      )}

                      {/* Breakfast */}
                      <div className="flex flex-col gap-2">
                        <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                          Desayuno
                        </Label>
                        <div className="flex items-center gap-3 h-11 px-3 border border-input rounded-md bg-background">
                          <Checkbox
                            id={`breakfast-${res.id}`}
                            checked={res.breakfast}
                            onCheckedChange={(c) =>
                              updateReservation(res.id, { breakfast: c === true })
                            }
                          />
                          <label
                            htmlFor={`breakfast-${res.id}`}
                            className="text-sm text-card-foreground cursor-pointer flex items-center gap-2"
                          >
                            <UtensilsCrossed className="h-4 w-4 text-muted-foreground" />
                            Incluir desayuno por dia
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
          <Button
            variant="outline"
            onClick={addReservation}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Agregar otra habitacion
          </Button>

          <Button
            onClick={handleSearch}
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-10"
          >
            Buscar disponibilidad
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function ReservacionesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <ReservacionesContent />
    </Suspense>
  )
}
