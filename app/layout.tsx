import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Playfair_Display } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from 'sonner'
import { AuthProvider } from '@/context/auth-context'
import { WhatsAppFloat } from '@/components/whatsapp-float'
import './globals.css'

const _geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
})
const _geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
})
const _playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  weight: ['400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: 'Villas Xyo - Guanacaste, Costa Rica',
  description:
    'Villas Xyo es tu destino ideal en Guanacaste, Costa Rica. Reserva habitaciones y cabinas con vistas tropicales, piscina y playa.',
  keywords: ['Costa Rica', 'Guanacaste', 'villa', 'airbnb', 'vacaciones', 'playa'],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${_playfair.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <AuthProvider>
          {children}
          <WhatsAppFloat />
          <Toaster position="top-right" richColors />
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
