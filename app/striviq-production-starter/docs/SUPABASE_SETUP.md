# Supabase setup checklist

1. Create a Supabase project in the appropriate region.
2. Copy Project URL and anon/publishable key into `.env.local`.
3. Run `supabase/schema.sql` in SQL Editor.
4. Configure Auth providers and email confirmation.
5. Add a secure invitation flow before activating coach-client relationships.
6. Create a private Storage bucket for progress photos.
7. Add Storage policies restricting each client to their own folder and their assigned coach to read access.
8. Test every table using separate coach and client test accounts.
9. Add automated tests for cross-client access denial.
10. Configure backups, retention, monitoring and incident response before launch.

Do not use real client records until policies have been reviewed and tested.
