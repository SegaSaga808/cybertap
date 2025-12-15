import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import BottomNav from "@/components/BottomNav";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { User, Mail, FileText, Settings, LogOut, AlertCircle, CheckCircle, Clock, Loader2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/hooks/use-admin";
import { useNavigate } from "react-router-dom";

interface UserProfile {
  "First Name": string | null;
  "Last Name": string | null;
  "email address": string | null;
  Date_Of_Birth: string | null;
  Gender: boolean | null;
}

interface Incident {
  id: number;
  category: string | null;
  status: string | null;
  created_at: string;
  description: string | null;
  location: string | null;
  anonymous: boolean | null;
}

const Profile = () => {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { isAdmin, checking } = useAdmin();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });

  // Redirect admins to admin dashboard
  useEffect(() => {
    if (!checking && isAdmin === true && user) {
      console.log("Profile page: User is admin, redirecting to admin dashboard");
      navigate("/admin/dashboard", { replace: true });
    }
  }, [isAdmin, checking, user, navigate]);

  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchIncidents();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      
      // Set a timeout to stop loading after 5 seconds even if query is still pending
      const timeoutId = setTimeout(() => {
        console.warn("Profile fetch taking too long - stopping load and using defaults");
        // Set fallback values so page can render
        setFormData({
          firstName: "",
          lastName: "",
          email: user?.email || "",
        });
        setLoading(false);
      }, 5000);

      const { data, error } = await supabase
        .from("userProfile")
        .select("*")
        .eq("UserID", user?.id)
        .single();

      clearTimeout(timeoutId);

      if (error) {
        console.error("Error fetching profile:", error);
        console.error("Profile error details:", {
          message: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint
        });
        // Continue with default values from user object
      }

      if (data) {
        setProfile(data);
        setFormData({
          firstName: data["First Name"] || "",
          lastName: data["Last Name"] || "",
          email: data["email address"] || user?.email || "",
        });
      } else {
        // No profile data, use user email as fallback
        setFormData({
          firstName: "",
          lastName: "",
          email: user?.email || "",
        });
      }
    } catch (error: any) {
      console.error("Error fetching profile:", error);
      // Use user email as fallback
      setFormData({
        firstName: "",
        lastName: "",
        email: user?.email || "",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchIncidents = async () => {
    try {
      const { data, error } = await supabase
        .from("incidentProfile")
        .select("*")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching incidents:", error);
        console.error("Incidents error details:", {
          message: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint
        });
        setIncidents([]); // Set empty array on error
        return;
      }

      setIncidents(data || []);
    } catch (error: any) {
      console.error("Error fetching incidents:", error);
      setIncidents([]); // Set empty array on error
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("userProfile")
        .update({
          "First Name": formData.firstName,
          "Last Name": formData.lastName,
          "email address": formData.email,
        })
        .eq("UserID", user?.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Profile updated successfully!",
      });
      setIsEditing(false);
      fetchProfile();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
  };

  const getStatusIcon = (status: string | null) => {
    switch (status) {
      case "resolved":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "investigating":
        return <Clock className="h-4 w-4 text-blue-500" />;
      case "pending":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string | null) => {
    const variants: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
      resolved: "default",
      investigating: "secondary",
      pending: "outline",
    };
    return variants[status || "pending"] || "outline";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const userName = formData.firstName || formData.lastName
    ? `${formData.firstName} ${formData.lastName}`.trim()
    : user?.email || "User";

  const initials = userName
    .split(" ")
    .map(n => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <main className="flex-1 pt-16 pb-16 md:pb-0">
        <div className="container mx-auto px-4 py-8 md:py-12">
          {/* Profile Header */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                <Avatar className="h-24 w-24">
                  <AvatarImage src="" alt={userName} />
                  <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 text-center md:text-left">
                  <CardTitle className="text-2xl mb-2">{userName}</CardTitle>
                  <CardDescription className="flex flex-col gap-1">
                    <span className="flex items-center justify-center md:justify-start gap-2">
                      <Mail className="h-4 w-4" />
                      {formData.email}
                    </span>
                  </CardDescription>
                </div>
                <Button variant="outline" onClick={handleLogout} className="gap-2">
                  <LogOut className="h-4 w-4" />
                  {t('profile.logout')}
                </Button>
              </div>
            </CardHeader>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="incidents" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 md:w-auto md:inline-grid">
              <TabsTrigger value="incidents" className="gap-2">
                <FileText className="h-4 w-4" />
                {t('profile.myIncidents')}
              </TabsTrigger>
              <TabsTrigger value="settings" className="gap-2">
                <Settings className="h-4 w-4" />
                {t('profile.settings')}
              </TabsTrigger>
            </TabsList>

            {/* Incidents Tab */}
            <TabsContent value="incidents" className="space-y-4">
              {incidents.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">{t('profile.noIncidents')}</p>
                  </CardContent>
                </Card>
              ) : (
                incidents.map((incident) => (
                  <Card key={incident.id}>
                    <CardHeader>
                      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <CardTitle className="text-lg">INC-{incident.id}</CardTitle>
                            {getStatusIcon(incident.status)}
                          </div>
                          <CardDescription>{incident.description}</CardDescription>
                        </div>
                        <div className="flex flex-col items-start md:items-end gap-2">
                          <Badge variant={getStatusBadge(incident.status)}>
                            {incident.status || "pending"}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {new Date(incident.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-4 w-4" />
                          <span>Type: {incident.category || "Not specified"}</span>
                        </div>
                        {incident.location && (
                          <div className="flex items-center gap-2">
                            <span>Location: {incident.location}</span>
                          </div>
                        )}
                        {incident.anonymous && (
                          <Badge variant="outline" className="w-fit">
                            Anonymous Report
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings">
              <Card>
                <CardHeader>
                  <CardTitle>{t('profile.accountSettings')}</CardTitle>
                  <CardDescription>{t('profile.accountSettingsDesc')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="firstName"
                          value={formData.firstName}
                          onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                          disabled={!isEditing}
                          className="pl-9"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="lastName"
                          value={formData.lastName}
                          onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                          disabled={!isEditing}
                          className="pl-9"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">{t('profile.email')}</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          disabled={!isEditing}
                          className="pl-9"
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex gap-4">
                    {!isEditing ? (
                      <Button onClick={() => setIsEditing(true)}>{t('profile.editProfile')}</Button>
                    ) : (
                      <>
                        <Button onClick={handleSaveProfile} disabled={saving}>
                          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : t('profile.saveChanges')}
                        </Button>
                        <Button variant="outline" onClick={() => setIsEditing(false)} disabled={saving}>
                          {t('profile.cancel')}
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default Profile;