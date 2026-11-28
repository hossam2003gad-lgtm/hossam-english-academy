-- Hossam English Academy: Cross-Device Teacher Supervision Links & PIN-Protected RPCs
-- Run via Supabase SQL Editor or `supabase db push`

CREATE TABLE IF NOT EXISTS public.academy_teacher_links (
    room_code TEXT PRIMARY KEY,
    teacher_pin_hash TEXT NOT NULL,
    student_state JSONB NOT NULL,
    teacher_directives JSONB NOT NULL DEFAULT '[]'::jsonb,
    teacher_name TEXT,
    last_teacher_seen_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security with NO open SELECT/INSERT/UPDATE/DELETE policies.
-- All reads/writes must pass through the PIN-verified SECURITY DEFINER RPC functions below.
ALTER TABLE public.academy_teacher_links ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.academy_teacher_links FROM PUBLIC, anon, authenticated;

-- 1. Student pushes sanitized AppState snapshot into their teacher room (creating room if absent)
CREATE OR REPLACE FUNCTION public.upsert_student_monitor_snapshot(
    p_room_code TEXT,
    p_teacher_pin_hash TEXT,
    p_student_state JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_room TEXT := upper(trim(coalesce(p_room_code, '')));
    v_pin TEXT := trim(coalesce(p_teacher_pin_hash, ''));
    v_now TIMESTAMPTZ := now();
    v_existing public.academy_teacher_links%ROWTYPE;
    v_merged_directives JSONB := '[]'::jsonb;
    v_initial_directives JSONB := '[]'::jsonb;
    v_teacher_name TEXT;
BEGIN
    IF v_room = '' OR v_pin = '' OR p_student_state IS NULL OR jsonb_typeof(p_student_state) <> 'object' THEN
        RETURN jsonb_build_object(
            'ok', false,
            'code', 'INVALID_INPUT',
            'error', 'Invalid room code, PIN hash, or student state payload'
        );
    END IF;

    v_teacher_name := NULLIF(trim(coalesce(p_student_state->'teacherMonitor'->>'teacherNameAr', '')), '');

    SELECT *
    INTO v_existing
    FROM public.academy_teacher_links
    WHERE room_code = v_room
    FOR UPDATE;

    IF NOT FOUND THEN
        IF jsonb_typeof(p_student_state->'teacherDirectives') = 'array' THEN
            v_initial_directives := p_student_state->'teacherDirectives';
        END IF;

        INSERT INTO public.academy_teacher_links (
            room_code,
            teacher_pin_hash,
            student_state,
            teacher_directives,
            teacher_name,
            updated_at
        )
        VALUES (
            v_room,
            v_pin,
            p_student_state,
            v_initial_directives,
            v_teacher_name,
            v_now
        );

        RETURN jsonb_build_object(
            'ok', true,
            'room_code', v_room,
            'teacher_directives', v_initial_directives,
            'teacher_name', v_teacher_name,
            'last_teacher_seen_at', NULL,
            'updated_at', v_now
        );
    END IF;

    IF v_existing.teacher_pin_hash <> v_pin THEN
        RETURN jsonb_build_object(
            'ok', false,
            'code', 'INVALID_PIN',
            'error', 'Teacher PIN does not match this room'
        );
    END IF;

    -- Merge directives by id keeping newest updatedAt (so both remote teacher directives and student acknowledgements survive)
    WITH combined AS (
        SELECT elem, 1 AS src_prio, idx
        FROM jsonb_array_elements(COALESCE(v_existing.teacher_directives, '[]'::jsonb)) WITH ORDINALITY AS t(elem, idx)
        UNION ALL
        SELECT elem, 2 AS src_prio, idx
        FROM jsonb_array_elements(
            CASE
                WHEN jsonb_typeof(p_student_state->'teacherDirectives') = 'array'
                THEN p_student_state->'teacherDirectives'
                ELSE '[]'::jsonb
            END
        ) WITH ORDINALITY AS s(elem, idx)
    ),
    dedup AS (
        SELECT DISTINCT ON (elem->>'id')
            elem,
            idx
        FROM combined
        WHERE COALESCE(elem->>'id', '') <> ''
        ORDER BY
            elem->>'id',
            COALESCE(elem->>'updatedAt', '') DESC,
            src_prio ASC,
            idx ASC
    )
    SELECT COALESCE(
        jsonb_agg(elem ORDER BY COALESCE(elem->>'createdAt', '') DESC, idx ASC),
        '[]'::jsonb
    )
    INTO v_merged_directives
    FROM (
        SELECT elem, idx FROM dedup LIMIT 50
    ) capped;

    UPDATE public.academy_teacher_links
    SET
        student_state = p_student_state,
        teacher_directives = v_merged_directives,
        teacher_name = COALESCE(v_teacher_name, v_existing.teacher_name),
        updated_at = v_now
    WHERE room_code = v_room;

    RETURN jsonb_build_object(
        'ok', true,
        'room_code', v_room,
        'teacher_directives', v_merged_directives,
        'teacher_name', COALESCE(v_teacher_name, v_existing.teacher_name),
        'last_teacher_seen_at', v_existing.last_teacher_seen_at,
        'updated_at', v_now
    );
END;
$$;

-- 2. Teacher fetches full student progress view after PIN hash verification
CREATE OR REPLACE FUNCTION public.fetch_teacher_monitor_view(
    p_room_code TEXT,
    p_teacher_pin_hash TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_room TEXT := upper(trim(coalesce(p_room_code, '')));
    v_pin TEXT := trim(coalesce(p_teacher_pin_hash, ''));
    v_now TIMESTAMPTZ := now();
    v_row public.academy_teacher_links%ROWTYPE;
BEGIN
    IF v_room = '' OR v_pin = '' THEN
        RETURN jsonb_build_object(
            'ok', false,
            'code', 'INVALID_INPUT',
            'error', 'Room code and PIN are required'
        );
    END IF;

    SELECT *
    INTO v_row
    FROM public.academy_teacher_links
    WHERE room_code = v_room
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'ok', false,
            'code', 'ROOM_NOT_FOUND',
            'error', 'Room not found'
        );
    END IF;

    IF v_row.teacher_pin_hash <> v_pin THEN
        RETURN jsonb_build_object(
            'ok', false,
            'code', 'INVALID_PIN',
            'error', 'Invalid teacher PIN'
        );
    END IF;

    UPDATE public.academy_teacher_links
    SET last_teacher_seen_at = v_now
    WHERE room_code = v_room;

    RETURN jsonb_build_object(
        'ok', true,
        'room_code', v_row.room_code,
        'student_state', v_row.student_state,
        'teacher_directives', COALESCE(v_row.teacher_directives, '[]'::jsonb),
        'teacher_name', v_row.teacher_name,
        'last_teacher_seen_at', v_now,
        'updated_at', v_row.updated_at
    );
END;
$$;

-- 3. Teacher submits a live directive / priority lesson update to the student room
CREATE OR REPLACE FUNCTION public.submit_teacher_directive(
    p_room_code TEXT,
    p_teacher_pin_hash TEXT,
    p_teacher_name TEXT,
    p_directive JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_room TEXT := upper(trim(coalesce(p_room_code, '')));
    v_pin TEXT := trim(coalesce(p_teacher_pin_hash, ''));
    v_teacher_name TEXT := NULLIF(trim(coalesce(p_teacher_name, '')), '');
    v_now TIMESTAMPTZ := now();
    v_row public.academy_teacher_links%ROWTYPE;
    v_next_directives JSONB := '[]'::jsonb;
BEGIN
    IF v_room = '' OR v_pin = '' THEN
        RETURN jsonb_build_object(
            'ok', false,
            'code', 'INVALID_INPUT',
            'error', 'Room code and PIN are required'
        );
    END IF;

    IF p_directive IS NULL OR jsonb_typeof(p_directive) <> 'object' OR coalesce(p_directive->>'id', '') = '' THEN
        RETURN jsonb_build_object(
            'ok', false,
            'code', 'INVALID_DIRECTIVE',
            'error', 'Directive object with id is required'
        );
    END IF;

    SELECT *
    INTO v_row
    FROM public.academy_teacher_links
    WHERE room_code = v_room
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'ok', false,
            'code', 'ROOM_NOT_FOUND',
            'error', 'Room not found'
        );
    END IF;

    IF v_row.teacher_pin_hash <> v_pin THEN
        RETURN jsonb_build_object(
            'ok', false,
            'code', 'INVALID_PIN',
            'error', 'Invalid teacher PIN'
        );
    END IF;

    WITH combined AS (
        SELECT p_directive AS elem, 0 AS ord
        UNION ALL
        SELECT elem, idx::int AS ord
        FROM jsonb_array_elements(COALESCE(v_row.teacher_directives, '[]'::jsonb)) WITH ORDINALITY AS t(elem, idx)
        WHERE COALESCE(elem->>'id', '') <> ''
          AND (elem->>'id') <> (p_directive->>'id')
    )
    SELECT COALESCE(jsonb_agg(elem ORDER BY ord ASC), '[]'::jsonb)
    INTO v_next_directives
    FROM (
        SELECT elem, ord FROM combined LIMIT 50
    ) capped;

    UPDATE public.academy_teacher_links
    SET
        teacher_directives = v_next_directives,
        teacher_name = COALESCE(v_teacher_name, v_row.teacher_name),
        last_teacher_seen_at = v_now,
        updated_at = v_now
    WHERE room_code = v_room;

    RETURN jsonb_build_object(
        'ok', true,
        'room_code', v_room,
        'teacher_directives', v_next_directives,
        'teacher_name', COALESCE(v_teacher_name, v_row.teacher_name),
        'last_teacher_seen_at', v_now,
        'updated_at', v_now
    );
END;
$$;

-- 4. Rotate room PIN securely (verifies old PIN hash before replacing)
CREATE OR REPLACE FUNCTION public.rotate_teacher_pin(
    p_room_code TEXT,
    p_old_pin_hash TEXT,
    p_new_pin_hash TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_room TEXT := upper(trim(coalesce(p_room_code, '')));
    v_old TEXT := trim(coalesce(p_old_pin_hash, ''));
    v_new TEXT := trim(coalesce(p_new_pin_hash, ''));
    v_now TIMESTAMPTZ := now();
    v_row public.academy_teacher_links%ROWTYPE;
BEGIN
    IF v_room = '' OR v_old = '' OR length(v_new) < 16 THEN
        RETURN jsonb_build_object(
            'ok', false,
            'code', 'INVALID_PIN_FORMAT',
            'error', 'Valid room code, old PIN hash, and new PIN hash are required'
        );
    END IF;

    SELECT *
    INTO v_row
    FROM public.academy_teacher_links
    WHERE room_code = v_room
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'ok', false,
            'code', 'ROOM_NOT_FOUND',
            'error', 'Room not found'
        );
    END IF;

    IF v_row.teacher_pin_hash <> v_old THEN
        RETURN jsonb_build_object(
            'ok', false,
            'code', 'INVALID_PIN',
            'error', 'Old PIN does not match'
        );
    END IF;

    UPDATE public.academy_teacher_links
    SET
        teacher_pin_hash = v_new,
        updated_at = v_now
    WHERE room_code = v_room;

    RETURN jsonb_build_object(
        'ok', true,
        'room_code', v_room,
        'updated_at', v_now
    );
END;
$$;

REVOKE ALL ON FUNCTION public.upsert_student_monitor_snapshot(TEXT, TEXT, JSONB) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.fetch_teacher_monitor_view(TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.submit_teacher_directive(TEXT, TEXT, TEXT, JSONB) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.rotate_teacher_pin(TEXT, TEXT, TEXT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.upsert_student_monitor_snapshot(TEXT, TEXT, JSONB) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fetch_teacher_monitor_view(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_teacher_directive(TEXT, TEXT, TEXT, JSONB) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rotate_teacher_pin(TEXT, TEXT, TEXT) TO anon, authenticated;
