import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, AlertTriangle, CheckCircle, Info, Lock, Eye } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "react-i18next";
import BottomNav from "@/components/BottomNav";

const Education = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col pb-16 md:pb-0">
      <Navigation />
      
      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary to-accent py-16 text-white">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <Shield className="h-16 w-16 mx-auto mb-6" />
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                {t('education.title')}
              </h1>
              <p className="text-xl text-white/90">
                {t('education.subtitle')}
              </p>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <Tabs defaultValue="prevention" className="max-w-5xl mx-auto">
              <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 mb-8">
                <TabsTrigger value="prevention">{t('education.tabs.prevention')}</TabsTrigger>
                <TabsTrigger value="types">{t('education.tabs.types')}</TabsTrigger>
                <TabsTrigger value="rights">{t('education.tabs.rights')}</TabsTrigger>
              </TabsList>

              {/* Prevention Tips */}
              <TabsContent value="prevention" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-6 w-6 text-accent" />
                      How to Protect Yourself Online
                    </CardTitle>
                    <CardDescription>
                      Follow these essential security practices to stay safe
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-3">
                      <CheckCircle className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold mb-1">Use Strong Passwords</h4>
                        <p className="text-muted-foreground">Create unique passwords for each account using a mix of letters, numbers, and symbols. Consider using a password manager.</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <CheckCircle className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold mb-1">Enable Two-Factor Authentication</h4>
                        <p className="text-muted-foreground">Add an extra layer of security to your accounts by requiring a second form of verification.</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <CheckCircle className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold mb-1">Verify Before You Click</h4>
                        <p className="text-muted-foreground">Be cautious of suspicious links in emails, messages, or social media. Verify the sender before clicking.</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <CheckCircle className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold mb-1">Keep Software Updated</h4>
                        <p className="text-muted-foreground">Regularly update your devices, apps, and antivirus software to protect against latest threats.</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <CheckCircle className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold mb-1">Secure Your Mobile Money</h4>
                        <p className="text-muted-foreground">Never share your PIN or OTP codes. Use biometric authentication when available.</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <CheckCircle className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold mb-1">Be Wary of Public Wi-Fi</h4>
                        <p className="text-muted-foreground">Avoid accessing sensitive accounts on public networks. Use a VPN when necessary.</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Warning Signs</AlertTitle>
                  <AlertDescription>
                    Be alert for unexpected password reset emails, suspicious account activity, 
                    or messages claiming urgent action is needed for your accounts.
                  </AlertDescription>
                </Alert>
              </TabsContent>

              {/* Cybercrime Types */}
              <TabsContent value="types" className="space-y-6">
                <div className="grid gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Mobile Money Fraud</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="mb-3">
                        Criminals use various tactics to steal from mobile money accounts:
                      </p>
                      <ul className="space-y-2 text-muted-foreground">
                        <li>• SIM swap attacks to gain control of your number</li>
                        <li>• Fake mobile money agents</li>
                        <li>• Social engineering to trick you into sharing PINs</li>
                        <li>• Phishing messages pretending to be from mobile money providers</li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Phishing Attacks</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="mb-3">
                        Phishing involves deceptive messages designed to steal your information:
                      </p>
                      <ul className="space-y-2 text-muted-foreground">
                        <li>• Fake emails from banks requesting account details</li>
                        <li>• SMS messages with suspicious links</li>
                        <li>• Fake websites mimicking legitimate services</li>
                        <li>• Urgent messages claiming account problems</li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Online Scams</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="mb-3">
                        Common scams targeting Zambians include:
                      </p>
                      <ul className="space-y-2 text-muted-foreground">
                        <li>• Fake investment opportunities promising high returns</li>
                        <li>• Romance scams on dating platforms</li>
                        <li>• Employment scams requesting upfront fees</li>
                        <li>• Fake lottery or prize winnings</li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Identity Theft</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="mb-3">
                        Criminals steal personal information to:
                      </p>
                      <ul className="space-y-2 text-muted-foreground">
                        <li>• Open fraudulent accounts in your name</li>
                        <li>• Apply for loans or credit cards</li>
                        <li>• Access your existing accounts</li>
                        <li>• Commit crimes using your identity</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Your Rights */}
              <TabsContent value="rights" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Info className="h-6 w-6 text-primary" />
                      Legal Framework
                    </CardTitle>
                    <CardDescription>
                      Your rights under Zambian cybersecurity laws
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-2">Cyber Security Act No. 3 of 2025</h4>
                      <p className="text-muted-foreground">
                        This act establishes the Zambia Cyber Security Agency and provides a framework 
                        for protecting critical information infrastructure, investigating cyber threats, 
                        and coordinating national cybersecurity efforts.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Cyber Crimes Act No. 4 of 2025</h4>
                      <p className="text-muted-foreground">
                        This act criminalizes various cyber offenses including unauthorized access to data, 
                        cyber fraud, identity theft, cyberbullying, and child exploitation online.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Your Rights as a Victim</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex gap-3">
                      <Lock className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold mb-1">Right to Report</h4>
                        <p className="text-muted-foreground">You have the right to report any cybercrime incident to authorities without fear.</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <Eye className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold mb-1">Right to Privacy</h4>
                        <p className="text-muted-foreground">Your personal information and identity can be protected during investigations.</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <Shield className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold mb-1">Right to Protection</h4>
                        <p className="text-muted-foreground">Law enforcement will take action to protect you from further harm.</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold mb-1">Right to Information</h4>
                        <p className="text-muted-foreground">You have the right to be informed about the progress of your case.</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Alert className="bg-accent/10 border-accent">
                  <Info className="h-4 w-4 text-accent" />
                  <AlertTitle>Need Help?</AlertTitle>
                  <AlertDescription>
                    If you've been a victim of cybercrime, report it immediately through our secure 
                    reporting system. The sooner you report, the better chance authorities have to 
                    investigate and prevent further incidents.
                  </AlertDescription>
                </Alert>
              </TabsContent>
            </Tabs>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
};

export default Education;
