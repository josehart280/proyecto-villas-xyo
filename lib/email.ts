import emailjs from '@emailjs/browser';
import { CONFIG } from './config';
import { Booking } from './booking';

/**
 * Email Service using EmailJS (Ported to Next.js)
 * 
 * Cuenta 1 (ricardozp.0186@gmail.com): OTP, Reserva, Bienvenida
 * Cuenta 2 (cancionesxd.0186@gmail.com): Sin plantillas aún (backup)
 */

export const EMAIL_JS_CONFIG = {
    PRIMARY: {
        PUBLIC_KEY: 'L4rP5KGfJoZhDvqOu',
        SERVICE_ID: 'service_liav04l',
    },
    SECONDARY: {
        PUBLIC_KEY: 'c66t92OLxGqViC-VK',
        SERVICE_ID: 'service_ftz5xvk',
    },
    TEMPLATES: {
        // All currently on Account 1 (PRIMARY)
        VERIFICATION_CODE: 'template_xbc0hpb',       // One-Time Password
        RESERVATION_CONFIRMED: 'template_reserva',    // Reservation Confirmation
        WELCOME: 'template_eajaz1f',                  // Welcome
        // No password reset template exists yet
        PASSWORD_RESET: 'template_recuperacion',       // TODO: Create this template
    }
};

// All templates are on PRIMARY for now since SECONDARY has no templates.
// When templates are created on SECONDARY, update this map.
const TEMPLATE_CONFIG_MAP: Record<string, 'PRIMARY' | 'SECONDARY'> = {
    [EMAIL_JS_CONFIG.TEMPLATES.VERIFICATION_CODE]: 'PRIMARY',
    [EMAIL_JS_CONFIG.TEMPLATES.RESERVATION_CONFIRMED]: 'PRIMARY',
    [EMAIL_JS_CONFIG.TEMPLATES.WELCOME]: 'PRIMARY',
    [EMAIL_JS_CONFIG.TEMPLATES.PASSWORD_RESET]: 'PRIMARY',
};

// Internal store for verification codes
const verificationStore = new Map<string, { code: string, expires: number, attempts: number }>();

export const EmailService = {
    init() {
        if (typeof window !== 'undefined') {
            emailjs.init(EMAIL_JS_CONFIG.PRIMARY.PUBLIC_KEY);
        }
    },

    async _send(templateId: string, params: any) {
        const configKey = TEMPLATE_CONFIG_MAP[templateId] || 'PRIMARY';
        const config = EMAIL_JS_CONFIG[configKey];

        console.log(`[EmailService] Sending template "${templateId}" via ${configKey} (service: ${config.SERVICE_ID})`);
        
        return emailjs.send(
            config.SERVICE_ID,
            templateId,
            params,
            config.PUBLIC_KEY
        );
    },

    generateCode() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    },

    async sendVerificationCode(email: string) {
        const code = this.generateCode();
        
        verificationStore.set(email, {
            code,
            expires: Date.now() + (15 * 60 * 1000),
            attempts: 0
        });

        try {
            await this._send(
                EMAIL_JS_CONFIG.TEMPLATES.VERIFICATION_CODE,
                {
                    to_email: email,
                    email: email,
                    passcode: code,
                    time: new Date(Date.now() + 15 * 60 * 1000).toLocaleString('es-ES')
                }
            );
            return { success: true };
        } catch (error: any) {
            console.error('Email send error details:', {
                message: error.message,
                text: error.text,
                status: error.status,
                error
            });
            verificationStore.delete(email);
            return { 
                success: false, 
                error: error.text || error.message || 'Error al enviar el código. Verificá tu configuración de EmailJS.'
            };
        }
    },

    verifyCode(email: string, code: string) {
        const stored = verificationStore.get(email);
        if (!stored) return { valid: false, error: 'Código no solicitado' };
        if (Date.now() > stored.expires) {
            verificationStore.delete(email);
            return { valid: false, error: 'Código expirado' };
        }
        if (stored.code !== code) {
            stored.attempts++;
            if (stored.attempts >= 3) verificationStore.delete(email);
            return { valid: false, error: 'Código incorrecto' };
        }
        verificationStore.delete(email);
        return { valid: true };
    },

    async sendWelcomeEmail(email: string, name: string) {
        try {
            await this._send(
                EMAIL_JS_CONFIG.TEMPLATES.WELCOME,
                { to_name: name, email: email }
            );
            return { success: true };
        } catch (error: any) {
            console.error('Welcome email error:', error);
            return { success: false, error: error.message };
        }
    },

    async sendReservationConfirmation(email: string, reservation: any) {
        try {
            await this._send(
                EMAIL_JS_CONFIG.TEMPLATES.RESERVATION_CONFIRMED,
                {
                    to_email: email,
                    guest_name: reservation.guestName || 'Huésped',
                    room_name: reservation.room?.name || reservation.room_id,
                    check_in: Booking.formatDate(reservation.startDate || reservation.fecha_inicio),
                    check_out: Booking.formatDate(reservation.endDate || reservation.fecha_fin),
                    num_people: reservation.numPeople || reservation.num_personas,
                    breakfast: (reservation.includeBreakfast || reservation.incluye_desayuno) ? 'Sí' : 'No',
                    total: Booking.formatCurrency(reservation.price?.total || reservation.monto_total),
                    from_name: CONFIG.APP_NAME,
                    contact_phone: CONFIG.CONTACT_PHONE
                }
            );
            return { success: true };
        } catch (error: any) {
            console.error('Reservation email error:', error);
            return { success: false, error: error.message };
        }
    },

    async sendPasswordReset(email: string, resetUrl: string, name: string = 'Usuario') {
        try {
            await this._send(
                EMAIL_JS_CONFIG.TEMPLATES.PASSWORD_RESET,
                {
                    to_name: name,
                    to_email: email,
                    reset_link: resetUrl
                }
            );
            return { success: true };
        } catch (error: any) {
            console.error('Password reset email error:', error);
            return { success: false, error: error.message };
        }
    }
};
