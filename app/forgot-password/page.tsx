"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Mail, ArrowLeft, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"

export default function ForgotPasswordPage() {
  const supabase = createClient()
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) {
      toast.error("Ingresa tu correo electronico")
      return
    }
    setLoading(true)
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      
      if (error) {
        toast.error(error.message)
      } else {
        setSent(true)
        toast.success("Correo de recuperación enviado")
      }
    } catch (err: any) {
      toast.error("Hubo un error al procesar tu solicitud")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:block lg:w-1/2 relative">
        <Image
          src="/images/gallery-3.jpg"
          alt="Villas Xyo"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <div className="text-center">
            <h1 className="font-[var(--font-playfair)] text-5xl font-bold text-white mb-4">
              Villas Xyo
            </h1>
            <p className="text-white/80 text-lg">Recupera tu acceso</p>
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

          {!sent ? (
            <>
              <h2 className="font-[var(--font-playfair)] text-3xl font-bold text-foreground mb-2">
                Recuperar Contrasena
              </h2>
              <p className="text-muted-foreground mb-8">
                Ingresa tu correo electronico y te enviaremos un enlace para restablecer tu contrasena.
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="email">Correo electronico</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="tu@correo.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {loading ? "Enviando..." : "Enviar enlace"}
                </Button>
              </form>
            </>
          ) : (
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 mb-6">
                <CheckCircle className="h-8 w-8 text-accent" />
              </div>
              <h2 className="font-[var(--font-playfair)] text-3xl font-bold text-foreground mb-2">
                Correo Enviado
              </h2>
              <p className="text-muted-foreground mb-6">
                Si el correo <strong className="text-foreground">{email}</strong> esta registrado, recibiras
                un enlace para restablecer tu contrasena.
              </p>
              <Link href="/login">
                <Button variant="outline">Volver al inicio de sesion</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
