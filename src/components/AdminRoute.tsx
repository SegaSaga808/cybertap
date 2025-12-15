import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

export const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [checkingAdmin, setCheckingAdmin] = useState(true);

  // Timeout safeguard - if checking takes too long, assume not admin
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (checkingAdmin) {
        console.warn("Admin check timeout - assuming not admin");
        setIsAdmin(false);
        setCheckingAdmin(false);
      }
    }, 5000); // 5 second timeout

    return () => clearTimeout(timeout);
  }, [checkingAdmin]);

  const checkAdminStatus = useCallback(async () => {
    if (authLoading) {
      setCheckingAdmin(true);
      return;
    }

    if (!user) {
      setIsAdmin(false);
      setCheckingAdmin(false);
      return;
    }

    try {
      setCheckingAdmin(true);

      // Check if user is admin in userProfile
      const { data: userProfile, error: profileError } = await supabase
        .from("userProfile")
        .select("is_admin")
        .eq("UserID", user.id)
        .single();

      if (profileError) {
        console.error("Error fetching user profile:", profileError);
        // Continue to check AdminProfile as fallback
      }

      if (userProfile?.is_admin) {
        console.log("User is admin (from userProfile)");
        setIsAdmin(true);
        setCheckingAdmin(false);
        return;
      }

      // Also check AdminProfile table as fallback
      try {
        const { data: adminProfile, error: adminError } = await supabase
          .from("AdminProfile")
          .select("email")
          .eq("email", user.email)
          .maybeSingle(); // Use maybeSingle instead of single to avoid error on no rows

        if (adminError) {
          console.error("Error checking AdminProfile:", adminError);
        }

        if (adminProfile) {
          console.log("User is admin (from AdminProfile)");
          setIsAdmin(true);
        } else {
          console.log("User is not an admin");
          setIsAdmin(false);
        }
      } catch (adminError) {
        console.error("Error checking AdminProfile:", adminError);
        setIsAdmin(false);
      }
    } catch (error) {
      console.error("Error checking admin status:", error);
      setIsAdmin(false);
    } finally {
      setCheckingAdmin(false);
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (!authLoading) {
      checkAdminStatus();
    }
  }, [authLoading, checkAdminStatus]);

  // Redirect non-authenticated users to auth
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth", { replace: true });
    }
  }, [authLoading, user, navigate]);

  // Redirect non-admin users to home (use useEffect to avoid render-time navigation)
  useEffect(() => {
    if (!authLoading && !checkingAdmin && isAdmin === false && user) {
      navigate("/home", { replace: true });
    }
  }, [isAdmin, authLoading, checkingAdmin, user, navigate]);

  if (authLoading || checkingAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (isAdmin === false) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
          <p className="text-muted-foreground">Redirecting...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-semibold mb-2">Access Denied</p>
          <p className="text-muted-foreground">You do not have admin privileges.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

