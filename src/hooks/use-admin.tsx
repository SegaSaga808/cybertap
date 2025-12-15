import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

export const useAdmin = () => {
  const { user, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    checkAdminStatus();
  }, [user, authLoading]);

  const checkAdminStatus = async () => {
    if (authLoading) {
      setChecking(true);
      return;
    }

    if (!user) {
      setIsAdmin(false);
      setChecking(false);
      return;
    }

    try {
      setChecking(true);
      console.log("[useAdmin] Checking admin status for user:", user.id, user.email);

      // Check if user is admin in userProfile with timeout
      const timeoutId = setTimeout(() => {
        console.warn("[useAdmin] Query timeout - assuming not admin for safety");
        setIsAdmin(false);
        setChecking(false);
      }, 3000);

      const { data: userProfile, error: profileError } = await supabase
        .from("userProfile")
        .select("is_admin")
        .eq("UserID", user.id)
        .single();

      clearTimeout(timeoutId);

      if (profileError) {
        console.error("[useAdmin] Error fetching userProfile:", profileError);
        console.error("[useAdmin] Error details:", {
          message: profileError.message,
          code: profileError.code,
          details: profileError.details,
          hint: profileError.hint
        });
        // PGRST116 is "not found" which is fine - user might not have a profile yet
        // Continue to check AdminProfile as fallback
      }

      if (userProfile?.is_admin === true) {
        console.log("[useAdmin] ✓ User is admin (from userProfile)");
        setIsAdmin(true);
        setChecking(false);
        return;
      }

      // If userProfile query failed with 500 error, try AdminProfile first as fallback
      // Also check AdminProfile table as fallback
      if (user.email) {
        try {
          const adminTimeoutId = setTimeout(() => {
            console.warn("[useAdmin] AdminProfile query timeout - checking known admin emails");
            // Fallback: check if email matches known admin emails
            const knownAdminEmails = ['chawanzimwale@gmail.com'];
            if (knownAdminEmails.includes(user.email.toLowerCase())) {
              console.log("[useAdmin] ✓ User is admin (from known admin emails fallback)");
              setIsAdmin(true);
            } else {
              setIsAdmin(false);
            }
            setChecking(false);
          }, 2000);

          const { data: adminProfile, error: adminError } = await supabase
            .from("AdminProfile")
            .select("email")
            .eq("email", user.email)
            .maybeSingle();

          clearTimeout(adminTimeoutId);

          if (adminError) {
            console.error("[useAdmin] Error checking AdminProfile:", adminError);
            console.error("[useAdmin] AdminProfile error details:", {
              message: adminError.message,
              code: adminError.code,
              details: adminError.details,
              hint: adminError.hint
            });

            // If both queries failed, check known admin emails as fallback
            const knownAdminEmails = ['chawanzimwale@gmail.com'];
            if (knownAdminEmails.includes(user.email.toLowerCase())) {
              console.log("[useAdmin] ✓ User is admin (from known admin emails fallback after query errors)");
              setIsAdmin(true);
              setChecking(false);
              return;
            }
          }

          if (adminProfile) {
            console.log("[useAdmin] ✓ User is admin (from AdminProfile)");
            setIsAdmin(true);
          } else {
            // If AdminProfile doesn't exist but userProfile query failed, check known emails
            if (profileError && profileError.code) {
              const knownAdminEmails = ['chawanzimwale@gmail.com'];
              if (knownAdminEmails.includes(user.email.toLowerCase())) {
                console.log("[useAdmin] ✓ User is admin (from known admin emails fallback)");
                setIsAdmin(true);
              } else {
                console.log("[useAdmin] ✗ User is not an admin");
                setIsAdmin(false);
              }
            } else {
              console.log("[useAdmin] ✗ User is not an admin");
              setIsAdmin(false);
            }
          }
        } catch (adminError) {
          console.error("[useAdmin] Error checking AdminProfile:", adminError);
          // Fallback: check known admin emails
          const knownAdminEmails = ['chawanzimwale@gmail.com'];
          if (knownAdminEmails.includes(user.email.toLowerCase())) {
            console.log("[useAdmin] ✓ User is admin (from known admin emails fallback after exception)");
            setIsAdmin(true);
          } else {
            setIsAdmin(false);
          }
        }
      } else {
        console.log("[useAdmin] ✗ User is not an admin (no email)");
        setIsAdmin(false);
      }
    } catch (error) {
      console.error("[useAdmin] Error checking admin status:", error);
      // On error, assume not admin (fail open for regular users)
      setIsAdmin(false);
    } finally {
      setChecking(false);
    }
  };

  return { isAdmin, checking };
};

