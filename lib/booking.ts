import { CONFIG } from './config';

/**
 * Booking logic and price calculations (Ported from static JS version)
 */

export const Booking = {
    // Get current active reservations from session storage
    getActiveReservations() {
        if (typeof window === 'undefined') return [];
        const stored = sessionStorage.getItem('activeReservations');
        return stored ? JSON.parse(stored) : [];
    },

    // Add a reservation to active list
    addActiveReservation(reservation: any) {
        if (typeof window === 'undefined') return;
        const reservations = this.getActiveReservations();
        reservations.push(reservation);
        sessionStorage.setItem('activeReservations', JSON.stringify(reservations));
    },

    // Clear active reservations
    clearActiveReservations() {
        if (typeof window === 'undefined') return;
        sessionStorage.removeItem('activeReservations');
    },

    // Calculate price for a reservation
    calculatePrice(roomId: string, startDate: string, endDate: string, numPeople: number, includeBreakfast: boolean) {
        const room = (CONFIG.ROOMS as any)[roomId];
        if (!room) return null;

        const start = new Date(startDate);
        const end = new Date(endDate);
        const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

        if (nights <= 0) return null;

        let totalBaseCost = 0;
        let totalBreakfastCost = 0;

        // Configuration values
        const CABIN_FIXED_PRICE = 60000;
        const IVA_RATE = 0.13;

        for (let i = 0; i < nights; i++) {
            const currentDay = new Date(start);
            currentDay.setDate(start.getDate() + i);
            
            const month = currentDay.getMonth();
            const isHighSeason = CONFIG.PRICING.HIGH_SEASON_MONTHS.includes(month);
            const seasonKey = isHighSeason ? 'high' : 'low' as keyof typeof CONFIG.PRICING.SEASONAL_PRICES;
            const prices = CONFIG.PRICING.SEASONAL_PRICES[seasonKey];
            
            // Base room price
            if (room.type === 'cabina') {
                totalBaseCost += CABIN_FIXED_PRICE; // Fixed 60,000 per night for cabins
            } else {
                totalBaseCost += (prices.withoutBreakfast * numPeople); // Per person for rooms
            }

            // Breakfast cost per person per night
            if (includeBreakfast) {
                const breakfastExtra = prices.withBreakfast - prices.withoutBreakfast;
                totalBreakfastCost += (breakfastExtra * numPeople);
            }
        }

        const subtotal = totalBaseCost + totalBreakfastCost;
        const iva = Math.round(subtotal * IVA_RATE);
        const total = subtotal + iva;

        return {
            nights,
            subtotal,
            iva,
            total,
            breakdown: {
                roomName: room.name,
                numPeople: numPeople,
                includeBreakfast,
                baseCost: totalBaseCost,
                breakfastCost: totalBreakfastCost
            }
        };
    },

    // Check if dates are valid
    validateDates(startDate: string, endDate: string) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const start = new Date(startDate);
        const end = new Date(endDate);

        const errors = [];

        if (start < today) {
            errors.push('La fecha de llegada no puede ser anterior a hoy');
        }

        if (end <= start) {
            errors.push('La fecha de salida debe ser posterior a la fecha de llegada');
        }

        const minStay = 1;
        const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
        if (nights < minStay) {
            errors.push(`La estadía mínima es de ${minStay} noche(s)`);
        }

        return {
            valid: errors.length === 0,
            errors
        };
    },

    // Check if number of people is valid for room
    validatePeople(roomId: string, numPeople: number) {
        const room = (CONFIG.ROOMS as any)[roomId];
        if (!room) return { valid: false, error: 'Habitación no encontrada' };

        // For cabins, exact guest count is flexible up to maxPeople, 
        // pricing for room is fixed.
        if (room.type === 'cabina') {
            if (numPeople > room.maxPeople) {
                return {
                    valid: false,
                    error: `${room.name} tiene capacidad máxima de ${room.maxPeople} persona(s)`
                };
            }
            return { valid: true };
        }

        if (numPeople < room.minPeople) {
            return {
                valid: false,
                error: `${room.name} requiere mínimo ${room.minPeople} persona(s)`
            };
        }

        if (numPeople > room.maxPeople) {
            return {
                valid: false,
                error: `${room.name} tiene capacidad máxima de ${room.maxPeople} persona(s)`
            };
        }

        return { valid: true };
    },

    /**
     * Formatting Helpers
     */
    formatCurrency(amount: number) {
        return new Intl.NumberFormat('es-CR', {
            style: 'currency',
            currency: 'CRC',
            minimumFractionDigits: 0
        }).format(amount);
    },

    formatDate(dateString: string) {
        if (!dateString) return '';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Fecha invalida';
        
        return date.toLocaleDateString('es-CR', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }
};
