"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { CalendarIcon, Users, Bed, UtensilsCrossed, Search } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { cn } from "@/lib/utils"
import { useAuth } from "@/context/auth-context"
import { DB } from "@/lib/db"

const rooms = [
  { id: "fd01b3e9-b545-4205-ac51-21ec73cc6cda", name: "Habitación 1", maxGuests: 2 },
  { id: "9db6493f-7178-4bd7-821e-da10d3fb9778", name: "Habitación 2", maxGuests: 3 },
  { id: "903fe293-57ea-4d89-b60f-c6b6c76e3a6b", name: "Cabaña", maxGuests: 6 },
]

export function BookingBar() {
  const router = useRouter()
  const { isLoggedIn } = useAuth()
  const [selectedRoom, setSelectedRoom] = useState("")
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  })
  const [guests, setGuests] = useState("1")
  const [breakfast, setBreakfast] = useState(false)
  const [bookedDates, setBookedDates] = useState<Date[]>([])

  useEffect(() => {
    if (selectedRoom) {
      DB.getReservedDates(selectedRoom)
        .then(dates => setBookedDates(dates))
        .catch(err => console.error("Error fetching reserved dates:", err))
    } else {
      setBookedDates([])
    }
  }, [selectedRoom])

  const selectedRoomData = rooms.find((r) => r.id === selectedRoom)

  const handleSearch = () => {
    if (!selectedRoom || !dateRange.from) return

    if (!isLoggedIn) {
      const reserveUrl = `/reservaciones?room=${selectedRoom}`
      router.push(`/login?redirect=${encodeURIComponent(reserveUrl)}`)
      return
    }

    const params = new URLSearchParams({
      room: selectedRoom,
      from: dateRange.from.toISOString(),
      to: dateRange.to ? dateRange.to.toISOString() : dateRange.from.toISOString(),
      guests: guests,
      breakfast: breakfast ? "true" : "false",
    })

    router.push(`/search?${params.toString()}`)
  }

  const SearchForm = (
    <div className="flex flex-col lg:flex-row items-stretch gap-0 w-full">
      {/* Room Selection */}
      <div className="flex-1 px-4 py-3 md:py-0 lg:border-r border-gray-200 text-left min-w-0 border-b lg:border-b-0">
        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 whitespace-nowrap">
          Selecciona la habitacion
        </label>
        <div className="flex items-center">
          <Bed className="h-5 w-5 text-gray-400 mr-2 flex-shrink-0" />
          <Select value={selectedRoom} onValueChange={setSelectedRoom}>
            <SelectTrigger className="h-auto p-0 border-none shadow-none focus:ring-0 text-sm font-semibold text-gray-900 bg-transparent">
              <SelectValue placeholder="Elegir habitacion" />
            </SelectTrigger>
            <SelectContent position="popper" side="top" className="z-[120]">
              {rooms.map((room) => (
                <SelectItem key={room.id} value={room.id} className="font-medium">
                  {room.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Date Range */}
      <div className="flex-1 px-4 py-3 md:py-0 lg:border-r border-gray-200 text-left min-w-0 border-b lg:border-b-0">
        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 whitespace-nowrap">
          Cuando vas? (Opcional)
        </label>
        <Popover>
          <PopoverTrigger asChild>
            <button className="flex items-center w-full text-left">
              <CalendarIcon className="h-5 w-5 text-gray-400 mr-2 flex-shrink-0" />
              <span className={cn("text-sm font-semibold truncate", !dateRange.from ? "text-gray-400" : "text-gray-900")}>
                {dateRange.from ? (
                  dateRange.to ? (
                    <>{format(dateRange.from, "dd MMM", { locale: es })} - {format(dateRange.to, "dd MMM", { locale: es })}</>
                  ) : (format(dateRange.from, "dd MMM yyyy", { locale: es }))
                ) : ("Selecciona las fechas")}
              </span>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 z-[120]" align="start" side="top">
            <Calendar
              mode="range"
              selected={dateRange}
              onSelect={(range) => setDateRange({ from: range?.from, to: range?.to })}
              numberOfMonths={2}
              disabled={(date) => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                
                // Disable past dates
                if (date < today) return true;
                
                // Disable booked dates
                return bookedDates.some(bookedDate => 
                  bookedDate.getDate() === date.getDate() &&
                  bookedDate.getMonth() === date.getMonth() &&
                  bookedDate.getFullYear() === date.getFullYear()
                );
              }}
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Guests */}
      <div className="flex-1 px-4 py-3 md:py-0 lg:border-r border-gray-200 text-left min-w-0 border-b lg:border-b-0">
        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 whitespace-nowrap">
          Con quien vas?
        </label>
        <div className="flex items-center">
          <Users className="h-5 w-5 text-gray-400 mr-2 flex-shrink-0" />
          <Select value={guests} onValueChange={setGuests}>
            <SelectTrigger className="h-auto p-0 border-none shadow-none focus:ring-0 text-sm font-semibold text-gray-900 bg-transparent">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" side="top" className="z-[130]">
              {Array.from(
                { length: selectedRoomData ? selectedRoomData.maxGuests : 6 },
                (_, i) => i + 1
              ).map((n) => (
                <SelectItem key={n} value={String(n)} className="font-medium">
                  {n} {n === 1 ? "persona" : "personas"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Breakfast */}
      <div className="flex-1 px-4 py-3 md:py-0 lg:border-r border-gray-200 text-left min-w-0 flex flex-col justify-center border-b lg:border-b-0">
        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 whitespace-nowrap">
          Deseas desayuno?
        </label>
        <div className="flex items-center gap-2">
          <Checkbox
            id="breakfast-booking"
            checked={breakfast}
            onCheckedChange={(c) => setBreakfast(c === true)}
            className="h-4 w-4 rounded border-gray-300"
          />
          <label htmlFor="breakfast-booking" className="text-sm font-semibold text-gray-900 cursor-pointer flex items-center whitespace-nowrap">
            <UtensilsCrossed className="h-4 w-4 text-gray-400 mr-1" />
            Incluir desayuno
          </label>
        </div>
      </div>

      {/* Search Button */}
      <div className="p-3 lg:p-0 lg:pl-4 flex items-center">
        <Button
          onClick={handleSearch}
          className="w-full lg:w-auto h-12 lg:h-[52px] bg-[#B92B2B] hover:bg-[#A12525] text-white px-8 rounded-lg font-semibold tracking-wide transition-colors"
        >
          <Search className="h-4 w-4 mr-2" />
          Buscar
        </Button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop View: Clean inline bar */}
      <div className="hidden md:block">
        {SearchForm}
      </div>

      {/* Mobile View: Compact trigger that opens a Drawer */}
      <div className="md:hidden">
        <Drawer>
          <DrawerTrigger asChild>
            <button className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 flex items-center justify-between active:scale-[0.98] transition-transform">
              <div className="flex items-center gap-3 px-1 overflow-hidden">
                <Search className="h-5 w-5 text-gray-500 flex-shrink-0" />
                <div className="flex flex-col text-left truncate">
                  <span className="text-sm font-semibold text-gray-900 truncate">
                    {selectedRoomData ? selectedRoomData.name : "¿A dónde vamos?"}
                  </span>
                  <span className="text-[11px] font-medium text-gray-500 truncate mt-0.5">
                    {dateRange.from ? format(dateRange.from, "dd MMM", { locale: es }) : "Fechas"} 
                    <span className="mx-1">•</span> 
                    {guests} {guests === "1" ? "persona" : "personas"}
                  </span>
                </div>
              </div>
            </button>
          </DrawerTrigger>
          <DrawerContent className="px-4 pb-8 pt-2 rounded-t-3xl bg-white border-t-0 shadow-2xl">
            <DrawerHeader className="text-left px-1 pb-4">
              <DrawerTitle className="text-2xl font-serif font-bold text-gray-900">Tu búsqueda</DrawerTitle>
              <DrawerDescription className="text-gray-500 font-medium">Completa los detalles de tu reservación.</DrawerDescription>
            </DrawerHeader>
            <div className="bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden mb-4">
              {SearchForm}
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </>
  )
}
