"use client"

import { useAuth } from "@/context/auth-context"
import { isAdminEmail } from "@/lib/admin-db"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [authorized, setAuthorized] = useState(false)

  useEffect(() => {
    if (!loading) {
      if (!user || !isAdminEmail(user.email)) {
        router.replace("/")
      } else {
        setAuthorized(true)
      }
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-villa-dark flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-12 w-12 border-4 border-villa-gold border-t-transparent rounded-full animate-spin" />
          <p className="text-villa-warm/70 text-sm">Verificando acceso...</p>
        </div>
      </div>
    )
  }

  if (!authorized) {
    return null
  }

  return <>{children}</>
}
