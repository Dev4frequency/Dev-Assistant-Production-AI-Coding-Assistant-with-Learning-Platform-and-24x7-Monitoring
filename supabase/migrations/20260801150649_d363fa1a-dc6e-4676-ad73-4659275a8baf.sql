
-- Performance indexes (concurrency / 1000+ users)
CREATE INDEX IF NOT EXISTS idx_module_progress_user ON public.module_progress(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS ux_module_progress_user_module ON public.module_progress(user_id, module_id);
CREATE INDEX IF NOT EXISTS idx_practice_attempts_user_created ON public.practice_attempts(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_assignment_sub_user ON public.assignment_submissions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conv_created ON public.messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_messages_user ON public.messages(user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_user_last ON public.conversations(user_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_daily_activity_user_day ON public.daily_activity(user_id, day DESC);
CREATE INDEX IF NOT EXISTS idx_monitor_events_user_created ON public.monitor_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_reco_user_created ON public.ai_recommendations(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_user ON public.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_user ON public.user_roles(user_id);

-- bump_activity is trigger-only: block direct calls from clients
CREATE OR REPLACE FUNCTION public.bump_activity(_user_id uuid, _kind text, _delta integer DEFAULT 1, _score integer DEFAULT 0)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE today DATE := (now() AT TIME ZONE 'utc')::date;
        prev DATE; cur INT; lng INT;
BEGIN
  IF auth.uid() IS NOT NULL AND auth.uid() <> _user_id THEN
    RAISE EXCEPTION 'not allowed';
  END IF;

  INSERT INTO public.daily_activity (user_id, day) VALUES (_user_id, today)
  ON CONFLICT (user_id, day) DO NOTHING;
  IF _kind = 'module_opened' THEN
    UPDATE public.daily_activity SET modules_opened = modules_opened + _delta WHERE user_id=_user_id AND day=today;
  ELSIF _kind = 'practice' THEN
    UPDATE public.daily_activity SET practice_attempts = practice_attempts + _delta, total_score = total_score + _score WHERE user_id=_user_id AND day=today;
  ELSIF _kind = 'assignment' THEN
    UPDATE public.daily_activity SET assignments_submitted = assignments_submitted + _delta WHERE user_id=_user_id AND day=today;
  ELSIF _kind = 'message' THEN
    UPDATE public.daily_activity SET messages_sent = messages_sent + _delta WHERE user_id=_user_id AND day=today;
  END IF;

  SELECT last_active_date, current_streak, longest_streak INTO prev, cur, lng FROM public.user_streaks WHERE user_id=_user_id;
  IF NOT FOUND THEN
    INSERT INTO public.user_streaks (user_id, current_streak, longest_streak, last_active_date)
    VALUES (_user_id, 1, 1, today);
  ELSE
    IF prev IS NULL OR prev < today - INTERVAL '1 day' THEN cur := 1;
    ELSIF prev = today - INTERVAL '1 day' THEN cur := cur + 1;
    END IF;
    IF cur > lng THEN lng := cur; END IF;
    UPDATE public.user_streaks SET current_streak=cur, longest_streak=lng, last_active_date=today, updated_at=now() WHERE user_id=_user_id;
  END IF;
END; $function$;

REVOKE ALL ON FUNCTION public.bump_activity(uuid, text, integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.trg_bump_practice() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.trg_bump_assignment() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.trg_bump_module() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.trg_bump_message() FROM PUBLIC, anon, authenticated;

-- Leaderboard: signed-in users only
REVOKE ALL ON FUNCTION public.get_leaderboard(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_leaderboard(integer) TO authenticated;
REVOKE ALL ON FUNCTION public.get_user_rank(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_user_rank(uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
