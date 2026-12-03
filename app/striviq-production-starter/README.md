# STRIVIQ — Production Starter

**By Mohamed Adel**  
*Train with Science, Not Myths.*

This is a production-oriented foundation, not a deployed service. It includes a Next.js App Router shell, exact brand tokens, Supabase browser/server clients, and a relational SQL schema with starter RLS policies.

## Requirements
- Node.js 20+
- A Supabase project

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env.local`
3. Add your Supabase project URL and anon/publishable key.
4. In Supabase SQL Editor, run `supabase/schema.sql`.
5. `npm run dev`

## Important security notes
- Never expose the Supabase service-role key in frontend code.
- RLS policies are a starting point and must be tested with separate coach/client accounts before real personal data is entered.
- Use private Storage buckets and signed URLs for progress photos and private media.
- This starter does not yet implement billing, email delivery, push notifications, video uploads, or native mobile packaging.

## Data model
The SQL schema covers profiles, coach-client relationships, client profiles, programs, training days, exercises, cues, sessions, set logs, feedback, meal plans, meals, food database, daily nutrition logs, water/sleep logs, body measurements, progress photos, weekly check-ins, and notifications.

## Suggested next milestones
1. Implement invitation/consent flow for coach-client relationships.
2. Add validated CRUD actions for clients and programs.
3. Build workout logging and feedback flows.
4. Add nutrition calculations with verified food data and raw/cooked variants.
5. Add audit logging, retention rules, backups, and security testing.
6. Add Stripe/payment provider only after business requirements are defined.
7. Package with Capacitor after mobile UX and authentication are stable.
