# FitLife

## Deploying on Vercel

The static site and migrated Node.js API routes can run on Vercel. Legacy `.jsp` files still require a Java/JSP server; they are excluded from the Vercel deployment and direct `.jsp` requests return 404 rather than downloading the source file.

1. Create a Supabase project and run [`schema.sql`](schema.sql) in its SQL editor.
2. Add trainer rows to `public.trainers` before publishing trainer bookings.
3. In the Supabase API settings, copy the project URL and **service role** key. Keep the service role key private.
4. Import this repository into Vercel with the root directory set to `.` and framework preset **Other**. Leave the build and output directory settings blank.
5. Add these Vercel environment variables and redeploy:
   - `SUPABASE_URL`: the Supabase project URL.
   - `SUPABASE_SERVICE_ROLE_KEY`: the private Supabase service role key.
   - `SESSION_SECRET`: a private random value at least 32 characters long (for example, generate one with `openssl rand -base64 48`).
   - `OPENROUTER_API_KEY`: optional; enables server-side diet feedback.
6. Register an account and visit `/profile.html` to edit the profile. Trainer booking requests are at `/trainer.html`.

The first migration covers registration, login/session, user profile, trainer listings, bookings, and diet feedback. Administrative dashboards, trainer applications, payment processing, and other features backed by the remaining JSP files still need to be migrated. This schema starts with a new database; existing Oracle records are not automatically copied.
