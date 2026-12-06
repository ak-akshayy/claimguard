# ClaimGuard — Turn every change into approved income

> **Prototype, not a final product.** ClaimGuard is an early working prototype built to test scope-change and variation-claim workflows with small Indian construction and renovation contractors. Demo projects and amounts are sample data. ClaimGuard does not provide legal advice or guarantee payment.

## Overview

ClaimGuard is an AI-powered scope-change and revenue-protection platform for small Indian construction and renovation contractors. It compares verbal or WhatsApp client change requests against the original BOQ, helps price the extra work, gets client approval via a secure link, and generates an evidence-backed variation claim PDF.

## Tech Stack

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling:** Tailwind CSS
- **Database & Auth:** Supabase (PostgreSQL + Row Level Security)
- **AI:** Google Gemini API (`@google/genai`, server-side only)
- **PDF Generation:** `jsPDF` & `jspdf-autotable`
- **Icons:** `lucide-react`

## Local Setup & Run

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your keys (optional for local demo mode — the app also runs with built-in demo data):
   ```bash
   cp .env.example .env.local
   ```
   Required variable names in `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (optional, server-side only)
   - `GEMINI_API_KEY` (server-side only)
   - `NEXT_PUBLIC_APP_URL` (e.g. `http://localhost:3000`)

3. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.
