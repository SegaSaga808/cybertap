import { createContext, useContext, useEffect, useState } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate, useLocation } from "react-router-dom";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, firstName?: string, lastName?: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminChecked, setAdminChecked] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Helper function to check admin status and redirect
    const checkAdminAndRedirect = async (userId: string, userEmail: string | undefined, shouldRedirect: boolean = true) => {
      try {
        console.log("Checking admin status for user:", userId, userEmail);

        // Quick check: if email matches known admin, return early (before slow queries)
        if (userEmail) {
          const knownAdminEmails = ['chawanzimwale@gmail.com'];
          if (knownAdminEmails.includes(userEmail.toLowerCase())) {
            console.log("✓ User is admin (from known admin emails - quick check) - redirecting to admin dashboard");
            setAdminChecked(true);
            if (shouldRedirect) {
              navigate('/admin/dashboard', { replace: true });
            }
            return true;
          }
        }

        // Check if user is admin in userProfile
        const { data: userProfile, error: profileError } = await supabase
          .from("userProfile")
          .select("is_admin")
          .eq("UserID", userId)
          .single();

        if (profileError) {
          console.error("Error fetching userProfile:", profileError);
          console.error("userProfile error details:", {
            message: profileError.message,
            code: profileError.code,
            details: profileError.details,
            hint: profileError.hint
          });
        }

        if (userProfile && !profileError && 'is_admin' in userProfile && (userProfile as any).is_admin === true) {
          console.log("✓ User is admin (from userProfile) - redirecting to admin dashboard");
          setAdminChecked(true);
          if (shouldRedirect) {
            navigate('/admin/dashboard', { replace: true });
          }
          return true;
        }

        // Also check AdminProfile as fallback
        if (userEmail) {
          const { data: adminProfile, error: adminError } = await supabase
            .from("AdminProfile")
            .select("email")
            .eq("email", userEmail)
            .maybeSingle();

          if (adminError) {
            console.error("Error checking AdminProfile:", adminError);
            console.error("AdminProfile error details:", {
              message: adminError.message,
              code: adminError.code,
              details: adminError.details,
              hint: adminError.hint
            });

            // Fallback: check known admin emails if queries fail
            const knownAdminEmails = ['chawanzimwale@gmail.com'];
            if (knownAdminEmails.includes(userEmail.toLowerCase())) {
              console.log("✓ User is admin (from known admin emails fallback) - redirecting to admin dashboard");
              setAdminChecked(true);
              if (shouldRedirect) {
                navigate('/admin/dashboard', { replace: true });
              }
              return true;
            }
          }

          if (adminProfile) {
            console.log("✓ User is admin (from AdminProfile) - redirecting to admin dashboard");
            setAdminChecked(true);
            if (shouldRedirect) {
              navigate('/admin/dashboard', { replace: true });
            }
            return true;
          }

          // If userProfile query failed but AdminProfile doesn't exist, check known emails
          if (profileError && profileError.code) {
            const knownAdminEmails = ['chawanzimwale@gmail.com'];
            if (knownAdminEmails.includes(userEmail.toLowerCase())) {
              console.log("✓ User is admin (from known admin emails fallback) - redirecting to admin dashboard");
              setAdminChecked(true);
              if (shouldRedirect) {
                navigate('/admin/dashboard', { replace: true });
              }
              return true;
            }
          }
        }

        console.log("✗ User is not an admin - redirecting to home");
        setAdminChecked(true);
        if (shouldRedirect) {
          navigate('/home', { replace: true });
        }
        return false;
      } catch (error) {
        console.error("Error checking admin status:", error);
        // Fallback: check known admin emails on exception
        if (userEmail) {
          const knownAdminEmails = ['chawanzimwale@gmail.com'];
          if (knownAdminEmails.includes(userEmail.toLowerCase())) {
            console.log("✓ User is admin (from known admin emails fallback after exception) - redirecting to admin dashboard");
            setAdminChecked(true);
            if (shouldRedirect) {
              navigate('/admin/dashboard', { replace: true });
            }
            return true;
          }
        }
        setAdminChecked(true);
        if (shouldRedirect) {
          navigate('/home', { replace: true });
        }
        return false;
      }
    };

    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log("Auth state changed:", event, session?.user?.id);
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        setAdminChecked(false);

        // Redirect based on admin status on successful login
        if (event === 'SIGNED_IN' && session?.user) {
          console.log("User signed in, checking admin status...");
          // Always check admin status and redirect - don't redirect to /home first
          const isAdmin = await checkAdminAndRedirect(session.user.id, session.user.email, true);
          if (!isAdmin) {
            // Only redirect to /home if NOT admin (admin check already redirected)
            navigate('/home', { replace: true });
          }
        } else if (event === 'SIGNED_OUT') {
          setAdminChecked(false);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      console.log("Checking existing session:", session?.user?.id);
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        // Check admin status - redirect if on auth, home, or profile pages
        const shouldRedirect = ['/auth', '/home', '/profile'].includes(location.pathname);
        const isAdmin = await checkAdminAndRedirect(
          session.user.id,
          session.user.email,
          shouldRedirect
        );

        // If user is admin but on a non-admin page, redirect to admin dashboard
        if (isAdmin && ['/home', '/profile'].includes(location.pathname)) {
          console.log(`User is admin but on ${location.pathname} - redirecting to admin dashboard`);
          navigate('/admin/dashboard', { replace: true });
        }
      }

      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [navigate, location.pathname]);

  const signUp = async (email: string, password: string, firstName?: string, lastName?: string) => {
    try {
      const redirectUrl = `${window.location.origin}/home`;

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            first_name: firstName,
            last_name: lastName,
          }
        }
      });

      return { error };
    } catch (error) {
      return { error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      return { error };
    } catch (error) {
      return { error };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};