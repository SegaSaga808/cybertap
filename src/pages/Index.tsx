import Navigation from "@/components/Navigation";
import { Shield, Target, Book, Users, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const Index = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <main className="flex-1">
        {/* Minimal Hero Section */}
        <section className="pt-24 pb-12 md:pt-32 md:pb-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                {t('hero.title')}
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                {t('hero.subtitle')}
              </p>
              <Button 
                size="lg" 
                onClick={() => navigate("/auth")}
                className="text-lg px-8"
              >
                {t('hero.getStarted')}
              </Button>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto space-y-12">
              {/* Mission */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-6 w-6 text-primary" />
                    {t('about.mission')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    {t('about.missionDescription')}
                  </p>
                </CardContent>
              </Card>

              {/* What is CYBER-TAP */}
              <Card>
                <CardHeader>
                  <CardTitle>{t('about.whatIsCyberTap')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    {t('about.description1')}
                  </p>
                  <p className="text-muted-foreground">
                    {t('about.description2')}
                  </p>
                </CardContent>
              </Card>

              {/* Key Features */}
              <div>
                <h2 className="text-2xl font-bold mb-6">{t('about.keyFeatures')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">{t('about.features.secureReporting.title')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription>
                        {t('about.features.secureReporting.description')}
                      </CardDescription>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">{t('about.features.educational.title')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription>
                        {t('about.features.educational.description')}
                      </CardDescription>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">{t('about.features.availability.title')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription>
                        {t('about.features.availability.description')}
                      </CardDescription>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">{t('about.features.integration.title')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription>
                        {t('about.features.integration.description')}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Legal Framework */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Book className="h-6 w-6 text-primary" />
                    {t('about.legalFramework')}
                  </CardTitle>
                  <CardDescription>
                    {t('about.legalSubtitle')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">{t('about.cyberSecurityAct.title')}</h4>
                    <p className="text-muted-foreground text-sm">
                      {t('about.cyberSecurityAct.description')}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">{t('about.cyberCrimesAct.title')}</h4>
                    <p className="text-muted-foreground text-sm">
                      {t('about.cyberCrimesAct.description')}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Partners */}
              <div>
                <div className="text-center mb-6">
                  <Users className="h-10 w-10 mx-auto mb-4 text-primary" />
                  <h2 className="text-2xl font-bold mb-2">{t('about.partners')}</h2>
                  <p className="text-muted-foreground">
                    {t('about.partnersDescription')}
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <h3 className="font-semibold mb-2">{t('about.zicta.title')}</h3>
                      <p className="text-sm text-muted-foreground">
                        {t('about.zicta.description')}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <h3 className="font-semibold mb-2">{t('about.cyberAgency.title')}</h3>
                      <p className="text-sm text-muted-foreground">
                        {t('about.cyberAgency.description')}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <h3 className="font-semibold mb-2">{t('about.lawEnforcement.title')}</h3>
                      <p className="text-sm text-muted-foreground">
                        {t('about.lawEnforcement.description')}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Contact */}
              <Card>
                <CardHeader>
                  <CardTitle>{t('about.getInTouch')}</CardTitle>
                  <CardDescription>
                    {t('about.contactDescription')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p>
                    <strong>{t('about.emailLabel')}</strong>{" "}
                    <a href="mailto:support@cybertap.zm" className="text-primary hover:underline">
                      support@cybertap.zm
                    </a>
                  </p>
                  <p>
                    <strong>{t('about.phoneLabel')}</strong>{" "}
                    <a href="tel:+260999000000" className="text-primary hover:underline">
                      +260 999 000 000
                    </a>
                  </p>
                  <p className="text-sm text-muted-foreground mt-4">
                    {t('about.emergencyNote')}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Index;
