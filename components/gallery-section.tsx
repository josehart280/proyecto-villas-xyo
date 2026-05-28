"use client"

import { useState } from "react"
import Image from "next/image"
import { X, ChevronLeft, ChevronRight } from "lucide-react"

const galleryImages = [
  { src: "/images/gallery-1.jpg", alt: "Piscina tropical" },
  { src: "/images/gallery-2.jpg", alt: "Jardin tropical" },
  { src: "/images/gallery-3.jpg", alt: "Atardecer en la terraza" },
  { src: "/images/gallery-4.jpg", alt: "Area de comedor" },
  { src: "/images/gallery-5.jpg", alt: "Playa cercana" },
  { src: "/images/gallery-6.jpg", alt: "Banho de lujo" },
  { src: "/images/habitacion-1.jpg", alt: "Habitacion Estandar" },
  { src: "/images/habitacion-2.jpg", alt: "Habitacion Triple" },
  { src: "/images/cabina.jpg", alt: "Cabina Familiar" },
  { src: "/images/hero.jpg", alt: "Vista general de la villa" },
]

export function GallerySection() {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showAll, setShowAll] = useState(false)

  const displayImages = showAll ? galleryImages : galleryImages.slice(0, 6)

  const openLightbox = (index: number) => {
    setCurrentIndex(index)
    setLightboxOpen(true)
  }

  const closeLightbox = () => setLightboxOpen(false)

  const goNext = () => setCurrentIndex((prev) => (prev + 1) % galleryImages.length)
  const goPrev = () => setCurrentIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)

  return (
    <section id="fotografias" className="py-20 bg-secondary">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <h2 className="font-[var(--font-playfair)] text-3xl md:text-4xl font-bold text-foreground mb-10 text-center">
          Fotografias
        </h2>

        {/* Collage Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-1">
          {displayImages.map((img, i) => (
            <button
              key={img.src}
              onClick={() => openLightbox(i)}
              className="relative aspect-square overflow-hidden group cursor-pointer"
              aria-label={`Ver foto: ${img.alt}`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-110"
                sizes="(max-width: 768px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
            </button>
          ))}
        </div>

        {!showAll && (
          <div className="text-center mt-8">
            <button
              onClick={() => setShowAll(true)}
              className="text-primary font-medium hover:underline text-sm"
            >
              Ver todas las fotos ({galleryImages.length})
            </button>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Visor de fotos"
        >
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 text-white/80 hover:text-white z-10"
            aria-label="Cerrar"
          >
            <X className="h-8 w-8" />
          </button>

          <button
            onClick={goPrev}
            className="absolute left-4 text-white/80 hover:text-white z-10"
            aria-label="Anterior"
          >
            <ChevronLeft className="h-10 w-10" />
          </button>

          <div className="relative w-full max-w-4xl aspect-video mx-12">
            <Image
              src={galleryImages[currentIndex].src}
              alt={galleryImages[currentIndex].alt}
              fill
              className="object-contain"
            />
          </div>

          <button
            onClick={goNext}
            className="absolute right-4 text-white/80 hover:text-white z-10"
            aria-label="Siguiente"
          >
            <ChevronRight className="h-10 w-10" />
          </button>

          <div className="absolute bottom-4 left-0 right-0 text-center text-white/60 text-sm">
            {currentIndex + 1} / {galleryImages.length}
          </div>
        </div>
      )}
    </section>
  )
}
