-- Fix auth trigger grants + make profile creation robust + backfill
-- Applied via Supabase MCP on 2026-07-22

GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role, supabase_auth_admin;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, service_role, supabase_auth_admin;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON public.profiles TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role, supabase_auth_admin;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, service_role, supabase_auth_admin;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id, full_name, email, role, department, batch_year,
    student_id, job_title, company
  ) VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(
      NULLIF(NEW.raw_user_meta_data->>'role', '')::user_role,
      'student'::user_role
    ),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'department', ''), 'Computer Science'),
    COALESCE(
      NULLIF(NEW.raw_user_meta_data->>'batch_year', '')::integer,
      NULLIF(NEW.raw_user_meta_data->>'graduation_year', '')::integer,
      EXTRACT(YEAR FROM NOW())::integer
    ),
    NULLIF(NEW.raw_user_meta_data->>'student_id', ''),
    NULLIF(NEW.raw_user_meta_data->>'job_title', ''),
    NULLIF(NEW.raw_user_meta_data->>'company', '')
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    email = EXCLUDED.email,
    role = EXCLUDED.role,
    department = EXCLUDED.department,
    batch_year = EXCLUDED.batch_year,
    student_id = COALESCE(EXCLUDED.student_id, public.profiles.student_id),
    job_title = COALESCE(EXCLUDED.job_title, public.profiles.job_title),
    company = COALESCE(EXCLUDED.company, public.profiles.company);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

INSERT INTO public.profiles (
  id, full_name, email, role, department, batch_year,
  student_id, job_title, company
)
SELECT
  u.id,
  COALESCE(NULLIF(u.raw_user_meta_data->>'full_name', ''), split_part(u.email, '@', 1)),
  u.email,
  COALESCE(NULLIF(u.raw_user_meta_data->>'role', '')::user_role, 'student'::user_role),
  COALESCE(NULLIF(u.raw_user_meta_data->>'department', ''), 'Computer Science'),
  COALESCE(
    NULLIF(u.raw_user_meta_data->>'batch_year', '')::integer,
    NULLIF(u.raw_user_meta_data->>'graduation_year', '')::integer,
    EXTRACT(YEAR FROM NOW())::integer
  ),
  NULLIF(u.raw_user_meta_data->>'student_id', ''),
  NULLIF(u.raw_user_meta_data->>'job_title', ''),
  NULLIF(u.raw_user_meta_data->>'company', '')
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;
