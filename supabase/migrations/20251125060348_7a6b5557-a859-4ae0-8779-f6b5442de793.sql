-- Check and add user_id to incidentProfile if not exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'incidentProfile' 
    AND column_name = 'user_id'
  ) THEN
    ALTER TABLE public."incidentProfile" 
      ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Set default status for incidents
ALTER TABLE public."incidentProfile" 
  ALTER COLUMN status SET DEFAULT 'pending';

-- Enable Row Level Security on userProfile
ALTER TABLE public."userProfile" ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist and recreate
DROP POLICY IF EXISTS "Users can view own profile" ON public."userProfile";
CREATE POLICY "Users can view own profile" 
  ON public."userProfile" 
  FOR SELECT 
  USING (auth.uid() = "UserID");

DROP POLICY IF EXISTS "Users can insert own profile" ON public."userProfile";
CREATE POLICY "Users can insert own profile" 
  ON public."userProfile" 
  FOR INSERT 
  WITH CHECK (auth.uid() = "UserID");

DROP POLICY IF EXISTS "Users can update own profile" ON public."userProfile";
CREATE POLICY "Users can update own profile" 
  ON public."userProfile" 
  FOR UPDATE 
  USING (auth.uid() = "UserID");

-- Enable Row Level Security on incidentProfile
ALTER TABLE public."incidentProfile" ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist and recreate
DROP POLICY IF EXISTS "Users can view own incidents" ON public."incidentProfile";
CREATE POLICY "Users can view own incidents" 
  ON public."incidentProfile" 
  FOR SELECT 
  USING (auth.uid() = user_id OR anonymous = true);

DROP POLICY IF EXISTS "Users can insert own incidents" ON public."incidentProfile";
CREATE POLICY "Users can insert own incidents" 
  ON public."incidentProfile" 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = public
AS $$
BEGIN
  INSERT INTO public."userProfile" ("UserID", "First Name", "Last Name", "email address")
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'first_name',
    NEW.raw_user_meta_data->>'last_name',
    NEW.email
  );
  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN
    -- Profile already exists, ignore
    RETURN NEW;
END;
$$;

-- Drop and recreate trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION public.handle_new_user();

-- Storage policies for evidence uploads
DROP POLICY IF EXISTS "Users can upload their own evidence" ON storage.objects;
CREATE POLICY "Users can upload their own evidence"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'evidence_uploads' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can view their own evidence" ON storage.objects;
CREATE POLICY "Users can view their own evidence"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'evidence_uploads' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage policies for user avatars
DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;
CREATE POLICY "Users can upload their own avatar"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'user_avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can view their own avatar" ON storage.objects;
CREATE POLICY "Users can view their own avatar"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'user_avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;
CREATE POLICY "Users can update their own avatar"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'user_avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can delete their own avatar" ON storage.objects;
CREATE POLICY "Users can delete their own avatar"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'user_avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );