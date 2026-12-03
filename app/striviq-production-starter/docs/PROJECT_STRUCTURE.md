# Recommended structure

```text
src/
  app/
    (auth)/login/
    coach/
      clients/
      programs/
      exercises/
      nutrition/
      analytics/
      calendar/
    client/
      training/
      nutrition/
      recovery/
      progress/
      check-in/
    about/
    api/
  components/
    layout/
    ui/
    forms/
    charts/
  lib/
    supabase/
    auth/
    validations/
    calculations/
  services/
    clients.ts
    programs.ts
    workouts.ts
    nutrition.ts
  types/
  hooks/
supabase/
  schema.sql
  migrations/
  seed.sql
```

Keep business logic in services/server actions, validate all writes server-side, and use RLS as the final authorization boundary.
