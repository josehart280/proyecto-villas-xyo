"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { Menu, X, ChevronDown, User, Bed, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useAuth } from "@/context/auth-context"
import { getWhatsAppUrl } from "@/lib/whatsapp"
import { useRouter } from "next/navigation"

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isLoggedIn, logout, user, loading } = useAuth()
  const router = useRouter()
  const waUrl = getWhatsAppUrl(user?.nombre)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50 h-16">
      <div className="max-w-7xl mx-auto h-full flex items-center justify-between px-4 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="font-serif text-2xl font-bold tracking-tight text-foreground">
            Villas Xyo
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary transition-colors group">
                Reservar
                <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 p-2 rounded-xl">
              <DropdownMenuItem asChild className="p-0">
                <Link href={isLoggedIn ? "/reservaciones?room=903fe293-57ea-4d89-b60f-c6b6c76e3a6b" : "/login"} className="flex items-center p-3 cursor-pointer hover:bg-gray-50 rounded-lg">
                  <div className="bg-teal-50 p-2 rounded-lg mr-3">
                    <Bed className="h-5 w-5 text-teal-700" />
                  </div>
                  <div>
                    <span className="block font-bold text-sm text-gray-900">Habitación Estándar</span>
                    <span className="text-[10px] text-gray-500">Acogedora y privada</span>
                  </div>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="p-0">
                <Link href={isLoggedIn ? "/reservaciones?room=9db6493f-7178-4bd7-821e-da10d3fb9778" : "/login"} className="flex items-center p-3 cursor-pointer hover:bg-gray-50 rounded-lg">
                  <div className="bg-teal-50 p-2 rounded-lg mr-3">
                    <Bed className="h-5 w-5 text-teal-700" />
                  </div>
                  <div>
                    <span className="block font-bold text-sm text-gray-900">Habitación para 3</span>
                    <span className="text-[10px] text-gray-500">Espaciosa con gran vista</span>
                  </div>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="p-0">
                <Link href={isLoggedIn ? "/reservaciones?room=fd01b3e9-b545-4205-ac51-21ec73cc6cda" : "/login"} className="flex items-center p-3 cursor-pointer hover:bg-gray-50 rounded-lg">
                  <div className="bg-red-50 p-2 rounded-lg mr-3">
                    <Home className="h-5 w-5 text-red-700" />
                  </div>
                  <div>
                    <span className="block font-bold text-sm text-gray-900">Cabaña 6 Personas</span>
                    <span className="text-[10px] text-gray-500">Privacidad total bajo el sol</span>
                  </div>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link
            href="/#fotografias"
            className="text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            Galeria
          </Link>


          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            Contáctenos
          </a>

          {/* Auth state - no longer wrapped in mounted to avoid flash */}
          <>
            {!loading && !isLoggedIn ? (
                <Link href="/login">
                  <Button variant="outline" size="sm" className="gap-2">
                    <User className="h-4 w-4" />
                    Iniciar Sesion
                  </Button>
                </Link>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center outline-none ring-offset-background transition-all hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-full">
                      <Avatar className="h-10 w-10 border-2 border-teal-50 shadow-sm">
                        <AvatarImage src={user?.foto_url} alt={user?.nombre} className="object-cover" />
                        <AvatarFallback className="bg-teal-50 text-teal-700 font-bold text-sm uppercase">
                          {user?.nombre?.charAt(0) || "U"}
                        </AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl mt-2">
                    <div className="px-3 py-2 border-b border-gray-50 mb-1">
                      <p className="text-sm font-bold text-gray-900 truncate">{user?.nombre}</p>
                      <p className="text-[10px] text-gray-500 truncate">{user?.email}</p>
                    </div>
                    <DropdownMenuItem asChild>
                      <Link href="/perfil" className="flex items-center p-2 cursor-pointer hover:bg-gray-50 rounded-lg">
                        <User className="h-4 w-4 mr-2 text-teal-700" />
                        <span className="text-sm font-medium">Mi Perfil</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={async () => {
                        await logout()
                        router.push("/")
                      }}
                      className="flex items-center p-2 cursor-pointer hover:bg-red-50 text-red-600 rounded-lg focus:text-red-600"
                    >
                      <X className="h-4 w-4 mr-2" />
                      <span className="text-sm font-medium">Cerrar Sesión</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
          </>
        </div>

        {/* Mobile Menu Toggle (Sheet component) */}
        {mounted && (
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button className="md:hidden text-gray-900 p-2 -mr-2">
                <Menu className="h-6 w-6" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[340px] p-6 flex flex-col gap-6 bg-white border-l border-gray-100 z-[100]">
              <SheetHeader className="text-left border-b border-gray-100 pb-4">
                <SheetTitle className="text-xl font-bold font-serif text-gray-900">Menú</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-5 mt-2 overflow-y-auto">
                {/* Links */}
                <Link href="/reservaciones" className="text-lg font-bold text-gray-900 flex items-center" onClick={() => setMobileOpen(false)}>
                  Reservar
                </Link>
                <Link href="/#fotografias" className="text-lg font-bold text-gray-900 flex items-center" onClick={() => setMobileOpen(false)}>
                  Galería
                </Link>
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className="text-lg font-bold text-gray-900 flex items-center" onClick={() => setMobileOpen(false)}>
                  Contacto
                </a>
                
                <div className="pt-4 border-t border-gray-100 mt-2">
                  {!isLoggedIn ? (
                    <Link href="/login" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" className="w-full justify-start text-base h-12">
                        <User className="mr-2 h-5 w-5" />
                        Iniciar Sesión
                      </Button>
                    </Link>
                  ) : (
                    <div className="flex flex-col gap-4">
                      <Link href="/perfil" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 border border-transparent transition-colors" onClick={() => setMobileOpen(false)}>
                        <Avatar className="h-12 w-12 border-2 border-teal-50">
                          <AvatarImage src={user?.foto_url} alt={user?.nombre} />
                          <AvatarFallback className="bg-teal-50 text-teal-700 font-bold uppercase text-lg">
                            {user?.nombre?.charAt(0) || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-base font-bold text-gray-900">{user?.nombre}</p>
                          <p className="text-sm text-gray-500">Ver Perfil</p>
                        </div>
                      </Link>
                      <button
                        onClick={async () => {
                          await logout()
                          router.push("/")
                          setMobileOpen(false)
                        }}
                        className="w-full text-left p-3 text-base font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        Cerrar Sesión
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        )}
      </div>
    </nav>
  )
}
