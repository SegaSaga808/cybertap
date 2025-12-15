import { useState } from "react";
import Navigation from "@/components/Navigation";
import BottomNav from "@/components/BottomNav";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertTriangle, Shield, Upload, Loader2, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";
import LocationPicker from "@/components/LocationPicker";

const reportSchema = z.object({
  category: z.string().min(1, "Please select a crime type"),
  description: z.string().min(10, "Please provide at least 10 characters"),
  location: z.string().optional(),
});

const Report = () => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const { user } = useAuth();
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const [formData, setFormData] = useState({
    category: "",
    incidentDate: "",
    location: "",
    description: "",
    financialLoss: "",
    suspectInfo: "",
    previousReport: "",
  });
  const [locationCoordinates, setLocationCoordinates] = useState<{ lat: number; lng: number } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const validFiles = files.filter(file => {
        const isValid = file.size <= 10 * 1024 * 1024; // 10MB
        if (!isValid) {
          toast({
            title: "File too large",
            description: `${file.name} exceeds 10MB limit`,
            variant: "destructive",
          });
        }
        return isValid;
      });
      setSelectedFiles(prev => [...prev, ...validFiles]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const uploadEvidence = async (incidentId: number): Promise<string[]> => {
    const uploadedUrls: string[] = [];
    
    for (const file of selectedFiles) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user?.id}/${incidentId}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError, data } = await supabase.storage
        .from('evidence_uploads')
        .upload(fileName, file);

      if (uploadError) {
        console.error("Upload error:", uploadError);
        throw uploadError;
      }

      if (data) {
        const { data: { publicUrl } } = supabase.storage
          .from('evidence_uploads')
          .getPublicUrl(fileName);
        
        uploadedUrls.push(publicUrl);
      }
    }

    return uploadedUrls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to submit a report",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Validate form data
      reportSchema.parse({
        category: formData.category,
        description: formData.description,
        location: formData.location,
      });

      // Insert the incident
      const { data: incident, error: insertError } = await supabase
        .from('incidentProfile')
        .insert({
          user_id: user.id,
          category: formData.category,
          description: formData.description,
          location: formData.location || null,
          anonymous: isAnonymous,
          status: 'pending',
          priority_level: 'medium',
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Upload evidence files if any
      let evidenceUrls: string[] = [];
      if (selectedFiles.length > 0 && incident) {
        evidenceUrls = await uploadEvidence(incident.id);
        
        // Update incident with evidence URLs
        await supabase
          .from('incidentProfile')
          .update({ evidence_url: evidenceUrls.join(',') })
          .eq('id', incident.id);
      }

      toast({
        title: "Report Submitted",
        description: `Your report has been submitted securely. Reference ID: INC-${incident?.id}`,
      });

      // Reset form
      setFormData({
        category: "",
        incidentDate: "",
        location: "",
        description: "",
        financialLoss: "",
        suspectInfo: "",
        previousReport: "",
      });
      setLocationCoordinates(null);
      setSelectedFiles([]);
      setIsAnonymous(false);

    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Validation Error",
          description: error.errors[0].message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: error.message || "Failed to submit report",
          variant: "destructive",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col pb-16 md:pb-0">
      <Navigation />
      
      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary to-accent py-16 text-white">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <AlertTriangle className="h-16 w-16 mx-auto mb-6" />
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                {t('report.title')}
              </h1>
              <p className="text-xl text-white/90">
                {t('report.subtitle')}
              </p>
            </div>
          </div>
        </section>

        {/* Alert */}
        <section className="py-8">
          <div className="container mx-auto px-4">
            <Alert className="max-w-3xl mx-auto bg-accent/10 border-accent">
              <Shield className="h-4 w-4 text-accent" />
              <AlertDescription>
                All reports are encrypted and handled confidentially. You can choose to remain anonymous. 
                In case of emergency, please contact local authorities immediately at 999.
              </AlertDescription>
            </Alert>
          </div>
        </section>

        {/* Report Form */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <Card className="max-w-3xl mx-auto">
              <CardHeader>
                <CardTitle>Incident Report Form</CardTitle>
                <CardDescription>
                  Please provide as much detail as possible to help us investigate
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Anonymous Reporting */}
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="anonymous" 
                      checked={isAnonymous}
                      onCheckedChange={(checked) => setIsAnonymous(checked as boolean)}
                    />
                    <label
                      htmlFor="anonymous"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Report anonymously (your identity will be protected)
                    </label>
                  </div>

                  {/* Incident Type */}
                  <div className="space-y-2">
                    <Label htmlFor="crimeType">Type of Cybercrime *</Label>
                    <Select 
                      required 
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                    >
                      <SelectTrigger id="crimeType">
                        <SelectValue placeholder="Select crime type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Mobile Money Fraud">Mobile Money Fraud</SelectItem>
                        <SelectItem value="Phishing">Phishing Attack</SelectItem>
                        <SelectItem value="Identity Theft">Identity Theft</SelectItem>
                        <SelectItem value="Cyberbullying">Cyberbullying</SelectItem>
                        <SelectItem value="Data Breach">Data Breach</SelectItem>
                        <SelectItem value="Online Scam">Online Scam</SelectItem>
                        <SelectItem value="Hacking">Hacking/Unauthorized Access</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Date of Incident */}
                  <div className="space-y-2">
                    <Label htmlFor="incidentDate">Date of Incident</Label>
                    <Input 
                      id="incidentDate" 
                      type="date" 
                      value={formData.incidentDate}
                      onChange={(e) => setFormData({ ...formData, incidentDate: e.target.value })}
                    />
                  </div>

                  {/* Location */}
                  <LocationPicker
                    value={formData.location}
                    coordinates={locationCoordinates}
                    onChange={(location, coordinates) => {
                      setFormData({ ...formData, location });
                      setLocationCoordinates(coordinates || null);
                    }}
                    placeholder="Search for a location or click on the map"
                  />

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="description">Detailed Description *</Label>
                    <Textarea 
                      id="description" 
                      required
                      placeholder="Please describe what happened, including dates, times, and any relevant details..."
                      className="min-h-32"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>

                  {/* Financial Loss */}
                  <div className="space-y-2">
                    <Label htmlFor="financialLoss">Estimated Financial Loss (if any)</Label>
                    <Input 
                      id="financialLoss" 
                      type="number" 
                      placeholder="0.00"
                      value={formData.financialLoss}
                      onChange={(e) => setFormData({ ...formData, financialLoss: e.target.value })}
                    />
                  </div>

                  {/* Suspect Information */}
                  <div className="space-y-2">
                    <Label htmlFor="suspectInfo">Suspect Information (if known)</Label>
                    <Textarea 
                      id="suspectInfo" 
                      placeholder="Phone numbers, usernames, email addresses, or any identifying information..."
                      className="min-h-24"
                      value={formData.suspectInfo}
                      onChange={(e) => setFormData({ ...formData, suspectInfo: e.target.value })}
                    />
                  </div>

                  {/* Evidence Upload */}
                  <div className="space-y-2">
                    <Label htmlFor="evidence">Evidence (Screenshots, Documents)</Label>
                    <div 
                      className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer"
                      onClick={() => document.getElementById('evidence')?.click()}
                    >
                      <Upload className="h-10 w-10 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mb-1">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground">
                        PNG, JPG, PDF up to 10MB
                      </p>
                      <Input 
                        id="evidence" 
                        type="file" 
                        className="hidden" 
                        multiple 
                        accept="image/*,.pdf"
                        onChange={handleFileChange}
                      />
                    </div>
                    
                    {selectedFiles.length > 0 && (
                      <div className="mt-4 space-y-2">
                        <Label>Selected Files:</Label>
                        {selectedFiles.map((file, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                            <span className="text-sm truncate">{file.name}</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFile(index)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Previous Report */}
                  <div className="space-y-2">
                    <Label htmlFor="previousReport">Have you reported this to any other authority?</Label>
                    <Select
                      value={formData.previousReport}
                      onValueChange={(value) => setFormData({ ...formData, previousReport: value })}
                    >
                      <SelectTrigger id="previousReport">
                        <SelectValue placeholder="Select option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="no">No</SelectItem>
                        <SelectItem value="police">Yes - Police</SelectItem>
                        <SelectItem value="zicta">Yes - ZICTA</SelectItem>
                        <SelectItem value="bank">Yes - Bank/Financial Institution</SelectItem>
                        <SelectItem value="other">Yes - Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4">
                    <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Shield className="mr-2 h-5 w-5" />
                          Submit Report Securely
                        </>
                      )}
                    </Button>
                  </div>

                  <p className="text-xs text-center text-muted-foreground">
                    By submitting this report, you confirm that the information provided is accurate to 
                    the best of your knowledge.
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
};

export default Report;