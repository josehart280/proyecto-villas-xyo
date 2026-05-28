import { createClient } from './supabase/client';

/**
 * Database operations service ported from static version
 */
const supabase = createClient();

export const DB = {
    // Rooms
    async getRooms() {
        const { data, error } = await supabase
            .from('rooms')
            .select('*');
        if (error) throw error;
        return data;
    },

    async getRoomById(roomId: string) {
        const { data, error } = await supabase
            .from('rooms')
            .select('*')
            .eq('id', roomId)
            .single();
        if (error) throw error;
        return data;
    },

    // Reservations
    async getReservationsByEmail(email: string) {
        const { data, error } = await supabase
            .from('reservations')
            .select(`
                *,
                rooms (*)
            `)
            .eq('guest_email', email)
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },

    async createReservation(reservationData: any) {
        const { data, error } = await supabase
            .from('reservations')
            .insert([reservationData])
            .select()
            .single();
        if (error) throw error;
        return data;
    },

    // Availability
    async checkAvailability(roomId: string, startDate: string, endDate: string) {
        const { data, error } = await supabase
            .rpc('check_room_availability', {
                p_room_id: roomId,
                p_start_date: startDate,
                p_end_date: endDate
            });
        if (error) throw error;
        return data;
    },

    async getReservedDates(roomId: string) {
        const { data, error } = await supabase
            .rpc('get_room_booked_dates', { p_room_id: roomId });
        if (error) throw error;

        const bookedDates: Date[] = [];
        data.forEach((res: { check_in: string; check_out: string }) => {
            const start = new Date(res.check_in + 'T00:00:00');
            const end = new Date(res.check_out + 'T00:00:00');
            const current = new Date(start);
            
            while (current < end) {
                bookedDates.push(new Date(current));
                current.setDate(current.getDate() + 1);
            }
        });
        return bookedDates;
    },

    // Reviews
    async getReviews() {
        const { data, error } = await supabase
            .from('reviews')
            .select(`
                *,
                profiles (nombre, foto_url)
            `)
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },

    // Profiles
    async getProfile(userId: string) {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();
        if (error) throw error;
        return data;
    },

    async updateProfile(userId: string, profileData: any) {
        const { data, error } = await supabase
            .from('profiles')
            .update(profileData)
            .eq('id', userId)
            .select()
            .single();
        if (error) throw error;
        return data;
    },

    // Reviews
    async createReview(reviewData: any) {
        const { data, error } = await supabase
            .from('reviews')
            .insert([reviewData])
            .select()
            .single();
        if (error) throw error;
        return data;
    }
};
