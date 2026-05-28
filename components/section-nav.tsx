"use client"

import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"

const sections = [
  { id: "info", label: "Informacion del hotel" },
  { id: "fotografias", label: "Fotografias" },
  { id: "habitaciones", label: "Habitaciones" },
  { id: "ubicacion", label: "Ubicacion" },
]

export function SectionNav() {
  const [active, setActive] = useState("info")
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      const heroHeight = window.innerHeight
      setVisible(window.scrollY > heroHeight - 100)

      for (const section of sections) {
        const el = document.getElementById(section.id)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= 150 && rect.bottom > 150) {
            setActive(section.id)
            break
          }
        }
      }
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  if (!visible) return null

  return (
    <div className="fixed top-[57px] left-0 right-0 z-40 bg-card/95 backdrop-blur-sm border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <nav className="flex items-center gap-8 overflow-x-auto" aria-label="Navegacion de secciones">
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              onClick={(e) => {
                e.preventDefault()
                setActive(section.id)
                document.getElementById(section.id)?.scrollIntoView({ behavior: "smooth" })
              }}
              className={cn(
                "py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors",
                active === section.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
              )}
            >
              {section.label}
            </a>
          ))}
        </nav>
      </div>
    </div>
  )
}
