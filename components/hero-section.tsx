"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { BookingBar } from "@/components/booking-bar"
import { createClient } from "@/lib/supabase/client"

export function HeroSection() {
  const [heroImage, setHeroImage] = useState("/images/hero.jpg")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadHero() {
      const supabase = createClient()
      try {
        const { data, error } = await supabase.storage
          .from('site-images')
          .list('hero', { limit: 1, sortBy: { column: 'created_at', order: 'desc' } })
        
        if (data && data.length > 0) {
          const { data: urlData } = supabase.storage
            .from('site-images')
            .getPublicUrl(`hero/${data[0].name}`)
          setHeroImage(urlData.publicUrl)
        }
      } catch (err) {
        console.error("Error loading hero image:", err)
      } finally {
        setLoading(false)
      }
    }
    loadHero()
  }, [])

  return (
    <section id="inicio" className="relative overflow-hidden mb-12 md:mb-16">
      {/* Hero Image Area */}
      <div className="relative h-[85vh] md:h-[90vh] flex flex-col justify-center">
        <div className="absolute inset-0 z-0">
          <Image
            src={heroImage}
            alt="Villas Xyo - Vista panorámica"
            fill
            className="object-cover animate-ken-burns"
            priority
            unoptimized={heroImage.startsWith('http')}
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 lg:px-8 text-center pb-24 md:pb-20">
          <span
            className="uppercase tracking-[0.3em] text-sm md:text-base font-medium text-white/80 mb-6 block opacity-0 animate-fade-in-up"
            style={{ animationDelay: "0.2s" }}
          >
            Guanacaste, Costa Rica
          </span>
          <h1
            className="font-serif italic text-6xl md:text-[8rem] font-bold text-white mb-8 tracking-tight drop-shadow-2xl opacity-0 animate-fade-in-up"
            style={{ animationDelay: "0.5s" }}
          >
            Villas Xyo
          </h1>
          <div
            className="max-w-4xl mx-auto opacity-0 animate-fade-in-up"
            style={{ animationDelay: "0.8s" }}
          >
            <p className="text-lg md:text-[22px] leading-relaxed text-white/90 font-normal drop-shadow-md text-balance">
              Tu refugio tropical en la costa de Guanacaste. Vive la experiencia de unas vacaciones inolvidables rodeado de naturaleza, playa y tranquilidad.
            </p>
          </div>
        </div>

        {/* Booking Bar - Positioned slightly above the bottom to ensure visibility */}
        <div className="absolute bottom-8 left-0 right-0 z-20">
          <div className="max-w-6xl mx-auto px-4 lg:px-8">
            <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 px-4 md:px-6 py-4 md:py-5">
              <BookingBar />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
