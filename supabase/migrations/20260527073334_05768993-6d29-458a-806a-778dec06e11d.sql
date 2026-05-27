
-- Role enum
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin','user');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- user_roles table
CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS ur_select_own ON public.user_roles;
CREATE POLICY ur_select_own ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- has_role helper (security definer, prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Admin can read everything
DROP POLICY IF EXISTS admin_read_all ON public.profiles;
CREATE POLICY admin_read_all ON public.profiles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS admin_read_all ON public.module_progress;
CREATE POLICY admin_read_all ON public.module_progress FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS admin_read_all ON public.practice_attempts;
CREATE POLICY admin_read_all ON public.practice_attempts FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS admin_read_all ON public.assignment_submissions;
CREATE POLICY admin_read_all ON public.assignment_submissions FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS admin_read_all ON public.monitor_events;
CREATE POLICY admin_read_all ON public.monitor_events FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS admin_read_all ON public.conversations;
CREATE POLICY admin_read_all ON public.conversations FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS admin_read_all ON public.messages;
CREATE POLICY admin_read_all ON public.messages FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS admin_read_all ON public.daily_activity;
CREATE POLICY admin_read_all ON public.daily_activity FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS admin_read_all ON public.user_streaks;
CREATE POLICY admin_read_all ON public.user_streaks FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS admin_read_all ON public.ai_recommendations;
CREATE POLICY admin_read_all ON public.ai_recommendations FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
