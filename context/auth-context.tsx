"use client"

import { createContext, useContext, useState, useCallback, useEffect } from "react"
import type { ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"
import { User } from "@supabase/supabase-js"
import { EmailService } from "@/lib/email"

interface UserProfile {
  id: string
  nombre: string
  email: string
  foto_url?: string
}

interface AuthContextValue {
  user: UserProfile | null
  supabaseUser: User | null
  isLoggedIn: boolean
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (email: string, password: string, nombre: string) => Promise<{ error: any }>
  updateProfile: (data: Partial<UserProfile>) => Promise<{ error: any }>
  logout: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      
      if (data) {
        setProfile(data)
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    }
  }, [supabase])

  const refreshProfile = useCallback(async () => {
    if (supabaseUser) {
      await fetchProfile(supabaseUser.id)
    }
  }, [supabaseUser, fetchProfile])

  useEffect(() => {
    // Ensure EmailService is initialized
    EmailService.init()

    const initialize = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setSupabaseUser(session?.user ?? null)
      if (session?.user) {
        await fetchProfile(session.user.id)
      }
      setLoading(false)
    }

    initialize()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSupabaseUser(session?.user ?? null)
      if (session?.user) {
        await fetchProfile(session.user.id)
      } else {
        setProfile(null)
      }
      setLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase, fetchProfile])

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    setSupabaseUser(null)
    setProfile(null)
  }, [supabase])

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { error }
  }, [supabase])


  const signUp = useCallback(async (email: string, password: string, nombre: string) => {
    // 1. Supabase SignUp
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          nombre: nombre,
        }
      }
    })

    if (error) return { error }

    // 2. Clear previous profile state if any
    setProfile(null)

    // 3. Send Verification Code via EmailJS
    const emailResult = await EmailService.sendVerificationCode(email)
    
    if (!emailResult.success) {
      return { error: new Error(emailResult.error) }
    }

    return { error: null }
  }, [supabase])

  const updateProfile = useCallback(async (data: Partial<UserProfile>) => {
    if (!supabaseUser) return { error: new Error("No user logged in") }

    const { error } = await supabase
      .from('profiles')
      .update(data)
      .eq('id', supabaseUser.id)

    if (!error) {
      setProfile(prev => prev ? { ...prev, ...data } : null)
    }

    return { error }
  }, [supabase, supabaseUser])

  return (
    <AuthContext.Provider
      value={{
        user: profile,
        supabaseUser,
        isLoggedIn: !!supabaseUser,
        loading,
        signIn,
        signUp,
        updateProfile,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
