-- Add admin role check to userProfile
ALTER TABLE public."userProfile" 
  ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;

-- Create incident_updates table for tracking status changes and admin comments
CREATE TABLE IF NOT EXISTS public.incident_updates (
  id BIGSERIAL PRIMARY KEY,
  incident_id INTEGER NOT NULL REFERENCES public."incidentProfile"(id) ON DELETE CASCADE,
  admin_id UUID REFERENCES auth.users(id),
  old_status TEXT,
  new_status TEXT,
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on incident_updates
ALTER TABLE public.incident_updates ENABLE ROW LEVEL SECURITY;

-- Policy: Admins can view all updates, users can view updates for their incidents
CREATE POLICY "Users can view updates for their incidents"
  ON public.incident_updates
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public."incidentProfile"
      WHERE "incidentProfile".id = incident_updates.incident_id
      AND "incidentProfile".user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public."userProfile"
      WHERE "userProfile"."UserID" = auth.uid()
      AND "userProfile".is_admin = TRUE
    )
  );

-- Policy: Admins can insert updates
CREATE POLICY "Admins can insert updates"
  ON public.incident_updates
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public."userProfile"
      WHERE "userProfile"."UserID" = auth.uid()
      AND "userProfile".is_admin = TRUE
    )
  );

-- Update notification table to add more fields if needed
ALTER TABLE public.notification
  ADD COLUMN IF NOT EXISTS incident_id INTEGER REFERENCES public."incidentProfile"(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS read BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS email_sent BOOLEAN DEFAULT FALSE;

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public."userProfile"
    WHERE "UserID" = user_id
    AND is_admin = TRUE
  );
END;
$$;

-- Function to send email notification (placeholder - will be replaced by edge function)
CREATE OR REPLACE FUNCTION public.send_incident_notification(
  p_incident_id INTEGER,
  p_message TEXT,
  p_title TEXT DEFAULT 'Incident Update'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id UUID;
  v_user_email TEXT;
BEGIN
  -- Get user ID from incident
  SELECT user_id INTO v_user_id
  FROM public."incidentProfile"
  WHERE id = p_incident_id
  AND anonymous = FALSE;

  IF v_user_id IS NULL THEN
    RETURN; -- Anonymous incident, no notification
  END IF;

  -- Get user email
  SELECT email INTO v_user_email
  FROM auth.users
  WHERE id = v_user_id;

  IF v_user_email IS NULL THEN
    RETURN; -- No email found
  END IF;

  -- Insert notification record
  INSERT INTO public.notification (
    target_user,
    title,
    message,
    type,
    incident_id
  ) VALUES (
    v_user_id::TEXT,
    p_title,
    p_message,
    'incident_update',
    p_incident_id
  );

  -- Mark email as pending (will be sent by edge function)
  -- The email sending will be handled by a Supabase Edge Function
END;
$$;

-- Trigger function to send notification on status change
CREATE OR REPLACE FUNCTION public.notify_incident_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only send notification if status actually changed
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    PERFORM public.send_incident_notification(
      NEW.id,
      format('Your incident report (INC-%s) status has been updated to: %s', NEW.id, NEW.status),
      'Incident Status Update'
    );
  END IF;

  RETURN NEW;
END;
$$;

-- Create trigger for status changes
DROP TRIGGER IF EXISTS incident_status_change_notification ON public."incidentProfile";
CREATE TRIGGER incident_status_change_notification
  AFTER UPDATE OF status ON public."incidentProfile"
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION public.notify_incident_status_change();

-- Admin policies for incidentProfile
DROP POLICY IF EXISTS "Admins can view all incidents" ON public."incidentProfile";
CREATE POLICY "Admins can view all incidents"
  ON public."incidentProfile"
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public."userProfile"
      WHERE "userProfile"."UserID" = auth.uid()
      AND "userProfile".is_admin = TRUE
    )
  );

DROP POLICY IF EXISTS "Admins can update all incidents" ON public."incidentProfile";
CREATE POLICY "Admins can update all incidents"
  ON public."incidentProfile"
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public."userProfile"
      WHERE "userProfile"."UserID" = auth.uid()
      AND "userProfile".is_admin = TRUE
    )
  );

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_incident_profile_status ON public."incidentProfile"(status);
CREATE INDEX IF NOT EXISTS idx_incident_profile_category ON public."incidentProfile"(category);
CREATE INDEX IF NOT EXISTS idx_incident_profile_location ON public."incidentProfile"(location);
CREATE INDEX IF NOT EXISTS idx_incident_profile_created_at ON public."incidentProfile"(created_at);
CREATE INDEX IF NOT EXISTS idx_notification_target_user ON public.notification(target_user);
CREATE INDEX IF NOT EXISTS idx_notification_incident_id ON public.notification(incident_id);

