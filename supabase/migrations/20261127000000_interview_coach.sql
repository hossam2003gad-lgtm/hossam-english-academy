-- English Interview Coach: Cloud State Snapshot Table with Strict RLS
-- Run in Supabase SQL Editor or via Supabase CLI (`supabase db push`)

CREATE TABLE IF NOT EXISTS public.interview_coach_states (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    state JSONB NOT NULL,
    interview_type TEXT,
    interview_date DATE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.interview_coach_states ENABLE ROW LEVEL SECURITY;

-- Strict per-user RLS policies
DROP POLICY IF EXISTS "Users can select own interview coach state" ON public.interview_coach_states;
CREATE POLICY "Users can select own interview coach state"
    ON public.interview_coach_states
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own interview coach state" ON public.interview_coach_states;
CREATE POLICY "Users can insert own interview coach state"
    ON public.interview_coach_states
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own interview coach state" ON public.interview_coach_states;
CREATE POLICY "Users can update own interview coach state"
    ON public.interview_coach_states
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own interview coach state" ON public.interview_coach_states;
CREATE POLICY "Users can delete own interview coach state"
    ON public.interview_coach_states
    FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- Auto-update updated_at column with fixed search_path
CREATE OR REPLACE FUNCTION public.set_interview_coach_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_interview_coach_states_updated_at ON public.interview_coach_states;
CREATE TRIGGER trg_interview_coach_states_updated_at
    BEFORE UPDATE ON public.interview_coach_states
    FOR EACH ROW
    EXECUTE FUNCTION public.set_interview_coach_updated_at();
