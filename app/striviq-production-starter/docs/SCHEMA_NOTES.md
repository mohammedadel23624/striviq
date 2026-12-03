# Schema notes

- `profiles` is the identity extension of Supabase `auth.users`.
- `coach_clients` is the authorization relationship. A relationship must be active for coach access to client-owned records.
- Program templates are owned by coaches; `program_assignments` links programs to clients.
- `program_exercises` stores prescription values while `set_logs` stores actual performance.
- Food entries explicitly store `preparation_state` to avoid mixing raw and cooked nutritional values.
- Body-fat percentage and muscle mass are optional measured values, not inferred from height and weight.
- The starter RLS policies are intentionally conservative but are not a substitute for a security review. In particular, production should add database constraints/triggers to ensure that all client writes are tied to an active coach relationship and assigned program.
