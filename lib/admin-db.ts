import { createClient as createSupabaseClient } from './supabase/client'

export const ADMIN_EMAIL = 'XiomaCarlos@VillasXyo.com'

export function isAdminEmail(email: string | undefined | null): boolean {
  return email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
}

// Helper to get client (ensures SSR safety)
const getClient = () => createSupabaseClient()

export const AdminDB = {
  // ─── Reservations ───────────────────────────────────────────────
  async getAllReservations() {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('reservations')
      .select(`*, rooms (id, name)`)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async getReservationById(id: string) {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('reservations')
      .select(`*, rooms (*)`)
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  async cancelReservation(id: string) {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('reservations')
      .update({ status: 'cancelled' })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async deleteReservation(id: string) {
    const supabase = getClient()
    const { error } = await supabase
      .from('reservations')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  // ─── Users ──────────────────────────────────────────────────────
  async getAllUsers() {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async getUserReservations(email: string) {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('reservations')
      .select(`*, rooms (id, name)`)
      .eq('guest_email', email)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async deleteUser(userId: string) {
    const supabase = getClient()
    // Delete profile (cascading should handle related data)
    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', userId)
    if (error) throw error
  },

  // ─── Revenue / Stats ───────────────────────────────────────────
  async getStats() {
    const supabase = getClient()
    const [reservations, users] = await Promise.all([
      supabase.from('reservations').select('*'),
      supabase.from('profiles').select('id', { count: 'exact' }),
    ])

    const allRes = reservations.data || []
    const confirmed = allRes.filter(r => r.status === 'confirmed')
    const totalRevenue = confirmed.reduce((sum, r) => sum + (r.total_price || 0), 0)

    const now = new Date()
    const thisMonth = confirmed.filter(r => {
      const d = new Date(r.created_at)
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })
    const monthRevenue = thisMonth.reduce((sum, r) => sum + (r.total_price || 0), 0)

    return {
      totalReservations: allRes.length,
      confirmedReservations: confirmed.length,
      cancelledReservations: allRes.filter(r => r.status === 'cancelled').length,
      totalUsers: users.count || 0,
      totalRevenue,
      monthRevenue,
    }
  },

  async getMonthlyRevenue() {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('reservations')
      .select('created_at, total_price, status')
      .eq('status', 'confirmed')
      .order('created_at', { ascending: true })
    if (error) throw error

    const monthly: Record<string, number> = {}
    ;(data || []).forEach(r => {
      const d = new Date(r.created_at)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      monthly[key] = (monthly[key] || 0) + (r.total_price || 0)
    })

    return Object.entries(monthly).map(([month, revenue]) => ({ month, revenue }))
  },

  async getUpcomingCheckins(days: number = 7) {
    const supabase = getClient()
    const now = new Date()
    const future = new Date(now)
    future.setDate(future.getDate() + days)

    const { data, error } = await supabase
      .from('reservations')
      .select(`*, rooms (id, name)`)
      .eq('status', 'confirmed')
      .gte('check_in', now.toISOString().split('T')[0])
      .lte('check_in', future.toISOString().split('T')[0])
      .order('check_in', { ascending: true })
    if (error) throw error
    return data
  },

  // ─── Rooms ──────────────────────────────────────────────────────
  async getAllRooms() {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .order('name', { ascending: true })
    if (error) throw error
    return data
  },

  async updateRoom(id: string, updates: Record<string, any>) {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('rooms')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  // ─── Storage ────────────────────────────────────────────────────
  async uploadImage(file: File, path: string) {
    const supabase = getClient()
    const { data, error } = await supabase.storage
      .from('site-images')
      .upload(path, file, { upsert: true })
    if (error) throw error
    const { data: urlData } = supabase.storage
      .from('site-images')
      .getPublicUrl(data.path)
    return urlData.publicUrl
  },

  async deleteImage(path: string) {
    const supabase = getClient()
    const { error } = await supabase.storage
      .from('site-images')
      .remove([path])
    if (error) throw error
  },

  async listImages(folder: string = '') {
    const supabase = getClient()
    const { data, error } = await supabase.storage
      .from('site-images')
      .list(folder, { limit: 100 })
    if (error) throw error
    return (data || []).map(f => ({
      name: f.name,
      url: supabase.storage.from('site-images').getPublicUrl(`${folder}/${f.name}`).data.publicUrl,
    }))
  },
}
