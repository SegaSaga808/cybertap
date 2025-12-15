import Navigation from "@/components/Navigation";
import BottomNav from "@/components/BottomNav";
import { useTranslation } from "react-i18next";
import { useIsMobile } from "@/hooks/use-mobile";
import { AlertTriangle, BookOpen, Shield, Phone, ArrowRight, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useAdmin } from "@/hooks/use-admin";

const Home = () => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isAdmin, checking } = useAdmin();

  // ALL HOOKS MUST BE CALLED BEFORE ANY CONDITIONAL RETURNS
  // Show loading while checking admin status, but with a timeout to prevent infinite loading
  // If checking takes too long, assume not admin and show the home page
  const [adminCheckTimeout, setAdminCheckTimeout] = useState(false);
  
  const [stats, setStats] = useState([
    {
      icon: AlertTriangle,
      value: "0",
      label: t('home.reportedIncidents'),
      color: "text-red-500",
    },
    {
      icon: Shield,
      value: "0%",
      label: t('home.casesResolved'),
      color: "text-green-500",
    },
  ]);
  const [loading, setLoading] = useState(true);

  // Redirect admins to admin dashboard immediately - this is a backup redirect
  useEffect(() => {
    if (!checking && isAdmin === true && user) {
      console.log("Home page: User is admin, redirecting to admin dashboard");
      navigate("/admin/dashboard", { replace: true });
    }
  }, [isAdmin, checking, user, navigate]);
  
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (checking) {
        console.warn("Admin check taking too long on home page - showing home content");
        setAdminCheckTimeout(true);
      }
    }, 3000); // 3 second timeout for home page
    
    return () => clearTimeout(timeout);
  }, [checking]);

  useEffect(() => {
    fetchStatistics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      
      // Fetch all incidents
      const { data: incidents, error } = await supabase
        .from('incidentProfile')
        .select('status');

      if (error) throw error;

      const totalIncidents = incidents?.length || 0;
      const resolvedIncidents = incidents?.filter(i => i.status === 'resolved').length || 0;
      const resolvedPercentage = totalIncidents > 0 
        ? Math.round((resolvedIncidents / totalIncidents) * 100)
        : 0;

      // Format numbers with commas
      const formatNumber = (num: number) => {
        return num.toLocaleString('en-US');
      };

      setStats([
        {
          icon: AlertTriangle,
          value: formatNumber(totalIncidents),
          label: t('home.reportedIncidents'),
          color: "text-red-500",
        },
        {
          icon: Shield,
          value: `${resolvedPercentage}%`,
          label: t('home.casesResolved'),
          color: "text-green-500",
        },
      ]);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  // NOW WE CAN DO CONDITIONAL RETURNS AFTER ALL HOOKS
  // Show loading while checking admin status (but not if timeout occurred)
  if (checking && !adminCheckTimeout) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }
  
  // Don't render home page content if user is confirmed admin (they'll be redirected)
  // But if admin check timed out or failed, show home page anyway
  if (isAdmin === true && user && !adminCheckTimeout) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Redirecting to admin dashboard...</p>
        </div>
      </div>
    );
  }

  const quickActions = [
    {
      icon: AlertTriangle,
      title: t('nav.report'),
      subtitle: t('quickActions.victimized.description'),
      action: () => navigate("/report"),
      color: "bg-destructive/10 text-destructive border-destructive/20",
      iconBg: "bg-destructive/20"
    },
    {
      icon: BookOpen,
      title: t('nav.learn'),
      subtitle: t('quickActions.learnProtect.description'),
      action: () => navigate("/education"),
      color: "bg-accent/10 text-accent border-accent/20",
      iconBg: "bg-accent/20"
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      
      <main className="flex-1 pt-16 pb-20 md:pb-6">
        <div className="container mx-auto px-4 py-6 md:py-8">
          {/* Welcome Section - Mobile App Style */}
          <div className="mb-6 md:mb-8">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">
              {isMobile ? t('nav.home') : t('home.statistics')}
            </h1>
            {!isMobile && (
              <p className="text-muted-foreground">
                {t('home.statisticsDesc')}
              </p>
            )}
          </div>

          {/* Quick Actions - Main Focus for Mobile */}
          <div className="mb-6 md:mb-8">
            <h2 className="text-lg md:text-xl font-semibold mb-4">
              {isMobile ? 'Quick Actions' : t('quickActions.title')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Card 
                    key={index} 
                    className={`cursor-pointer transition-all hover:shadow-lg border-2 ${action.color}`}
                    onClick={action.action}
                  >
                    <CardContent className="p-4 md:p-6">
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-lg ${action.iconBg} flex-shrink-0`}>
                          <Icon className="h-6 w-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-lg mb-1">{action.title}</h3>
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                            {action.subtitle}
                          </p>
                          <div className="flex items-center text-sm font-medium">
                            <span>Go</span>
                            <ArrowRight className="h-4 w-4 ml-1" />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Statistics - Compact for Mobile */}
          <div className="mb-6 md:mb-8">
            {loading ? (
              <div className={`grid ${isMobile ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'} gap-3 md:gap-4`}>
                {[1, 2].map((i) => (
                  <Card key={i} className="border">
                    <CardContent className={isMobile ? "p-4" : "p-6"}>
                      <div className="flex items-center gap-3 md:gap-4">
                        <div className="p-2 md:p-3 rounded-lg bg-muted animate-pulse">
                          <div className="h-5 w-5 md:h-6 md:w-6 bg-muted-foreground/20 rounded" />
                        </div>
                        <div className="flex-1">
                          <div className="h-6 md:h-8 w-16 bg-muted-foreground/20 rounded animate-pulse mb-2" />
                          <div className="h-4 w-24 bg-muted-foreground/10 rounded animate-pulse" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <>
                {!isMobile && (
                  <h2 className="text-lg md:text-xl font-semibold mb-4">
                    {t('home.statistics')}
                  </h2>
                )}
                <div className={`grid ${isMobile ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'} gap-3 md:gap-4`}>
                  {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                      <Card key={index} className={`border ${!isMobile ? 'hover:shadow-md transition-shadow' : ''}`}>
                        <CardContent className={isMobile ? "p-4" : "p-6"}>
                          <div className="flex items-center gap-3 md:gap-4">
                            <div className={`p-2 md:p-3 rounded-lg bg-muted ${stat.color}`}>
                              <Icon className="h-5 w-5 md:h-6 md:w-6" />
                            </div>
                            <div className={isMobile ? "min-w-0 flex-1" : ""}>
                              <p className={`font-bold ${isMobile ? 'text-xl' : 'text-2xl'} ${isMobile ? 'truncate' : ''}`}>
                                {stat.value}
                              </p>
                              <p className={`text-muted-foreground ${isMobile ? 'text-xs line-clamp-2' : 'text-sm'}`}>
                                {stat.label}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Emergency Contact - Compact */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10 flex-shrink-0">
                  <Phone className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">{t('emergency.title')}</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    {t('emergency.description')}
                  </p>
                  <a href="tel:999">
                    <Button size="sm" variant="outline" className="w-full md:w-auto">
                      {t('emergency.button')}
                    </Button>
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default Home;
