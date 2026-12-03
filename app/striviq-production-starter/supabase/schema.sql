-- STRIVIQ relational schema foundation
-- Run in Supabase SQL Editor. Test RLS with separate coach/client accounts.
create extension if not exists pgcrypto;

create type public.app_role as enum ('coach','client');
create type public.relationship_status as enum ('pending','active','inactive','ended');
create type public.log_status as enum ('completed','skipped','modified');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.app_role not null,
  full_name text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.coach_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  professional_title text,
  biography text,
  certifications text[] not null default '{}',
  education text[] not null default '{}',
  experience text[] not null default '{}',
  philosophy text,
  expertise text[] not null default '{}',
  contact_email text,
  social_links jsonb not null default '{}'::jsonb,
  is_public boolean not null default true
);

create table public.client_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  date_of_birth date,
  sex text,
  height_cm numeric(5,2),
  current_weight_kg numeric(6,2),
  target_weight_kg numeric(6,2),
  training_experience text,
  primary_goal text,
  activity_level text,
  limitations text,
  start_date date,
  subscription_status text,
  coach_notes text
);

create table public.coach_clients (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid not null references public.profiles(id) on delete cascade,
  status public.relationship_status not null default 'pending',
  started_at date,
  ended_at date,
  created_at timestamptz not null default now(),
  unique(coach_id, client_id),
  check (coach_id <> client_id)
);

create table public.training_programs (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text,
  duration_weeks int,
  is_template boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.program_assignments (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.training_programs(id) on delete cascade,
  coach_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid not null references public.profiles(id) on delete cascade,
  start_date date,
  end_date date,
  status text not null default 'active',
  created_at timestamptz not null default now()
);
create table public.training_days (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.training_programs(id) on delete cascade,
  day_number int not null,
  name text not null,
  notes text,
  unique(program_id, day_number)
);
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  muscle_group text,
  equipment text,
  category text,
  video_url text,
  is_global boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.program_exercises (
  id uuid primary key default gen_random_uuid(),
  training_day_id uuid not null references public.training_days(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id),
  sort_order int not null default 0,
  sets int,
  rep_min int,
  rep_max int,
  tempo text,
  rest_seconds int,
  rpe numeric(3,1),
  rir numeric(3,1),
  intensity text,
  coach_instructions text,
  notes text
);
create table public.exercise_cues (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  coach_id uuid not null references public.profiles(id) on delete cascade,
  cue_text text not null,
  sort_order int not null default 0,
  template_name text
);

create table public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid references public.program_assignments(id) on delete set null,
  client_id uuid not null references public.profiles(id) on delete cascade,
  training_day_id uuid references public.training_days(id) on delete set null,
  performed_at timestamptz not null default now(),
  duration_minutes int,
  session_rpe numeric(3,1),
  status text not null default 'in_progress',
  client_comments text
);
create table public.set_logs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.workout_sessions(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id),
  set_number int not null,
  weight_kg numeric(7,2),
  reps int,
  rpe numeric(3,1),
  rir numeric(3,1),
  status public.log_status not null default 'completed',
  substitution_exercise_id uuid references public.exercises(id),
  created_at timestamptz not null default now()
);
create table public.exercise_feedback (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.workout_sessions(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id),
  client_id uuid not null references public.profiles(id) on delete cascade,
  movement_quality int check (movement_quality between 1 and 5),
  difficulty int check (difficulty between 1 and 10),
  fatigue int check (fatigue between 1 and 10),
  pain boolean not null default false,
  pain_location text,
  pain_intensity int check (pain_intensity between 1 and 10),
  notes text,
  created_at timestamptz not null default now()
);

create table public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  daily_calorie_target numeric(8,2),
  protein_target_g numeric(7,2),
  carbs_target_g numeric(7,2),
  fat_target_g numeric(7,2),
  starts_on date,
  ends_on date,
  created_at timestamptz not null default now()
);
create table public.meals (
  id uuid primary key default gen_random_uuid(),
  meal_plan_id uuid not null references public.meal_plans(id) on delete cascade,
  name text not null,
  meal_type text,
  sort_order int not null default 0
);
create table public.food_database (
  id uuid primary key default gen_random_uuid(),
  owner_coach_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  preparation_state text not null,
  basis_grams numeric(7,2) not null default 100,
  calories numeric(8,2) not null,
  protein_g numeric(7,2) not null,
  carbs_g numeric(7,2) not null,
  fat_g numeric(7,2) not null,
  source_note text,
  is_verified boolean not null default false
);
create table public.meal_ingredients (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null references public.meals(id) on delete cascade,
  food_id uuid not null references public.food_database(id),
  quantity_grams numeric(8,2) not null,
  preparation_state text not null
);
create table public.daily_nutrition_logs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  logged_at date not null default current_date,
  meal_type text,
  food_name text not null,
  quantity_grams numeric(8,2),
  calories numeric(8,2),
  protein_g numeric(7,2),
  carbs_g numeric(7,2),
  fat_g numeric(7,2),
  preparation_state text
);
create table public.water_logs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  logged_at timestamptz not null default now(),
  amount_ml int not null check (amount_ml > 0)
);
create table public.sleep_logs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  sleep_at date not null default current_date,
  bedtime timestamptz,
  wake_time timestamptz,
  duration_minutes int,
  quality int check (quality between 1 and 5),
  notes text
);
create table public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  measured_at date not null default current_date,
  weight_kg numeric(6,2),
  height_cm numeric(5,2),
  waist_cm numeric(6,2),
  chest_cm numeric(6,2),
  hip_cm numeric(6,2),
  arm_cm numeric(6,2),
  thigh_cm numeric(6,2),
  body_fat_percent numeric(5,2),
  muscle_mass_kg numeric(6,2),
  measurement_method text,
  notes text
);
create table public.progress_photos (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  storage_path text not null,
  captured_at date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);
create table public.weekly_checkins (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  submitted_at timestamptz not null default now(),
  overall_week text,
  training_consistency text,
  nutrition_consistency text,
  energy text,
  sleep text,
  recovery text,
  pain boolean,
  challenges text,
  improvement_goal text,
  coach_feedback text,
  next_week_goals text,
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id)
);
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- Helper functions: SECURITY DEFINER with a fixed search_path.
create or replace function public.is_coach_of(target_client uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.coach_clients cc
    where cc.coach_id = auth.uid()
      and cc.client_id = target_client
      and cc.status = 'active'
  );
$$;

create or replace function public.is_linked_to_coach(target_coach uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.coach_clients cc
    where cc.client_id = auth.uid()
      and cc.coach_id = target_coach
      and cc.status = 'active'
  );
$$;

-- Enable RLS across all application tables.
do $$
declare t text;
begin
  foreach t in array array[
    'profiles','coach_profiles','client_profiles','coach_clients',
    'training_programs','program_assignments','training_days','exercises',
    'program_exercises','exercise_cues','workout_sessions','set_logs',
    'exercise_feedback','meal_plans','meals','food_database','meal_ingredients',
    'daily_nutrition_logs','water_logs','sleep_logs','body_measurements',
    'progress_photos','weekly_checkins','notifications'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Profiles: user reads/updates self; linked coach can read client profile.
create policy "profiles_select_self_or_linked" on public.profiles for select
using (id = auth.uid() or public.is_coach_of(id) or public.is_linked_to_coach(id));
create policy "profiles_update_self" on public.profiles for update
using (id = auth.uid()) with check (id = auth.uid());

create policy "coach_profile_public_read" on public.coach_profiles for select
using (is_public or user_id = auth.uid() or public.is_linked_to_coach(user_id));
create policy "coach_profile_owner_all" on public.coach_profiles for all
using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "client_profile_read" on public.client_profiles for select
using (user_id = auth.uid() or public.is_coach_of(user_id));
create policy "client_profile_owner_insert" on public.client_profiles for insert
with check (user_id = auth.uid());
create policy "client_profile_owner_update" on public.client_profiles for update
using (user_id = auth.uid() or public.is_coach_of(user_id))
with check (user_id = auth.uid() or public.is_coach_of(user_id));

create policy "coach_clients_select_participants" on public.coach_clients for select
using (coach_id = auth.uid() or client_id = auth.uid());
create policy "coach_clients_insert_coach" on public.coach_clients for insert
with check (coach_id = auth.uid());
create policy "coach_clients_update_coach" on public.coach_clients for update
using (coach_id = auth.uid()) with check (coach_id = auth.uid());

create policy "programs_coach_manage" on public.training_programs for all
using (coach_id = auth.uid()) with check (coach_id = auth.uid());
create policy "assignments_participants_read" on public.program_assignments for select
using (coach_id = auth.uid() or client_id = auth.uid());
create policy "assignments_coach_manage" on public.program_assignments for all
using (coach_id = auth.uid()) with check (coach_id = auth.uid());
create policy "training_days_read_assigned" on public.training_days for select
using (exists(select 1 from public.training_programs p where p.id=program_id and p.coach_id=auth.uid())
or exists(select 1 from public.program_assignments a join public.training_days d on d.program_id=a.program_id where d.id=training_days.id and a.client_id=auth.uid() and a.status='active'));
create policy "training_days_coach_manage" on public.training_days for all
using (exists(select 1 from public.training_programs p where p.id=program_id and p.coach_id=auth.uid()))
with check (exists(select 1 from public.training_programs p where p.id=program_id and p.coach_id=auth.uid()));

create policy "exercises_read_global_or_owner_or_assigned" on public.exercises for select
using (is_global or coach_id=auth.uid() or (coach_id is not null and public.is_linked_to_coach(coach_id)));
create policy "exercises_coach_manage" on public.exercises for all
using (coach_id=auth.uid()) with check (coach_id=auth.uid());
create policy "program_exercises_read_participants" on public.program_exercises for select
using (exists(select 1 from public.training_days d join public.training_programs p on p.id=d.program_id where d.id=training_day_id and (p.coach_id=auth.uid() or exists(select 1 from public.program_assignments a where a.program_id=p.id and a.client_id=auth.uid() and a.status='active'))));
create policy "program_exercises_coach_manage" on public.program_exercises for all
using (exists(select 1 from public.training_days d join public.training_programs p on p.id=d.program_id where d.id=training_day_id and p.coach_id=auth.uid()))
with check (exists(select 1 from public.training_days d join public.training_programs p on p.id=d.program_id where d.id=training_day_id and p.coach_id=auth.uid()));
create policy "cues_read_coach_or_linked" on public.exercise_cues for select
using (coach_id=auth.uid() or public.is_linked_to_coach(coach_id));
create policy "cues_coach_manage" on public.exercise_cues for all
using (coach_id=auth.uid()) with check (coach_id=auth.uid());

create policy "sessions_participant_read" on public.workout_sessions for select
using (client_id=auth.uid() or public.is_coach_of(client_id));
create policy "sessions_client_insert" on public.workout_sessions for insert
with check (client_id=auth.uid() and exists(select 1 from public.coach_clients cc where cc.client_id=auth.uid() and cc.status='active'));
create policy "sessions_client_update" on public.workout_sessions for update
using (client_id=auth.uid() or public.is_coach_of(client_id))
with check (client_id=auth.uid() or public.is_coach_of(client_id));
create policy "set_logs_participant_read" on public.set_logs for select
using (exists(select 1 from public.workout_sessions s where s.id=session_id and (s.client_id=auth.uid() or public.is_coach_of(s.client_id))));
create policy "set_logs_client_write" on public.set_logs for insert
with check (exists(select 1 from public.workout_sessions s where s.id=session_id and s.client_id=auth.uid()));
create policy "feedback_participant_read" on public.exercise_feedback for select
using (client_id=auth.uid() or public.is_coach_of(client_id));
create policy "feedback_client_insert" on public.exercise_feedback for insert
with check (client_id=auth.uid());

create policy "meal_plans_participants_read" on public.meal_plans for select
using (coach_id=auth.uid() or client_id=auth.uid());
create policy "meal_plans_coach_manage" on public.meal_plans for all
using (coach_id=auth.uid()) with check (coach_id=auth.uid());
create policy "meals_participants_read" on public.meals for select
using (exists(select 1 from public.meal_plans p where p.id=meal_plan_id and (p.coach_id=auth.uid() or p.client_id=auth.uid())));
create policy "meals_coach_manage" on public.meals for all
using (exists(select 1 from public.meal_plans p where p.id=meal_plan_id and p.coach_id=auth.uid()))
with check (exists(select 1 from public.meal_plans p where p.id=meal_plan_id and p.coach_id=auth.uid()));
create policy "food_read_global_or_owner" on public.food_database for select
using (owner_coach_id is null or owner_coach_id=auth.uid() or public.is_linked_to_coach(owner_coach_id));
create policy "food_coach_manage" on public.food_database for all
using (owner_coach_id=auth.uid()) with check (owner_coach_id=auth.uid());
create policy "ingredients_participants_read" on public.meal_ingredients for select
using (exists(select 1 from public.meals m join public.meal_plans p on p.id=m.meal_plan_id where m.id=meal_id and (p.coach_id=auth.uid() or p.client_id=auth.uid())));
create policy "ingredients_coach_manage" on public.meal_ingredients for all
using (exists(select 1 from public.meals m join public.meal_plans p on p.id=m.meal_plan_id where m.id=meal_id and p.coach_id=auth.uid()))
with check (exists(select 1 from public.meals m join public.meal_plans p on p.id=m.meal_plan_id where m.id=meal_id and p.coach_id=auth.uid()));

-- Client-owned records: client and assigned coach can read; client writes own records.
create policy "nutrition_logs_read" on public.daily_nutrition_logs for select using (client_id=auth.uid() or public.is_coach_of(client_id));
create policy "nutrition_logs_insert" on public.daily_nutrition_logs for insert with check (client_id=auth.uid());
create policy "water_logs_read" on public.water_logs for select using (client_id=auth.uid() or public.is_coach_of(client_id));
create policy "water_logs_insert" on public.water_logs for insert with check (client_id=auth.uid());
create policy "sleep_logs_read" on public.sleep_logs for select using (client_id=auth.uid() or public.is_coach_of(client_id));
create policy "sleep_logs_insert" on public.sleep_logs for insert with check (client_id=auth.uid());
create policy "measurements_read" on public.body_measurements for select using (client_id=auth.uid() or public.is_coach_of(client_id));
create policy "measurements_insert" on public.body_measurements for insert with check (client_id=auth.uid() or public.is_coach_of(client_id));
create policy "photos_read" on public.progress_photos for select using (client_id=auth.uid() or public.is_coach_of(client_id));
create policy "photos_insert" on public.progress_photos for insert with check (client_id=auth.uid());
create policy "checkins_read" on public.weekly_checkins for select using (client_id=auth.uid() or public.is_coach_of(client_id));
create policy "checkins_client_insert" on public.weekly_checkins for insert with check (client_id=auth.uid());
create policy "checkins_coach_review" on public.weekly_checkins for update using (public.is_coach_of(client_id)) with check (public.is_coach_of(client_id));
create policy "notifications_owner" on public.notifications for all using (recipient_id=auth.uid()) with check (recipient_id=auth.uid());

-- Recommended indexes for common lookups.
create index on public.coach_clients(coach_id,status);
create index on public.coach_clients(client_id,status);
create index on public.program_assignments(client_id,status);
create index on public.workout_sessions(client_id,performed_at desc);
create index on public.daily_nutrition_logs(client_id,logged_at desc);
create index on public.body_measurements(client_id,measured_at desc);
create index on public.weekly_checkins(client_id,submitted_at desc);
