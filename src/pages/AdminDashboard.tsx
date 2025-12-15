import { useEffect, useState } from "react";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Shield, Users, TrendingUp, Clock, CheckCircle2, FileText, ArrowRight, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface DashboardStats {
  totalIncidents: number;
  pendingIncidents: number;
  investigatingIncidents: number;
  resolvedIncidents: number;
  recentIncidents: Array<{
    id: number;
    category: string | null;
    status: string | null;
    created_at: string;
  }>;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [stats, setStats] = useState<DashboardStats>({
    totalIncidents: 0,
    pendingIncidents: 0,
    investigatingIncidents: 0,
    resolvedIncidents: 0,
    recentIncidents: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);


  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all incidents for accurate counts
      const { data: allIncidents, error: allError } = await supabase
        .from('incidentProfile')
        .select('id, category, status, created_at')
        .order('created_at', { ascending: false });

      if (allError) {
        console.error('Error fetching all incidents:', allError);
        setError(allError.message || 'Failed to fetch incidents. Please check your admin privileges and database connection.');
        toast({
          title: "Error Loading Data",
          description: allError.message || "Failed to fetch dashboard data. Please ensure you have admin access.",
          variant: "destructive",
        });
        throw allError;
      }

      const total = allIncidents?.length || 0;
      const pending = allIncidents?.filter(i => i.status === 'pending').length || 0;
      const investigating = allIncidents?.filter(i => i.status === 'investigating').length || 0;
      const resolved = allIncidents?.filter(i => i.status === 'resolved').length || 0;

      // Get recent incidents (last 5)
      const recentIncidents = allIncidents?.slice(0, 5) || [];

      setStats({
        totalIncidents: total,
        pendingIncidents: pending,
        investigatingIncidents: investigating,
        resolvedIncidents: resolved,
        recentIncidents: recentIncidents.map(i => ({
          id: i.id,
          category: i.category,
          status: i.status,
          created_at: i.created_at,
        })),
      });
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      setError(error.message || 'An error occurred while loading dashboard data.');
      // Set empty stats on error to prevent crashes
      setStats({
        totalIncidents: 0,
        pendingIncidents: 0,
        investigatingIncidents: 0,
        resolvedIncidents: 0,
        recentIncidents: [],
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">Pending</Badge>;
      case 'investigating':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-300">Investigating</Badge>;
      case 'resolved':
        return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">Resolved</Badge>;
      default:
        return <Badge variant="outline">{status || 'Unknown'}</Badge>;
    }
  };

  const quickActions = [
    {
      icon: FileText,
      title: "Manage Incidents",
      description: "View and manage all reported incidents",
      action: () => navigate("/admin"),
      color: "bg-blue-500/10 text-blue-600 border-blue-200",
    },
    {
      icon: TrendingUp,
      title: "View Analytics",
      description: "See trends and statistics",
      action: () => navigate("/analytics"),
      color: "bg-purple-500/10 text-purple-600 border-purple-200",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      
      <main className="flex-1 pt-16 pb-6">
        <div className="container mx-auto px-4 py-6 md:py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground">Overview of platform activity and incident management</p>
          </div>

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Error Loading Dashboard</AlertTitle>
              <AlertDescription>
                {error}
                <br />
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-2"
                  onClick={() => {
                    setError(null);
                    fetchDashboardData();
                  }}
                >
                  Retry
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
            {loading ? (
              <>
                {[1, 2, 3, 4].map(i => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <Skeleton className="h-20 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : (
              <>
                <Card className="border-l-4 border-l-blue-500">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Total Incidents</p>
                        <p className="text-3xl font-bold">{stats.totalIncidents.toLocaleString()}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-blue-100">
                        <FileText className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-yellow-500">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Pending</p>
                        <p className="text-3xl font-bold">{stats.pendingIncidents.toLocaleString()}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-yellow-100">
                        <Clock className="h-6 w-6 text-yellow-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-blue-600">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Investigating</p>
                        <p className="text-3xl font-bold">{stats.investigatingIncidents.toLocaleString()}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-blue-100">
                        <Shield className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-green-500">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Resolved</p>
                        <p className="text-3xl font-bold">{stats.resolvedIncidents.toLocaleString()}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-green-100">
                        <CheckCircle2 className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Card
                  key={index}
                  className={`cursor-pointer transition-all hover:shadow-lg border-2 ${action.color}`}
                  onClick={action.action}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-lg ${action.color.replace('border-', 'bg-').replace('-200', '-100')}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-1">{action.title}</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          {action.description}
                        </p>
                        <div className="flex items-center text-sm font-medium">
                          <span>Go to</span>
                          <ArrowRight className="h-4 w-4 ml-1" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Recent Incidents */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Incidents</CardTitle>
              <CardDescription>Latest reported incidents requiring attention</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : stats.recentIncidents.length > 0 ? (
                <div className="space-y-4">
                  {stats.recentIncidents.map((incident) => (
                    <div
                      key={incident.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                      onClick={() => navigate(`/admin?incident=${incident.id}`)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <AlertTriangle className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold">INC-{incident.id}</p>
                          <p className="text-sm text-muted-foreground">
                            {incident.category || 'Uncategorized'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {getStatusBadge(incident.status)}
                        <span className="text-xs text-muted-foreground">
                          {new Date(incident.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                  <div className="pt-4">
                    <Button variant="outline" className="w-full" onClick={() => navigate("/admin")}>
                      View All Incidents
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No incidents reported yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;

