"use client"

import { MapPin, Navigation, Phone, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/auth-context"
import { getWhatsAppUrl } from "@/lib/whatsapp"

export function LocationSection() {
  const { user } = useAuth()
  const waUrl = getWhatsAppUrl(user?.nombre)

  return (
    <section id="ubicacion" className="py-20 bg-secondary">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <h2 className="font-[var(--font-playfair)] text-3xl md:text-4xl font-bold text-foreground mb-2">
          Ubicacion
        </h2>
        <div className="w-full h-px bg-border mb-10" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Info */}
          <div className="flex flex-col gap-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Direccion</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Guanacaste, Costa Rica. Ubicado en una zona privilegiada cerca de las principales
                  playas y atracciones turisticas de la region.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Phone className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Telefono</h3>
                <p className="text-muted-foreground text-sm">+506 8869 0583</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <MessageCircle className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">WhatsApp</h3>
                <p className="text-muted-foreground text-sm mb-2">
                  Escribenos directamente por WhatsApp para consultas o reservaciones.
                </p>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="sm" className="gap-2">
                    <MessageCircle className="h-4 w-4" />
                    Enviar mensaje
                  </Button>
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mt-4">
              <a
                href="https://waze.com/ul?ll=10.2691106,-85.7687647&navigate=yes"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline" className="gap-2">
                  <Navigation className="h-4 w-4" />
                  Llegar con Waze
                </Button>
              </a>
              <a
                href="https://www.google.com/maps/place/VillasXyo/@10.2691106,-85.7687647,19z"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline" className="gap-2">
                  <MapPin className="h-4 w-4" />
                  Google Maps
                </Button>
              </a>
            </div>
          </div>

          {/* Google Map */}
          <div className="rounded-lg overflow-hidden border border-border shadow-sm h-[400px]">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1964.921374526019!2d-85.7694383!3d10.2691106!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8f9e3900618cdc85%3A0xa19df16a631274f2!2sVillasXyo!5e0!3m2!1ses-419!2scr!4v1710500000000!5m2!1ses-419!2scr"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Ubicacion de Villas Xyo en Google Maps"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
