/**
 * Configuration for Villas Xyo (Next.js Version)
 */

export const CONFIG = {
    // Supabase Configuration
    SUPABASE_URL: 'https://ffcewwdtnvsdldbetlyd.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_mL7SD2UNYAvnDLV-ZMVt1Q_H3oiEo3u',

    // App Settings
    APP_NAME: 'Villas Xyo',
    CONTACT_PHONE: '+50688690583',
    CHECK_IN_TIME: '12:00 PM',
    CHECK_OUT_TIME: '12:00 PM',

    // Pricing Configuration
    PRICING: {
        // High season: December, January, February, March, April, July
        HIGH_SEASON_MONTHS: [11, 0, 1, 2, 3, 6], // 0-indexed: Dec=11, Jan=0, etc.

        // Room prices per night
        SEASONAL_PRICES: {
            high: {
                withoutBreakfast: 12000,
                withBreakfast: 18000
            },
            low: {
                withoutBreakfast: 12000,
                withBreakfast: 15000
            }
        },

        // Special rules
        CABIN_MINIMUM_PRICE: 60000,
        IVA_PERCENTAGE: 13
    },

    ROOMS: {
        'fd01b3e9-b545-4205-ac51-21ec73cc6cda': {
            id: 'fd01b3e9-b545-4205-ac51-21ec73cc6cda',
            name: 'Cabina 6 personas',
            description: 'Cabina Equipada con baño personal, television y wifi',
            minPeople: 1,
            maxPeople: 6,
            type: 'cabina',
            pricePerNight: 60000,
            images: ['cabina.jpg'],
            features: ['WiFi', 'A/C', 'piscina', 'Acceso a Cocina', 'Parqueo']
        },
        '9db6493f-7178-4bd7-821e-da10d3fb9778': {
            id: '9db6493f-7178-4bd7-821e-da10d3fb9778',
            name: 'Habitación para 3',
            description: 'Espaciosa habitación ideal para familias, un camarote y baño privado.',
            minPeople: 2,
            maxPeople: 3,
            type: 'habitacion',
            pricePerNight: 12000,
            images: ['habitacion-2.jpg'],
            features: ['WiFi', 'A/C', 'Baño']
        },
        '903fe293-57ea-4d89-b60f-c6b6c76e3a6b': {
            id: '903fe293-57ea-4d89-b60f-c6b6c76e3a6b',
            name: 'Habitacion Estandar',
            description: 'Hermosa suite con vista al jardín tropical, cama king-size y baño privado.',
            minPeople: 1,
            maxPeople: 2,
            type: 'habitacion',
            pricePerNight: 12000,
            images: ['habitacion-1.jpg'],
            features: ['WiFi', 'A/C', 'Baño privado', 'Vista al jardín']
        }
    },

    // Gallery Configuration
    GALLERY: {
        maxDisplayPhotos: 6,
        photos: [
            'img/gallery-1.jpg',
            'img/gallery-2.jpg',
            'img/gallery-3.jpg',
            'img/gallery-4.jpg',
            'img/gallery-5.jpg',
            'img/gallery-6.jpg',
            'img/gallery-7.jpg',
            'img/gallery-8.jpg',
            'img/gallery-9.jpg'
        ]
    }
};
