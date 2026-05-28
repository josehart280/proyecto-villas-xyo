# Villas Xyo

Airbnb-style property website for a tropical villa in Guanacaste, Costa Rica. Browse rooms, check availability, book stays, and manage reservations through a modern, responsive web application.

## Tech Stack

| Category            | Technology                                                       |
| ------------------- | ---------------------------------------------------------------- |
| **Framework**       | [Next.js 16](https://nextjs.org/) (App Router, React Server Components) |
| **Language**        | [TypeScript 5.7](https://www.typescriptlang.org/)                  |
| **Styling**         | [Tailwind CSS v4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) (new-york style, neutral base) |
| **Backend / DB**    | [Supabase](https://supabase.com/) (SSR auth, PostgreSQL, Row Level Security) |
| **Forms**           | [react-hook-form](https://react-hook-form.com/) + [zod](https://zod.dev/) |
| **Charts**          | [recharts](https://recharts.org/)                                  |
| **Carousel**        | [embla-carousel](https://www.embla-carousel.com/)                  |
| **Email**           | [EmailJS](https://www.emailjs.com/)                               |
| **Notifications**   | [sonner](https://sonner.emilkowal.ski/)                             |
| **Icons**           | [lucide-react](https://lucide.dev/)                                |
| **Dates**           | [date-fns](https://date-fns.org/) + [react-day-picker](https://daypicker.dev/) |
| **Theme**           | [next-themes](https://github.com/pacocoursey/next-themes) (dark mode) |
| **Analytics**       | [Vercel Analytics](https://vercel.com/analytics)                   |
| **Fonts**           | Geist, Geist Mono, Playfair Display                               |
| **Primitives**      | [Radix UI](https://www.radix-ui.com/) (accordion, dialog, dropdown, select, tabs, tooltip, and more) |

## Features

- **Landing page** with hero section, property gallery, room listings, location map, and guest reviews
- **Room browser** with image carousels, amenity badges, and seasonal pricing (high/low)
- **Booking flow** with date picker, guest count, breakfast add-on, and IVA calculation
- **User authentication** (sign up, sign in, password reset, email verification codes via EmailJS)
- **User profile** management with photo upload
- **Admin dashboard** with reservation management, room configuration, gallery editor, and user admin
- **WhatsApp floating button** for direct guest communication
- **Dark mode** support with CSS custom properties
- **Responsive design** mobile-first with touch-friendly interactions
- **Security headers** (X-Frame-Options, Content-Type-Options, Referrer-Policy, Permissions-Policy)

## Project Structure

```
villas-xyo/
├── app/                    # Next.js App Router pages
│   ├── admin/              # Admin panel (dashboard, rooms, reservations, gallery, users)
│   ├── login/              # Sign in page
│   ├── forgot-password/    # Password recovery
│   ├── reset-password/     # Password reset
│   ├── perfil/             # User profile page
│   ├── reservaciones/      # Booking confirmation / list
│   ├── pagos/              # Payment page
│   ├── search/             # Room search
│   ├── layout.tsx          # Root layout (fonts, providers, metadata)
│   ├── page.tsx            # Home page (landing)
│   └── globals.css         # Tailwind directives + design tokens
├── components/             # React components
│   ├── ui/                 # shadcn/ui primitives (button, input, dialog, etc.)
│   ├── navbar.tsx          # Site navigation
│   ├── hero-section.tsx    # Hero banner
│   ├── section-nav.tsx     # Floating section navigation dots
│   ├── info-section.tsx    # Property information
│   ├── gallery-section.tsx # Photo gallery
│   ├── rooms-section.tsx   # Room cards and booking
│   ├── location-section.tsx# Map and location info
│   ├── reviews-section.tsx # Guest reviews
│   ├── footer.tsx          # Site footer
│   └── whatsapp-float.tsx  # WhatsApp floating action button
├── context/                # React context providers
│   └── auth-context.tsx    # Authentication state and helpers
├── hooks/                  # Custom React hooks
├── lib/                    # Utility modules
│   ├── config.ts           # App configuration (pricing, rooms, gallery)
│   ├── email.ts            # EmailJS service (verification, welcome, reservations)
│   ├── booking.ts          # Booking logic (pricing, availability)
│   ├── utils.ts            # General utilities (cn helper)
│   └── supabase/           # Supabase client factories
│       ├── client.ts       # Browser client
│       ├── server.ts       # Server client (cookies)
│       └── middleware.ts   # Session refresh middleware
├── public/                 # Static assets (images, icons)
├── styles/                 # Additional stylesheets
├── middleware.ts            # Next.js middleware (session refresh, admin lock-in)
├── next.config.mjs         # Next.js configuration
├── components.json          # shadcn/ui configuration
├── tsconfig.json            # TypeScript configuration
└── package.json             # Dependencies and scripts
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20.x or later
- [pnpm](https://pnpm.io/) (recommended) or npm

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd "Villas Xyo"

# Install dependencies
pnpm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
ADMIN_EMAIL=<admin-email>           # Optional, defaults to XiomaCarlos@VillasXyo.com
```

| Variable                       | Required | Description                                                  |
| ------------------------------ | -------- | ------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`     | Yes      | Your Supabase project URL (Project Settings > API)           |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`| Yes      | Supabase publishable anon key                                |
| `ADMIN_EMAIL`                  | No       | Admin user email for auto-redirect to admin panel            |

### EmailJS Configuration

EmailJS template IDs and public keys are configured in `lib/email.ts`. You will need to:

1. Create an [EmailJS](https://www.emailjs.com/) account
2. Add an email service (Gmail recommended)
3. Create the following templates:
   - Verification code (`template_xbc0hpb`)
   - Reservation confirmation (`template_reserva`)
   - Welcome email (`template_eajaz1f`)
   - Password reset (`template_recuperacion`)
4. Update `EMAIL_JS_CONFIG` in `lib/email.ts` with your service IDs and public keys

### Supabase Setup

1. Create a [Supabase](https://supabase.com/) project
2. Enable Email auth in Authentication > Providers
3. Create the required tables (`profiles`, `rooms`, `reservations`, `reviews`)
4. Enable Row Level Security and set up policies
5. Create a `review-photos` storage bucket for user uploads

### Start Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command        | Description                                   |
| -------------- | --------------------------------------------- |
| `pnpm dev`     | Start development server with Turbopack      |
| `pnpm build`   | Create optimized production build             |
| `pnpm start`   | Start production server                       |
| `pnpm lint`    | Run ESLint across the project                 |

## Deployment

This project is configured for deployment on [Vercel](https://vercel.com/):

1. Push your repository to GitHub, GitLab, or Bitbucket
2. Import the project in Vercel
3. Add the environment variables from above in Vercel's project settings
4. Deploy

The `@vercel/analytics` package is already integrated for Web Vitals and traffic monitoring. Security headers (X-Frame-Options, Content-Type-Options, Referrer-Policy, Permissions-Policy) are applied automatically via `next.config.mjs`.
