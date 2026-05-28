import type { Metadata } from "next"
import { Navbar } from "@/components/navbar"
import { TestComponent } from "@/components/test-component"

export const metadata: Metadata = {
  title: "Prueba - Villas Xyo",
  description: "Página de prueba para validar el flujo SDD",
}

export default function PruebaPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
          <TestComponent />
        </div>
      </main>
    </>
  )
}
