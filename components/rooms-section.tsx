"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ShowerHead,
  Wind,
  Fan,
  Lock,
  Wine,
  Coffee,
  Sofa,
  Fence,
  Ruler,
  X,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/auth-context"

const amenityIcons: Record<string, React.ElementType> = {
  Ducha: ShowerHead,
  "Aire acondicionado": Wind,
  "Ventilador de techo": Fan,
  "Caja fuerte": Lock,
  Minibar: Wine,
  Cafetera: Coffee,
  Sofa: Sofa,
  "Balcon o terraza": Fence,
}

import { CONFIG } from "@/lib/config"
import { Booking } from "@/lib/booking"
import { getImageUrl } from "@/lib/utils"

import { DB } from "@/lib/db"

interface Room {
  id: string
  name: string
  description: string
  price: number
  priceBreakfast: string
  minGuests: number
  maxGuests: number
  size: string
  images: string[]
  amenities: string[]
}

function RoomCard({ room }: { room: Room }) {
  const { isLoggedIn } = useAuth()
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [currentImg, setCurrentImg] = useState(0)

  return (
    <>
      <div className="bg-card rounded-lg border border-border overflow-hidden hover:shadow-lg transition-shadow">
        {/* Image with gallery badge */}
        <div className="relative">
          <button
            onClick={() => setLightboxOpen(true)}
            className="relative w-full aspect-[16/10] overflow-hidden cursor-pointer group"
            aria-label={`Ver galeria de ${room.name}`}
          >
            <Image
              src={getImageUrl(room.images?.[0])}
              alt={room.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 50vw"
              unoptimized={room.images?.[0]?.startsWith('http')}
            />
            <div className="absolute bottom-3 left-3 bg-card/90 backdrop-blur-sm rounded-md px-3 py-1.5 flex items-center gap-2 text-sm font-medium text-card-foreground">
              <ImageIcon className="h-4 w-4" />
              Galeria ({room.images.length})
            </div>
          </button>
        </div>

        <div className="p-6">
          <h3 className="font-[var(--font-playfair)] text-xl font-bold text-card-foreground mb-2">
            {room.name}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">{room.description}</p>

          {/* Amenities Grid */}
          <div className="grid grid-cols-2 gap-2 mb-6">
            {room.amenities.map((amenity) => {
              const Icon = amenityIcons[amenity] || Coffee
              return (
                <div key={amenity} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{amenity}</span>
                </div>
              )
            })}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Ruler className="h-4 w-4 shrink-0" />
              <span>{room.size}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4 shrink-0" />
              <span>
                {room.minGuests}-{room.maxGuests} personas
              </span>
            </div>
          </div>

          {/* Price & CTA */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div>
              <p className="text-xs text-muted-foreground">Desde</p>
              <p className="text-lg font-bold text-foreground">
                {Booking.formatCurrency(room.price)}
                <span className="text-sm font-normal text-muted-foreground">/noche</span>
              </p>
            </div>
            <Link
              href={
                isLoggedIn
                  ? `/reservaciones?room=${room.id}`
                  : `/login?redirect=${encodeURIComponent(`/reservaciones?room=${room.id}`)}`
              }
            >
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                Reservar
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Room Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
        >
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 text-white/80 hover:text-white z-10"
            aria-label="Cerrar"
          >
            <X className="h-8 w-8" />
          </button>
          <button
            onClick={() => setCurrentImg((p) => (p - 1 + room.images.length) % room.images.length)}
            className="absolute left-4 text-white/80 hover:text-white z-10"
            aria-label="Anterior"
          >
            <ChevronLeft className="h-10 w-10" />
          </button>
          <div className="relative w-full max-w-4xl aspect-video mx-12">
            <Image
              src={getImageUrl(room.images?.[currentImg])}
              alt={`${room.name} - Foto ${currentImg + 1}`}
              fill
              className="object-contain"
              unoptimized={room.images?.[currentImg]?.startsWith('http')}
            />
          </div>
          <button
            onClick={() => setCurrentImg((p) => (p + 1) % room.images.length)}
            className="absolute right-4 text-white/80 hover:text-white z-10"
            aria-label="Siguiente"
          >
            <ChevronRight className="h-10 w-10" />
          </button>
          <div className="absolute bottom-4 text-white/60 text-sm">
            {currentImg + 1} / {room.images.length}
          </div>
        </div>
      )}
    </>
  )
}

export function RoomsSection() {
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadRooms() {
      try {
        const data = await DB.getRooms()
        const mappedRooms: Room[] = (data || []).map((room: any) => ({
          id: room.id,
          name: room.name,
          description: room.description || "",
          price: room.price_per_night || 0,
          priceBreakfast: room.type === 'cabina' ? 'Consultar' : '15,000 - 18,000', // Legacy logic
          minGuests: room.min_guests || 1,
          maxGuests: room.max_guests || 2,
          size: room.type === 'cabina' ? '55 m2' : '25-31 m2', // Legacy logic
          images: Array.isArray(room.images) ? room.images : [],
          amenities: Array.isArray(room.amenities) ? room.amenities : [],
        }))
        setRooms(mappedRooms)
      } catch (err) {
        console.error("Error loading rooms:", err)
      } finally {
        setLoading(false)
      }
    }
    loadRooms()
  }, [])

  if (loading) {
    return (
      <section id="habitaciones" className="py-20 bg-background flex items-center justify-center min-h-[400px]">
        <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </section>
    )
  }

  return (
    <section id="habitaciones" className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <h2 className="font-[var(--font-playfair)] text-3xl md:text-4xl font-bold text-foreground mb-2">
          Habitaciones
        </h2>
        <div className="w-full h-px bg-border mb-10" />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      </div>
    </section>
  )
}
