-- Fix admin policies to ensure they work correctly
-- This migration fixes RLS policies to allow admins full access
-- IMPORTANT: Creates a SECURITY DEFINER function to avoid infinite recursion in RLS policies

-- STEP 1: Create the admin check function FIRST (before any policies that use it)
-- This function bypasses RLS to check admin status without causing recursion
CREATE OR REPLACE FUNCTION public.is_user_admin(user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public."userProfile"
    WHERE "UserID" = user_id
    AND is_admin = TRUE
  );
END;
$$;

-- STEP 2: Drop existing policies that might cause recursion
DROP POLICY IF EXISTS "Users can view own incidents" ON public."incidentProfile";
DROP POLICY IF EXISTS "Admins can view all incidents" ON public."incidentProfile";
DROP POLICY IF EXISTS "Admins can update all incidents" ON public."incidentProfile";
DROP POLICY IF EXISTS "Users can view own profile" ON public."userProfile";
DROP POLICY IF EXISTS "Admins can view any profile" ON public."userProfile";
DROP POLICY IF EXISTS "Admins can view AdminProfile" ON public."AdminProfile";

-- STEP 3: Create incidentProfile policies
-- Policy for users to view their own incidents
CREATE POLICY "Users can view own incidents" 
  ON public."incidentProfile" 
  FOR SELECT 
  USING (
    auth.uid() = user_id 
    OR anonymous = TRUE
  );

-- Policy for admins to view all incidents (uses function to avoid recursion)
CREATE POLICY "Admins can view all incidents"
  ON public."incidentProfile"
  FOR SELECT
  USING (public.is_user_admin(auth.uid()));

-- Policy for admins to update all incidents (uses function to avoid recursion)
CREATE POLICY "Admins can update all incidents"
  ON public."incidentProfile"
  FOR UPDATE
  USING (public.is_user_admin(auth.uid()));

-- STEP 4: Create userProfile policies
-- Policy for users to view their own profile
CREATE POLICY "Users can view own profile" 
  ON public."userProfile" 
  FOR SELECT 
  USING (auth.uid() = "UserID");

-- Policy for admins to view any profile (uses function to avoid recursion)
CREATE POLICY "Admins can view any profile"
  ON public."userProfile"
  FOR SELECT
  USING (public.is_user_admin(auth.uid()));

-- STEP 5: Create AdminProfile policies
ALTER TABLE public."AdminProfile" ENABLE ROW LEVEL SECURITY;

-- Policy for admins to view AdminProfile (uses function to avoid recursion)
-- Note: Removed auth.users access to avoid permission issues
CREATE POLICY "Admins can view AdminProfile"
  ON public."AdminProfile"
  FOR SELECT
  TO authenticated
  USING (
    -- Check if user is admin using the function
    public.is_user_admin(auth.uid())
  );

-- STEP 6: Create send_incident_notification function (if it doesn't exist)
-- This function is called by triggers when incident status changes
-- Note: Using BIGINT for incident_id to match trigger calls, and TEXT for all text params
CREATE OR REPLACE FUNCTION public.send_incident_notification(
  p_incident_id BIGINT,
  p_message TEXT,
  p_title TEXT DEFAULT 'Incident Update'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_user_email TEXT;
BEGIN
  -- Get user ID from incident (cast BIGINT to INTEGER for the query)
  SELECT user_id INTO v_user_id
  FROM public."incidentProfile"
  WHERE id = p_incident_id::INTEGER
  AND anonymous = FALSE;

  IF v_user_id IS NULL THEN
    RETURN; -- Anonymous incident, no notification
  END IF;

  -- Get user email from userProfile instead of auth.users (avoids permission issues)
  SELECT "email address" INTO v_user_email
  FROM public."userProfile"
  WHERE "UserID" = v_user_id;

  IF v_user_email IS NULL THEN
    RETURN; -- No email found
  END IF;

  -- Insert notification record
  -- Note: target_user column is UUID type, so use v_user_id directly (no cast needed)
  INSERT INTO public.notification (
    target_user,
    title,
    message,
    type,
    incident_id
  ) VALUES (
    v_user_id,
    p_title,
    p_message,
    'incident_update',
    p_incident_id::INTEGER
  );

  -- Mark email as pending (will be sent by edge function)
  -- The email sending will be handled by a Supabase Edge Function
END;
$$;

-- STEP 7: Grant necessary permissions
GRANT SELECT ON public."userProfile" TO authenticated;
GRANT SELECT ON public."incidentProfile" TO authenticated;
GRANT SELECT ON public."AdminProfile" TO authenticated;
