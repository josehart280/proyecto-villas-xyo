"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Mail, Lock, Eye, EyeOff, User, ArrowLeft, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { useAuth } from "@/context/auth-context"
import { EmailService } from "@/lib/email"

type Mode = "login" | "register" | "verify"

export default function LoginPage() {
  const router = useRouter()
  const { signIn, signUp, isLoggedIn, user } = useAuth()
  const [mode, setMode] = useState<Mode>("login")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  // Login state
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")

  // Register state
  const [regName, setRegName] = useState("")
  const [regEmail, setRegEmail] = useState("")
  const [regPassword, setRegPassword] = useState("")
  const [regConfirm, setRegConfirm] = useState("")

  // Verification state
  const [verificationCode, setVerificationCode] = useState("")

  // Redirect if already logged in
  useEffect(() => {
    if (isLoggedIn && user) {
      const ADMIN_EMAIL = 'XiomaCarlos@VillasXyo.com'
      const isSpecificAdmin = user?.email === ADMIN_EMAIL

      if (isSpecificAdmin) {
        router.replace("/admin")
      } else {
        const redirectTo = new URLSearchParams(window.location.search).get("redirect") || "/perfil"
        router.replace(redirectTo)
      }
    }
  }, [isLoggedIn, user, router])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!loginEmail || !loginPassword) {
      toast.error("Por favor completa todos los campos")
      return
    }
    setLoading(true)

    try {
      const { error } = await signIn(loginEmail, loginPassword)
      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          toast.error("Credenciales inválidas. Revisa tu correo y contraseña.")
        } else {
          toast.error(error.message)
        }
      } else {
        toast.success("Inicio de sesión exitoso")
      }
    } catch (err) {
      toast.error("Ocurrió un error inesperado al iniciar sesión")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!regName || !regEmail || !regPassword || !regConfirm) {
      toast.error("Por favor completa todos los campos")
      return
    }
    if (regPassword !== regConfirm) {
      toast.error("Las contraseñas no coinciden")
      return
    }
    if (regPassword.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres")
      return
    }
    setLoading(true)

    try {
      const { error } = await signUp(regEmail, regPassword, regName)
      if (error) {
        toast.error(error.message)
      } else {
        toast.success("Te enviamos un código de verificación por correo.")
        setMode("verify")
      }
    } catch (err) {
      toast.error("Error al crear la cuenta")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }


  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!verificationCode) {
      toast.error("Ingresa el código de 6 dígitos")
      return
    }

    setLoading(true)
    try {
      const result = EmailService.verifyCode(regEmail, verificationCode)
      if (result.valid) {
        toast.success("Cuenta verificada con éxito")
        
        // Now sign in automatically
        const { error } = await signIn(regEmail, regPassword)
        if (error) {
          toast.info("Cuenta creada. Por favor inicia sesión.")
          setLoginEmail(regEmail)
          setMode("login")
        } else {
          // Success! Redirect handled by useEffect
        }
      } else {
        toast.error(result.error || "Código inválido")
      }
    } catch (err) {
      toast.error("Error al verificar el código")
    } finally {
      setLoading(false)
    }
  }


  return (
    <div className="min-h-screen flex">
      {/* Left - Image */}
      <div className="hidden lg:block lg:w-1/2 relative">
        <Image
          src="/images/hero.jpg"
          alt="Villas Xyo"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <div className="text-center">
            <h1 className="font-[var(--font-playfair)] text-5xl font-bold text-white mb-4">
              Villas Xyo
            </h1>
            <p className="text-white/80 text-lg">Guanacaste, Costa Rica</p>
          </div>
        </div>
      </div>

      {/* Right - Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-background">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al inicio
          </Link>

          {mode === "login" && (
            <>
              <h2 className="font-[var(--font-playfair)] text-3xl font-bold text-foreground mb-2">
                Iniciar Sesión
              </h2>
              <p className="text-muted-foreground mb-8">
                Ingresa tus datos para acceder a tu cuenta
              </p>

              <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="login-email">Correo electrónico</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="tu@correo.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="login-password">Contraseña</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Tu contraseña"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <Link
                    href="/forgot-password"
                    className="text-sm text-primary hover:underline"
                  >
                    Olvidé mi contraseña
                  </Link>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {loading ? "Ingresando..." : "Iniciar Sesión"}
                </Button>
              </form>


              <p className="text-center text-sm text-muted-foreground mt-6">
                {"¿No tienes una cuenta? "}
                <button
                  onClick={() => setMode("register")}
                  className="text-primary font-medium hover:underline"
                >
                  Regístrate aquí
                </button>
              </p>
            </>
          )}

          {mode === "register" && (
            <>
              <h2 className="font-[var(--font-playfair)] text-3xl font-bold text-foreground mb-2">
                Crear Cuenta
              </h2>
              <p className="text-muted-foreground mb-8">
                Regístrate para reservar en Villas Xyo
              </p>

              <form onSubmit={handleRegister} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="reg-name">Nombre completo</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="reg-name"
                      type="text"
                      placeholder="Tu nombre"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="reg-email">Correo electrónico</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="reg-email"
                      type="email"
                      placeholder="tu@correo.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="reg-password">Contraseña</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Mínimo 6 caracteres"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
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
                  <Label htmlFor="reg-confirm">Confirmar contraseña</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="reg-confirm"
                      type="password"
                      placeholder="Repite la contraseña"
                      value={regConfirm}
                      onChange={(e) => setRegConfirm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {loading ? "Registrando..." : "Crear Cuenta"}
                </Button>
              </form>


              <p className="text-center text-sm text-muted-foreground mt-6">
                {"¿Ya tienes una cuenta? "}
                <button
                  onClick={() => setMode("login")}
                  className="text-primary font-medium hover:underline"
                >
                  Inicia sesión
                </button>
              </p>
            </>
          )}

          {mode === "verify" && (
            <>
              <h2 className="font-[var(--font-playfair)] text-3xl font-bold text-foreground mb-2">
                Verificar Correo
              </h2>
              <p className="text-muted-foreground mb-8">
                Ingresa el código que enviamos a <strong className="text-foreground">{regEmail}</strong>
              </p>

              <form onSubmit={handleVerify} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="verify-code">Código de verificación</Label>
                  <Input
                    id="verify-code"
                    type="text"
                    placeholder="Ingresa el código"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    className="text-center text-lg tracking-widest"
                    maxLength={6}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {loading ? "Verificando..." : "Verificar"}
                </Button>
              </form>

              <p className="text-center text-sm text-muted-foreground mt-6">
                <button
                  onClick={() => setMode("register")}
                  className="text-primary font-medium hover:underline"
                >
                  Volver al registro
                </button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
