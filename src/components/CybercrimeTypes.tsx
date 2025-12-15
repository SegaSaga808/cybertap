import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Smartphone, CreditCard, UserX, MessageSquare, Lock, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";


const CybercrimeTypes = () => {
  const { t } = useTranslation();

  const cybercrimeTypesLocal = [
    {
      icon: Smartphone,
      title: t('cybercrimeTypes.mobileMoneyFraud.title'),
      description: t('cybercrimeTypes.mobileMoneyFraud.description'),
      color: "text-primary"
    },
    {
      icon: CreditCard,
      title: t('cybercrimeTypes.onlineScams.title'),
      description: t('cybercrimeTypes.onlineScams.description'),
      color: "text-accent"
    },
    {
      icon: UserX,
      title: t('cybercrimeTypes.identityTheft.title'),
      description: t('cybercrimeTypes.identityTheft.description'),
      color: "text-destructive"
    },
    {
      icon: MessageSquare,
      title: t('cybercrimeTypes.cyberBullying.title'),
      description: t('cybercrimeTypes.cyberBullying.description'),
      color: "text-warning"
    },
    {
      icon: Lock,
      title: t('cybercrimeTypes.dataBreaches.title'),
      description: t('cybercrimeTypes.dataBreaches.description'),
      color: "text-primary"
    },
    {
      icon: Globe,
      title: t('cybercrimeTypes.socialMediaFraud.title'),
      description: t('cybercrimeTypes.socialMediaFraud.description'),
      color: "text-accent"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('cybercrimeTypes.title')}</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('cybercrimeTypes.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cybercrimeTypesLocal.map((crime, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg bg-muted mb-4 ${crime.color}`}>
                  <crime.icon className="h-6 w-6" />
                </div>
                <CardTitle>{crime.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">{crime.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CybercrimeTypes;
