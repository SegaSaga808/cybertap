import { useEffect, useState } from "react";
import Navigation from "@/components/Navigation";
import BottomNav from "@/components/BottomNav";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, TrendingUp, MapPin, BarChart3, Shield, Clock, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, Legend, Tooltip } from "recharts";

interface AnalyticsData {
  totalIncidents: number;
  pendingIncidents: number;
  investigatingIncidents: number;
  resolvedIncidents: number;
  trends: Array<{ month: string; count: number }>;
  categoryBreakdown: Array<{ category: string; count: number }>;
  locationData: Array<{ location: string; count: number }>;
  statusDistribution: Array<{ status: string; count: number }>;
  recentTrends: Array<{ date: string; count: number }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const Analytics = () => {
  const { t } = useTranslation();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  useEffect(() => {
    setLoadingTimeout(false); // Reset timeout when timeRange changes
    fetchAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRange]);

  // Timeout to prevent infinite loading
  useEffect(() => {
    if (!loading) return; // Don't set timeout if not loading
    
    const timeout = setTimeout(() => {
      if (loading) {
        console.warn("Analytics loading timeout - showing empty state");
        setLoadingTimeout(true);
        setLoading(false);
        setAnalytics({
          totalIncidents: 0,
          pendingIncidents: 0,
          investigatingIncidents: 0,
          resolvedIncidents: 0,
          trends: [],
          categoryBreakdown: [],
          locationData: [],
          statusDistribution: [],
          recentTrends: [],
        });
      }
    }, 10000); // 10 second timeout
    
    return () => clearTimeout(timeout);
  }, [loading]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setLoadingTimeout(false); // Reset timeout flag when starting new fetch
      
      // Calculate date range
      const now = new Date();
      let startDate: Date | null = null;
      
      if (timeRange === '7d') {
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      } else if (timeRange === '30d') {
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      } else if (timeRange === '90d') {
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      }

      // Fetch all incidents with date filter
      let query = supabase.from('incidentProfile').select('*');
      if (startDate) {
        query = query.gte('created_at', startDate.toISOString());
      }
      
      const { data: incidents, error } = await query.order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching analytics:', error);
        throw error;
      }

      // Process data
      const totalIncidents = incidents?.length || 0;
      const pendingIncidents = incidents?.filter(i => i.status === 'pending').length || 0;
      const investigatingIncidents = incidents?.filter(i => i.status === 'investigating').length || 0;
      const resolvedIncidents = incidents?.filter(i => i.status === 'resolved').length || 0;

      // Monthly trends
      const monthMap = new Map<string, number>();
      incidents?.forEach(incident => {
        const date = new Date(incident.created_at);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        monthMap.set(monthKey, (monthMap.get(monthKey) || 0) + 1);
      });
      const trends = Array.from(monthMap.entries())
        .map(([month, count]) => ({ month, count }))
        .sort((a, b) => a.month.localeCompare(b.month))
        .slice(-12);

      // Category breakdown
      const categoryMap = new Map<string, number>();
      incidents?.forEach(incident => {
        if (incident.category) {
          categoryMap.set(incident.category, (categoryMap.get(incident.category) || 0) + 1);
        }
      });
      const categoryBreakdown = Array.from(categoryMap.entries())
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count);

      // Location data
      const locationMap = new Map<string, number>();
      incidents?.forEach(incident => {
        if (incident.location) {
          const location = incident.location.trim();
          locationMap.set(location, (locationMap.get(location) || 0) + 1);
        }
      });
      const locationData = Array.from(locationMap.entries())
        .map(([location, count]) => ({ location, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      // Status distribution
      const statusMap = new Map<string, number>();
      incidents?.forEach(incident => {
        const status = incident.status || 'pending';
        statusMap.set(status, (statusMap.get(status) || 0) + 1);
      });
      const statusDistribution = Array.from(statusMap.entries())
        .map(([status, count]) => ({ status, count }));

      // Recent trends (last 30 days)
      const dailyMap = new Map<string, number>();
      const recentStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      incidents?.forEach(incident => {
        const date = new Date(incident.created_at);
        if (date >= recentStart) {
          const dateKey = date.toISOString().split('T')[0];
          dailyMap.set(dateKey, (dailyMap.get(dateKey) || 0) + 1);
        }
      });
      const recentTrends = Array.from(dailyMap.entries())
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date));

      setAnalytics({
        totalIncidents,
        pendingIncidents,
        investigatingIncidents,
        resolvedIncidents,
        trends,
        categoryBreakdown,
        locationData,
        statusDistribution,
        recentTrends,
      });
    } catch (error: any) {
      console.error('Error fetching analytics:', error);
      console.error('Analytics error details:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      });
      // Set empty analytics on error to prevent crashes
      setAnalytics({
        totalIncidents: 0,
        pendingIncidents: 0,
        investigatingIncidents: 0,
        resolvedIncidents: 0,
        trends: [],
        categoryBreakdown: [],
        locationData: [],
        statusDistribution: [],
        recentTrends: [],
      });
    } finally {
      setLoading(false);
    }
  };

  // Show loading skeleton (but not if timeout occurred)
  if (loading && !loadingTimeout) {
    return (
      <div className="min-h-screen flex flex-col pb-16 md:pb-0">
        <Navigation />
        <main className="flex-1 pt-16 pb-20 md:pb-6">
          <div className="container mx-auto px-4 py-8">
            <Skeleton className="h-8 w-64 mb-4" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[1, 2, 3, 4].map(i => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-20 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
            <Skeleton className="h-96 w-full" />
          </div>
        </main>
        <BottomNav />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen flex flex-col pb-16 md:pb-0">
        <Navigation />
        <main className="flex-1 pt-16 pb-20 md:pb-6">
          <div className="container mx-auto px-4 py-8">
            <Card>
              <CardContent className="p-6">
                <p className="text-center text-muted-foreground">No data available</p>
              </CardContent>
            </Card>
          </div>
        </main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-16 md:pb-0">
      <Navigation />
      
      <main className="flex-1 pt-16 pb-20 md:pb-6">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Analytics Dashboard</h1>
            <p className="text-muted-foreground">Cybercrime trends and incident statistics</p>
            
            {/* Time Range Selector */}
            <div className="flex gap-2 mt-4">
              {(['7d', '30d', '90d', 'all'] as const).map(range => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    timeRange === range
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : range === '90d' ? '90 Days' : 'All Time'}
                </button>
              ))}
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Incidents</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.totalIncidents}</div>
                <p className="text-xs text-muted-foreground">All reported incidents</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                <Clock className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.pendingIncidents}</div>
                <p className="text-xs text-muted-foreground">Awaiting review</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Investigating</CardTitle>
                <Shield className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.investigatingIncidents}</div>
                <p className="text-xs text-muted-foreground">Under investigation</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Resolved</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.resolvedIncidents}</div>
                <p className="text-xs text-muted-foreground">Cases closed</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Recent Trends Line Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Trend Over Time</CardTitle>
                <CardDescription>Daily incident reports (Last 30 days)</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    count: {
                      label: "Incidents",
                      color: "hsl(var(--chart-1))",
                    },
                  }}
                  className="h-[300px] w-full"
                >
                  <LineChart data={analytics.recentTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line type="monotone" dataKey="count" stroke="#0088FE" strokeWidth={2} />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>

            {/* Status Distribution Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Status Distribution</CardTitle>
                <CardDescription>Breakdown by incident status</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    count: {
                      label: "Count",
                      color: "hsl(var(--chart-1))",
                    },
                  }}
                  className="h-[300px] w-full"
                >
                  <PieChart>
                    <Pie
                      data={analytics.statusDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ status, percent }) => `${status}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {analytics.statusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                  </PieChart>
                </ChartContainer>
              </CardContent>
            </Card>

            {/* Category Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Category Breakdown</CardTitle>
                <CardDescription>Incidents by cybercrime type</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    count: {
                      label: "Count",
                      color: "hsl(var(--chart-1))",
                    },
                  }}
                  className="h-[300px] w-full"
                >
                  <BarChart data={analytics.categoryBreakdown.slice(0, 8)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="category" 
                      angle={-45}
                      textAnchor="end"
                      height={100}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="#0088FE" />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>

            {/* Geographical Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Geographical Distribution</CardTitle>
                <CardDescription>Top locations by incident count</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.locationData.slice(0, 8).map((location, index) => (
                    <div key={location.location} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{location.location || 'Unknown'}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-32 bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full"
                            style={{
                              width: `${(location.count / analytics.locationData[0]?.count) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="text-sm font-semibold w-8 text-right">{location.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Monthly Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Trends</CardTitle>
              <CardDescription>Incident reports over the past 12 months</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  count: {
                    label: "Count",
                    color: "hsl(var(--chart-2))",
                  },
                }}
                className="h-[300px] w-full"
              >
                <BarChart data={analytics.trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="month" 
                    tickFormatter={(value) => {
                      const [year, month] = value.split('-');
                      return `${month}/${year.slice(2)}`;
                    }}
                  />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="#00C49F" />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default Analytics;

