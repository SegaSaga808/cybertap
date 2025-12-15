import { useEffect, useState } from "react";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertTriangle, Shield, User, Search, Filter, MessageSquare, Send, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Incident {
  id: number;
  category: string | null;
  description: string | null;
  location: string | null;
  status: string | null;
  priority_level: string | null;
  created_at: string;
  user_id: string | null;
  anonymous: boolean | null;
  Assigned_to: string | null;
  evidence_url: string | null;
}

const Admin = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [filteredIncidents, setFilteredIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<string>("");
  const [updatePriority, setUpdatePriority] = useState<string>("");
  const [assignTo, setAssignTo] = useState<string>("unassigned");
  const [adminComment, setAdminComment] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [availableInvestigators, setAvailableInvestigators] = useState<string[]>([]);

  useEffect(() => {
    if (user) {
      fetchIncidents();
      fetchInvestigators();
    }
  }, [user]);

  useEffect(() => {
    filterIncidents();
  }, [incidents, searchTerm, statusFilter]);


  const fetchIncidents = async () => {
    try {
      setLoading(true);
      // Admins should see all incidents via RLS policies
      const { data, error } = await supabase
        .from('incidentProfile')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching incidents:', error);
        throw error;
      }

      setIncidents(data || []);
    } catch (error: any) {
      console.error('Error in fetchIncidents:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch incidents. Please ensure you have admin privileges.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchInvestigators = async () => {
    try {
      // Fetch list of available investigators from AdminProfile
      const { data, error } = await supabase
        .from('AdminProfile')
        .select('email, "First Name", "Last Name"')
        .eq('role', 'investigator');

      if (error) {
        console.error('Error fetching investigators:', error);
        // If RLS blocks access, use empty array (investigators are optional)
        setAvailableInvestigators([]);
        return;
      }

      if (data) {
        setAvailableInvestigators(data.map(admin => admin.email || '').filter(Boolean));
      } else {
        setAvailableInvestigators([]);
      }
    } catch (error) {
      console.error('Error fetching investigators:', error);
      setAvailableInvestigators([]);
    }
  };

  const filterIncidents = () => {
    let filtered = [...incidents];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(incident =>
        incident.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        incident.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        incident.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        incident.id.toString().includes(searchTerm)
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(incident => incident.status === statusFilter);
    }

    setFilteredIncidents(filtered);
  };

  const handleUpdateIncident = async () => {
    if (!selectedIncident || !user) return;

    setIsUpdating(true);
    try {
      const updates: any = {};
      const oldStatus = selectedIncident.status;
      
      if (updateStatus && updateStatus !== oldStatus) updates.status = updateStatus;
      if (updatePriority) updates.priority_level = updatePriority;
      if (assignTo && assignTo !== "unassigned") {
        updates.Assigned_to = assignTo;
      } else {
        updates.Assigned_to = null;
      }

      // Record the update in incident_updates table
      const updateRecord: any = {
        incident_id: selectedIncident.id,
        admin_id: user.id,
        old_status: oldStatus,
        new_status: updateStatus || oldStatus,
      };

      if (adminComment) {
        updateRecord.comment = adminComment;
      }

      // Update incident
      const { error: updateError } = await supabase
        .from('incidentProfile')
        .update(updates)
        .eq('id', selectedIncident.id);

      if (updateError) {
        console.error('Error updating incident:', updateError);
        // If it's a 404, it might be an RLS issue - provide helpful message
        if (updateError.code === 'PGRST116' || updateError.message?.includes('404')) {
          throw new Error('Unable to update incident. Please ensure you have admin privileges and the incident exists.');
        }
        throw updateError;
      }

      // Insert update record
      const { error: recordError } = await supabase
        .from('incident_updates')
        .insert(updateRecord);

      if (recordError) {
        console.error('Error recording update:', recordError);
        // Continue even if recording fails
      }

      // Get user email for notification (only if not anonymous)
      let userEmail = '';
      if (selectedIncident.user_id && !selectedIncident.anonymous) {
        // Get user email from auth.users or userProfile
        const { data: userProfile } = await supabase
          .from('userProfile')
          .select('"email address"')
          .eq('UserID', selectedIncident.user_id)
          .single();
        
        userEmail = userProfile?.['email address'] || '';
      }

      // Send notification and email
      if (selectedIncident.user_id && !selectedIncident.anonymous) {
        // Create notification record
        const notificationData: any = {
          target_user: selectedIncident.user_id,
          title: 'Incident Update',
          type: 'incident_update',
          incident_id: selectedIncident.id,
        };

        let notificationMessage = '';
        if (updateStatus && updateStatus !== oldStatus) {
          notificationMessage = `Your incident report (INC-${selectedIncident.id}) status has been updated to: ${updateStatus}`;
        } else {
          notificationMessage = `Your incident report (INC-${selectedIncident.id}) has been updated`;
        }

        if (adminComment) {
          notificationMessage += `\n\nAdmin Comment: ${adminComment}`;
        }

        notificationData.message = notificationMessage;

        await supabase
          .from('notification')
          .insert(notificationData);

        // Trigger email notification via edge function
        if (userEmail) {
          try {
            await supabase.functions.invoke('send-email-notification', {
              body: {
                email: userEmail,
                incidentId: selectedIncident.id,
                status: updateStatus || selectedIncident.status,
                comment: adminComment || undefined,
                title: 'Incident Update',
                message: notificationMessage,
              },
            });
          } catch (emailError) {
            console.error('Email notification error:', emailError);
            // Continue even if email fails - notification record is still created
          }
        }
      }

      toast({
        title: "Success",
        description: "Incident updated successfully. User has been notified.",
      });

      setIsUpdateDialogOpen(false);
      setAdminComment("");
      setUpdateStatus("");
      setUpdatePriority("");
      setAssignTo("unassigned");
      fetchIncidents();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update incident",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const openUpdateDialog = (incident: Incident) => {
    setSelectedIncident(incident);
    setUpdateStatus(incident.status || '');
    setUpdatePriority(incident.priority_level || '');
    setAssignTo(incident.Assigned_to || 'unassigned');
    setIsUpdateDialogOpen(true);
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'investigating':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800">Investigating</Badge>;
      case 'resolved':
        return <Badge variant="outline" className="bg-green-100 text-green-800">Resolved</Badge>;
      default:
        return <Badge variant="outline">{status || 'Unknown'}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string | null) => {
    switch (priority) {
      case 'high':
        return <Badge variant="destructive">High</Badge>;
      case 'medium':
        return <Badge variant="default">Medium</Badge>;
      case 'low':
        return <Badge variant="secondary">Low</Badge>;
      default:
        return <Badge variant="outline">{priority || 'Not Set'}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <main className="flex-1 pt-16">
          <div className="container mx-auto px-4 py-8">
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <main className="flex-1 pt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage incidents and assign cases to investigators</p>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search incidents by category, description, location, or ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="w-full md:w-48">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <Filter className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="investigating">Investigating</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="text-2xl font-bold">{incidents.length}</div>
                <p className="text-sm text-muted-foreground">Total Incidents</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-2xl font-bold">
                  {incidents.filter(i => i.status === 'pending').length}
                </div>
                <p className="text-sm text-muted-foreground">Pending</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-2xl font-bold">
                  {incidents.filter(i => i.status === 'investigating').length}
                </div>
                <p className="text-sm text-muted-foreground">Investigating</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-2xl font-bold">
                  {incidents.filter(i => i.status === 'resolved').length}
                </div>
                <p className="text-sm text-muted-foreground">Resolved</p>
              </CardContent>
            </Card>
          </div>

          {/* Incidents List */}
          <Card>
            <CardHeader>
              <CardTitle>Incidents ({filteredIncidents.length})</CardTitle>
              <CardDescription>Click on an incident to view details and update</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredIncidents.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No incidents found
                  </div>
                ) : (
                  filteredIncidents.map((incident) => (
                    <Card
                      key={incident.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => openUpdateDialog(incident)}
                    >
                      <CardContent className="p-4">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="font-semibold text-lg">INC-{incident.id}</span>
                              {getStatusBadge(incident.status)}
                              {getPriorityBadge(incident.priority_level)}
                              {incident.anonymous && (
                                <Badge variant="outline">Anonymous</Badge>
                              )}
                            </div>
                            <p className="font-medium text-primary mb-1">
                              {incident.category || 'Uncategorized'}
                            </p>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                              {incident.description}
                            </p>
                            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                              {incident.location && (
                                <span className="flex items-center gap-1">
                                  <AlertTriangle className="h-3 w-3" />
                                  {incident.location}
                                </span>
                              )}
                              <span>
                                {new Date(incident.created_at).toLocaleDateString()}
                              </span>
                              {incident.Assigned_to && (
                                <span className="flex items-center gap-1">
                                  <User className="h-3 w-3" />
                                  Assigned: {incident.Assigned_to}
                                </span>
                              )}
                            </div>
                          </div>
                          <Button variant="outline" onClick={(e) => {
                            e.stopPropagation();
                            openUpdateDialog(incident);
                          }}>
                            Update
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Update Dialog */}
      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Update Incident INC-{selectedIncident?.id}</DialogTitle>
            <DialogDescription>
              Update status, assign investigator, and add comments
            </DialogDescription>
          </DialogHeader>

          {selectedIncident && (
            <div className="space-y-4">
              <div>
                <Label>Category</Label>
                <p className="font-medium">{selectedIncident.category}</p>
              </div>

              <div>
                <Label>Description</Label>
                <p className="text-sm text-muted-foreground">{selectedIncident.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select value={updateStatus || selectedIncident.status || ''} onValueChange={setUpdateStatus}>
                    <SelectTrigger id="status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="investigating">Investigating</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Select value={updatePriority || selectedIncident.priority_level || ''} onValueChange={setUpdatePriority}>
                    <SelectTrigger id="priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="assignTo">Assign To Investigator</Label>
                <Select value={assignTo} onValueChange={setAssignTo}>
                  <SelectTrigger id="assignTo">
                    <SelectValue placeholder="Select investigator" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {availableInvestigators.map((investigator) => (
                      <SelectItem key={investigator} value={investigator}>
                        {investigator}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="comment">Admin Comment / Update</Label>
                <Textarea
                  id="comment"
                  placeholder="Add a comment or update for the user..."
                  value={adminComment}
                  onChange={(e) => setAdminComment(e.target.value)}
                  className="min-h-24"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  This comment will be sent to the user via email notification
                </p>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsUpdateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateIncident} disabled={isUpdating}>
                  {isUpdating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Update Incident
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;

