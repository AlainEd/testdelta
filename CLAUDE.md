# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npm run dev      # Start dev server with Turbopack (localhost:3000)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

Package manager: pnpm (v10.2.0)

## Docker Deployment

```bash
docker compose -f compose.yml up -d --build    # Build and start with nginx reverse proxy
docker compose -f compose.yml down             # Stop all services
docker compose -f compose.yml logs -f nginx    # View nginx logs
docker compose -f compose.yml logs -f app      # View Next.js app logs
```

nginx runs on port 80, proxying to the Next.js app on port 3000 (internal). Logs go to AWS CloudWatch.

### Rate Limiting Configuration

The nginx config (`nginx/nginx.conf`) includes:
- **General**: 10 req/s per IP (burst 30)
- **Auth endpoints**: 5 req/s per IP (burst 10)
- **API routes**: 20 req/s per IP (burst 40)
- **Connection limit**: 20 concurrent connections per IP
- **Blocked paths**: .env, .git, wp-admin, phpmyadmin, and other common attack vectors
- **Blocked bots**: sqlmap, nikto, nmap, and other vulnerability scanners

## Tech Stack

- **Framework**: Next.js 15 with App Router, React 18, TypeScript
- **UI**: Tailwind CSS 4, shadcn/ui (New York style), Radix UI, Lucide icons
- **State**: TanStack React Query (server state), Zustand (client state)
- **Auth**: NextAuth.js with JWT strategy, Firebase for Google OAuth
- **Forms**: React Hook Form + Zod validation
- **HTTP**: Axios with custom interceptors

## Architecture Overview

### Route Groups

The app uses Next.js route groups to organize by user role:

- `app/(full-page)/` - Auth pages (signin, signup, signup-coach, admin-signin)
- `app/admin/` - Admin dashboard (coach management)
- `app/client/` - Athlete routes (dashboard, explore coaches, wellness, quiz)
- `app/coach/` - Coach routes (dashboard, athlete management)

### Three User Roles

1. **Athlete** - Browse coaches, subscribe to plans, track wellness
2. **Coach** - Manage athletes, create subscription plans
3. **Admin** - Manage coaches via data tables

### Data Flow Pattern

```
components → hooks/req/*.ts → services/*.ts → lib/axios.ts → Backend API
```

- **hooks/req/**: Feature-specific React Query hooks (useAthlete, useCoach, useSubscription, etc.)
- **services/**: API call functions grouped by domain
- **lib/axios.ts**: Configured axios instance with auth interceptor (adds `Authorization: Token` header)

### Key Files

- `middleware.ts` - Role-based route protection and redirect logic
- `lib/auth.ts` - NextAuth configuration with credentials + Google providers
- `lib/axios.ts` - Axios instance with token injection and error handling
- `app/layout.tsx` - Root layout with QueryProvider and SessionAuthProvider

### Authentication Flow

1. NextAuth handles login via credentials or Google OAuth
2. JWT stored in session (24hr expiry)
3. Axios interceptor reads token from NextAuth session
4. 401/403 responses trigger automatic sign-out

### Registration Flows

- **Athlete signup**: Multi-step form (personal info → age → weight → height)
- **Coach signup**: Profile creation → subscription plan setup

## Environment Variables

```
NEXT_PUBLIC_API_URL              # Backend API base URL
NEXT_PUBLIC_GOOGLE_CLIENT_ID     # Google OAuth
NEXT_PUBLIC_GOOGLE_CLIENT_SECRET
NEXT_PUBLIC_FIREBASE_API_KEY
NEXTAUTH_SECRET
NEXTAUTH_URL
```

## Conventions

- UI components in `components/ui/` follow shadcn patterns
- TypeScript interfaces in `interfaces/` directory
- Query keys follow `[resource, id]` pattern (e.g., `["athlete", id]`)
- Forms use controlled components with React Hook Form
