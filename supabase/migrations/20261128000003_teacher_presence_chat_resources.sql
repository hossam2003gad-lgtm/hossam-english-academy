-- Hossam English Academy: Live Student Presence, Two-Way Teacher Chat & AI-Placed Teacher Resources
-- Run via Supabase SQL Editor or `supabase db push`

ALTER TABLE public.academy_teacher_links
    ADD COLUMN IF NOT EXISTS student_presence JSONB,
    ADD COLUMN IF NOT EXISTS teacher_chat_messages JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS teacher_resources JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 1. Extend upsert_student_monitor_snapshot to preserve & merge presence, chat messages (cap 100), and teacher resources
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
    v_merged_chat JSONB := '[]'::jsonb;
    v_initial_chat JSONB := '[]'::jsonb;
    v_merged_resources JSONB := '[]'::jsonb;
    v_initial_resources JSONB := '[]'::jsonb;
    v_next_presence JSONB := NULL;
    v_incoming_presence JSONB := NULL;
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
    IF jsonb_typeof(p_student_state->'studentPresence') = 'object' THEN
        v_incoming_presence := p_student_state->'studentPresence';
    END IF;

    SELECT *
    INTO v_existing
    FROM public.academy_teacher_links
    WHERE room_code = v_room
    FOR UPDATE;

    IF NOT FOUND THEN
        IF jsonb_typeof(p_student_state->'teacherDirectives') = 'array' THEN
            v_initial_directives := p_student_state->'teacherDirectives';
        END IF;
        IF jsonb_typeof(p_student_state->'teacherChatMessages') = 'array' THEN
            v_initial_chat := p_student_state->'teacherChatMessages';
        END IF;
        IF jsonb_typeof(p_student_state->'teacherResources') = 'array' THEN
            v_initial_resources := p_student_state->'teacherResources';
        END IF;

        INSERT INTO public.academy_teacher_links (
            room_code,
            teacher_pin_hash,
            student_state,
            teacher_directives,
            student_presence,
            teacher_chat_messages,
            teacher_resources,
            teacher_name,
            updated_at
        )
        VALUES (
            v_room,
            v_pin,
            p_student_state,
            v_initial_directives,
            v_incoming_presence,
            v_initial_chat,
            v_initial_resources,
            v_teacher_name,
            v_now
        );

        RETURN jsonb_build_object(
            'ok', true,
            'room_code', v_room,
            'teacher_directives', v_initial_directives,
            'student_presence', v_incoming_presence,
            'teacher_chat_messages', v_initial_chat,
            'teacher_resources', v_initial_resources,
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

    -- Merge directives by id keeping newest updatedAt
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

    -- Merge student_presence keeping newest lastSeenAt
    IF v_incoming_presence IS NULL THEN
        v_next_presence := v_existing.student_presence;
    ELSIF v_existing.student_presence IS NULL THEN
        v_next_presence := v_incoming_presence;
    ELSIF COALESCE(v_incoming_presence->>'lastSeenAt', '') >= COALESCE(v_existing.student_presence->>'lastSeenAt', '') THEN
        v_next_presence := v_incoming_presence;
    ELSE
        v_next_presence := v_existing.student_presence;
    END IF;

    -- Merge teacher_chat_messages deduplicated by id, sorted ascending by createdAt, capped at newest 100
    WITH combined_chat AS (
        SELECT elem, 1 AS src_prio, idx
        FROM jsonb_array_elements(COALESCE(v_existing.teacher_chat_messages, '[]'::jsonb)) WITH ORDINALITY AS t(elem, idx)
        UNION ALL
        SELECT elem, 2 AS src_prio, idx
        FROM jsonb_array_elements(
            CASE
                WHEN jsonb_typeof(p_student_state->'teacherChatMessages') = 'array'
                THEN p_student_state->'teacherChatMessages'
                ELSE '[]'::jsonb
            END
        ) WITH ORDINALITY AS s(elem, idx)
    ),
    dedup_chat AS (
        SELECT DISTINCT ON (elem->>'id')
            elem
        FROM combined_chat
        WHERE COALESCE(elem->>'id', '') <> ''
        ORDER BY
            elem->>'id',
            COALESCE(elem->>'createdAt', '') DESC,
            src_prio ASC,
            idx ASC
    ),
    newest_chat AS (
        SELECT elem
        FROM dedup_chat
        ORDER BY COALESCE(elem->>'createdAt', '') DESC
        LIMIT 100
    )
    SELECT COALESCE(
        jsonb_agg(elem ORDER BY COALESCE(elem->>'createdAt', '') ASC),
        '[]'::jsonb
    )
    INTO v_merged_chat
    FROM newest_chat;

    -- Merge teacher_resources deduplicated by id, sorted descending by createdAt, capped at 60
    WITH combined_res AS (
        SELECT elem, 1 AS src_prio, idx
        FROM jsonb_array_elements(COALESCE(v_existing.teacher_resources, '[]'::jsonb)) WITH ORDINALITY AS t(elem, idx)
        UNION ALL
        SELECT elem, 2 AS src_prio, idx
        FROM jsonb_array_elements(
            CASE
                WHEN jsonb_typeof(p_student_state->'teacherResources') = 'array'
                THEN p_student_state->'teacherResources'
                ELSE '[]'::jsonb
            END
        ) WITH ORDINALITY AS s(elem, idx)
    ),
    dedup_res AS (
        SELECT DISTINCT ON (elem->>'id')
            elem
        FROM combined_res
        WHERE COALESCE(elem->>'id', '') <> ''
        ORDER BY
            elem->>'id',
            COALESCE(elem->>'createdAt', '') DESC,
            src_prio ASC,
            idx ASC
    )
    SELECT COALESCE(
        jsonb_agg(elem ORDER BY COALESCE(elem->>'createdAt', '') DESC),
        '[]'::jsonb
    )
    INTO v_merged_resources
    FROM (
        SELECT elem FROM dedup_res LIMIT 60
    ) capped_res;

    UPDATE public.academy_teacher_links
    SET
        student_state = p_student_state,
        teacher_directives = v_merged_directives,
        student_presence = v_next_presence,
        teacher_chat_messages = v_merged_chat,
        teacher_resources = v_merged_resources,
        teacher_name = COALESCE(v_teacher_name, v_existing.teacher_name),
        updated_at = v_now
    WHERE room_code = v_room;

    RETURN jsonb_build_object(
        'ok', true,
        'room_code', v_room,
        'teacher_directives', v_merged_directives,
        'student_presence', v_next_presence,
        'teacher_chat_messages', v_merged_chat,
        'teacher_resources', v_merged_resources,
        'teacher_name', COALESCE(v_teacher_name, v_existing.teacher_name),
        'last_teacher_seen_at', v_existing.last_teacher_seen_at,
        'updated_at', v_now
    );
END;
$$;

-- 2. Extend fetch_teacher_monitor_view to also return live student_presence, teacher_chat_messages & teacher_resources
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
        'student_presence', COALESCE(v_row.student_presence, v_row.student_state->'studentPresence'),
        'teacher_chat_messages', COALESCE(v_row.teacher_chat_messages, v_row.student_state->'teacherChatMessages', '[]'::jsonb),
        'teacher_resources', COALESCE(v_row.teacher_resources, v_row.student_state->'teacherResources', '[]'::jsonb),
        'teacher_name', v_row.teacher_name,
        'last_teacher_seen_at', v_now,
        'updated_at', v_row.updated_at
    );
END;
$$;

-- 3. Teacher appends a chat message atomically to the supervision room
CREATE OR REPLACE FUNCTION public.submit_teacher_chat_message(
    p_room_code TEXT,
    p_teacher_pin_hash TEXT,
    p_message JSONB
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
    v_next_chat JSONB := '[]'::jsonb;
BEGIN
    IF v_room = '' OR v_pin = '' THEN
        RETURN jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'error', 'Room code and PIN are required');
    END IF;
    IF p_message IS NULL OR jsonb_typeof(p_message) <> 'object' OR coalesce(p_message->>'id', '') = '' THEN
        RETURN jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'error', 'Chat message object with id is required');
    END IF;

    SELECT * INTO v_row FROM public.academy_teacher_links WHERE room_code = v_room FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('ok', false, 'code', 'ROOM_NOT_FOUND', 'error', 'Room not found');
    END IF;
    IF v_row.teacher_pin_hash <> v_pin THEN
        RETURN jsonb_build_object('ok', false, 'code', 'INVALID_PIN', 'error', 'Invalid teacher PIN');
    END IF;

    WITH combined AS (
        SELECT p_message AS elem
        UNION ALL
        SELECT elem
        FROM jsonb_array_elements(COALESCE(v_row.teacher_chat_messages, '[]'::jsonb)) AS t(elem)
        WHERE COALESCE(elem->>'id', '') <> '' AND (elem->>'id') <> (p_message->>'id')
    ),
    newest AS (
        SELECT elem FROM combined ORDER BY COALESCE(elem->>'createdAt', '') DESC LIMIT 100
    )
    SELECT COALESCE(jsonb_agg(elem ORDER BY COALESCE(elem->>'createdAt', '') ASC), '[]'::jsonb)
    INTO v_next_chat
    FROM newest;

    UPDATE public.academy_teacher_links
    SET
        teacher_chat_messages = v_next_chat,
        last_teacher_seen_at = v_now,
        updated_at = v_now
    WHERE room_code = v_room;

    RETURN jsonb_build_object(
        'ok', true,
        'room_code', v_room,
        'teacher_chat_messages', v_next_chat,
        'last_teacher_seen_at', v_now,
        'updated_at', v_now
    );
END;
$$;

-- 4. Teacher attaches an AI-placed resource atomically to the supervision room
CREATE OR REPLACE FUNCTION public.submit_teacher_resource(
    p_room_code TEXT,
    p_teacher_pin_hash TEXT,
    p_resource JSONB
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
    v_next_resources JSONB := '[]'::jsonb;
BEGIN
    IF v_room = '' OR v_pin = '' THEN
        RETURN jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'error', 'Room code and PIN are required');
    END IF;
    IF p_resource IS NULL OR jsonb_typeof(p_resource) <> 'object' OR coalesce(p_resource->>'id', '') = '' THEN
        RETURN jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'error', 'Resource object with id is required');
    END IF;

    SELECT * INTO v_row FROM public.academy_teacher_links WHERE room_code = v_room FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('ok', false, 'code', 'ROOM_NOT_FOUND', 'error', 'Room not found');
    END IF;
    IF v_row.teacher_pin_hash <> v_pin THEN
        RETURN jsonb_build_object('ok', false, 'code', 'INVALID_PIN', 'error', 'Invalid teacher PIN');
    END IF;

    WITH combined AS (
        SELECT p_resource AS elem, 0 AS ord
        UNION ALL
        SELECT elem, idx::int AS ord
        FROM jsonb_array_elements(COALESCE(v_row.teacher_resources, '[]'::jsonb)) WITH ORDINALITY AS t(elem, idx)
        WHERE COALESCE(elem->>'id', '') <> '' AND (elem->>'id') <> (p_resource->>'id')
    )
    SELECT COALESCE(jsonb_agg(elem ORDER BY COALESCE(elem->>'createdAt', '') DESC, ord ASC), '[]'::jsonb)
    INTO v_next_resources
    FROM (
        SELECT elem, ord FROM combined LIMIT 60
    ) capped;

    UPDATE public.academy_teacher_links
    SET
        teacher_resources = v_next_resources,
        last_teacher_seen_at = v_now,
        updated_at = v_now
    WHERE room_code = v_room;

    RETURN jsonb_build_object(
        'ok', true,
        'room_code', v_room,
        'teacher_resources', v_next_resources,
        'last_teacher_seen_at', v_now,
        'updated_at', v_now
    );
END;
$$;

REVOKE ALL ON FUNCTION public.upsert_student_monitor_snapshot(TEXT, TEXT, JSONB) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.fetch_teacher_monitor_view(TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.submit_teacher_chat_message(TEXT, TEXT, JSONB) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.submit_teacher_resource(TEXT, TEXT, JSONB) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.upsert_student_monitor_snapshot(TEXT, TEXT, JSONB) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fetch_teacher_monitor_view(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_teacher_chat_message(TEXT, TEXT, JSONB) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_teacher_resource(TEXT, TEXT, JSONB) TO anon, authenticated;
