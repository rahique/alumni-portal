-- Alumni Portal MVP Schema
-- Safe to re-run: drops existing objects first, then recreates.

-- 1. Drop auth trigger (auth.users always exists)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- 2. Drop tables (CASCADE removes their triggers, policies, and indexes)
DROP TABLE IF EXISTS meetings CASCADE;
DROP TABLE IF EXISTS saved_alumni CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- 3. Drop functions
DROP FUNCTION IF EXISTS handle_new_user();
DROP FUNCTION IF EXISTS update_meetings_updated_at();

-- 4. Drop types
DROP TYPE IF EXISTS meeting_status CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;

-- 5. Create schema
CREATE TYPE user_role AS ENUM ('student', 'alumni');
CREATE TYPE meeting_status AS ENUM ('pending', 'confirmed', 'declined', 'completed', 'cancelled');

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role user_role NOT NULL,
  department TEXT NOT NULL,
  batch_year INTEGER NOT NULL,
  student_id TEXT,
  job_title TEXT,
  company TEXT,
  location TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE saved_alumni (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  alumni_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, alumni_id),
  CHECK (student_id <> alumni_id)
);

CREATE TABLE meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  alumni_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  meeting_date DATE NOT NULL,
  meeting_time TIME NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 30 CHECK (duration_minutes IN (15, 30, 45, 60)),
  status meeting_status NOT NULL DEFAULT 'pending',
  meeting_link TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_full_name ON profiles(full_name);
CREATE INDEX idx_saved_alumni_student ON saved_alumni(student_id);
CREATE INDEX idx_meetings_student ON meetings(student_id);
CREATE INDEX idx_meetings_alumni ON meetings(alumni_id);
CREATE INDEX idx_meetings_status ON meetings(status);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_alumni ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view alumni profiles"
  ON profiles FOR SELECT
  USING (role = 'alumni');

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Students can view own saved alumni"
  ON saved_alumni FOR SELECT
  TO authenticated
  USING (auth.uid() = student_id);

CREATE POLICY "Students can save alumni"
  ON saved_alumni FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = student_id
    AND EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'student')
    AND EXISTS (SELECT 1 FROM profiles WHERE id = alumni_id AND role = 'alumni')
  );

CREATE POLICY "Students can unsave alumni"
  ON saved_alumni FOR DELETE
  TO authenticated
  USING (auth.uid() = student_id);

CREATE POLICY "Participants can view meetings"
  ON meetings FOR SELECT
  TO authenticated
  USING (auth.uid() = student_id OR auth.uid() = alumni_id);

CREATE POLICY "Students can create meeting requests"
  ON meetings FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = student_id
    AND EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'student')
    AND EXISTS (SELECT 1 FROM profiles WHERE id = alumni_id AND role = 'alumni')
  );

CREATE POLICY "Alumni can update meeting requests"
  ON meetings FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = alumni_id
    AND EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'alumni')
  )
  WITH CHECK (auth.uid() = alumni_id);

CREATE POLICY "Meeting participants can view student profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    role = 'student'
    AND (
      EXISTS (SELECT 1 FROM meetings WHERE student_id = profiles.id AND alumni_id = auth.uid())
      OR EXISTS (SELECT 1 FROM meetings WHERE alumni_id = profiles.id AND student_id = auth.uid())
    )
  );

CREATE OR REPLACE FUNCTION update_meetings_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER meetings_updated_at
  BEFORE UPDATE ON meetings
  FOR EACH ROW
  EXECUTE FUNCTION update_meetings_updated_at();

CREATE OR REPLACE FUNCTION handle_new_user()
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
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email,
    (NEW.raw_user_meta_data->>'role')::user_role,
    COALESCE(NEW.raw_user_meta_data->>'department', ''),
    COALESCE((NEW.raw_user_meta_data->>'batch_year')::integer, EXTRACT(YEAR FROM NOW())::integer),
    NULLIF(NEW.raw_user_meta_data->>'student_id', ''),
    NULLIF(NEW.raw_user_meta_data->>'job_title', ''),
    NULLIF(NEW.raw_user_meta_data->>'company', '')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Auto-confirm email on signup (removes the email confirmation requirement)
CREATE OR REPLACE FUNCTION auto_confirm_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email_confirmed_at IS NULL THEN
    NEW.email_confirmed_at := NOW();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_auto_confirm
  BEFORE INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION auto_confirm_email();

-- Allow auth trigger to write profiles
GRANT USAGE ON SCHEMA public TO supabase_auth_admin;
GRANT ALL ON public.profiles TO supabase_auth_admin;
GRANT ALL ON public.saved_alumni TO supabase_auth_admin;
GRANT ALL ON public.meetings TO supabase_auth_admin;

-- Trigger functions must not be callable via the REST API (RPC)
REVOKE EXECUTE ON FUNCTION handle_new_user() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION update_meetings_updated_at() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION auto_confirm_email() FROM anon, authenticated, public;
