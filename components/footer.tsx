"use client"

import Link from "next/link"
import { Phone, MessageCircle, MapPin } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import { getWhatsAppUrl } from "@/lib/whatsapp"

export function Footer() {
  const { user } = useAuth()
  const waUrl = getWhatsAppUrl(user?.nombre)

  return (
    <footer className="bg-foreground text-background py-12">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <h3 className="font-[var(--font-playfair)] text-2xl font-bold mb-3">Villas Xyo</h3>
            <p className="text-background/60 text-sm leading-relaxed">
              Tu refugio tropical en Guanacaste, Costa Rica. Disfruta de la playa, la naturaleza y la
              tranquilidad.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider text-background/80">
              Enlaces
            </h4>
            <nav className="flex flex-col gap-2">
              <Link href="/#habitaciones" className="text-background/60 text-sm hover:text-background transition-colors">
                Habitaciones
              </Link>
              <Link href="/#fotografias" className="text-background/60 text-sm hover:text-background transition-colors">
                Galeria
              </Link>
              <Link href="/#ubicacion" className="text-background/60 text-sm hover:text-background transition-colors">
                Ubicacion
              </Link>
              <Link href="/reservaciones" className="text-background/60 text-sm hover:text-background transition-colors">
                Reservaciones
              </Link>
            </nav>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider text-background/80">
              Contacto
            </h4>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-background/60 text-sm">
                <Phone className="h-4 w-4" />
                +506 8869 0583
              </div>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-background/60 text-sm hover:text-background transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <a
                href="https://www.google.com/maps/place/VillasXyo/@10.2691106,-85.7687647,19z"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-background/60 text-sm hover:text-background transition-colors"
              >
                <MapPin className="h-4 w-4" />
                Guanacaste, Costa Rica
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-background/10 mt-8 pt-8 text-center">
          <p className="text-background/40 text-xs">
            {new Date().getFullYear()} Villas Xyo. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}
