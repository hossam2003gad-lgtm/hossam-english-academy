-- Ensure the authenticated role has Data API table privileges (required on newer Supabase defaults)
-- Strict per-user RLS policies on public.interview_coach_states still enforce auth.uid() = user_id.
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.interview_coach_states TO authenticated;
