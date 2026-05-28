"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Lock, Eye, EyeOff, ArrowLeft, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"

export default function ResetPasswordPage() {
  const supabase = createClient()
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password || !confirm) {
      toast.error("Completa ambos campos")
      return
    }
    if (password !== confirm) {
      toast.error("Las contrasenas no coinciden")
      return
    }
    if (password.length < 6) {
      toast.error("La contrasena debe tener al menos 6 caracteres")
      return
    }
    setLoading(true)
    
    try {
      const { error } = await supabase.auth.updateUser({
        password: password
      })
      
      if (error) {
        toast.error(error.message)
      } else {
        setDone(true)
        toast.success("Contraseña actualizada exitosamente")
      }
    } catch (err: any) {
      toast.error("Hubo un error al actualizar tu contraseña")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:block lg:w-1/2 relative">
        <Image
          src="/images/gallery-5.jpg"
          alt="Villas Xyo"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <div className="text-center">
            <h1 className="font-[var(--font-playfair)] text-5xl font-bold text-white mb-4">
              Villas Xyo
            </h1>
            <p className="text-white/80 text-lg">Restablece tu contrasena</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-background">
        <div className="w-full max-w-md">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al inicio de sesion
          </Link>

          {!done ? (
            <>
              <h2 className="font-[var(--font-playfair)] text-3xl font-bold text-foreground mb-2">
                Nueva Contrasena
              </h2>
              <p className="text-muted-foreground mb-8">
                Ingresa tu nueva contrasena dos veces para confirmarla.
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="new-password">Nueva contrasena</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="new-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Minimo 6 caracteres"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label={showPassword ? "Ocultar" : "Mostrar"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="confirm-password">Confirmar contrasena</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="confirm-password"
                      type="password"
                      placeholder="Repite la contrasena"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {loading ? "Actualizando..." : "Actualizar Contrasena"}
                </Button>
              </form>
            </>
          ) : (
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 mb-6">
                <CheckCircle className="h-8 w-8 text-accent" />
              </div>
              <h2 className="font-[var(--font-playfair)] text-3xl font-bold text-foreground mb-2">
                Contrasena Actualizada
              </h2>
              <p className="text-muted-foreground mb-6">
                Tu contrasena ha sido actualizada exitosamente. Ya puedes iniciar sesion.
              </p>
              <Button
                onClick={() => router.push("/login")}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Ir a Iniciar Sesion
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
