export type AppRole = "coach" | "client";
export type Profile = {
  id: string;
  role: AppRole;
  full_name: string;
  avatar_url: string | null;
  created_at: string;
};
export type ClientProfile = {
  user_id: string;
  date_of_birth: string | null;
  sex: string | null;
  height_cm: number | null;
  current_weight_kg: number | null;
  target_weight_kg: number | null;
  training_experience: string | null;
  primary_goal: string | null;
  activity_level: string | null;
  limitations: string | null;
};
