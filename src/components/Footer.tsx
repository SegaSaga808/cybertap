import { Shield, Mail, Phone } from "lucide-react";
import { NavLink } from "./NavLink";
import { useTranslation } from "react-i18next";

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="bg-card border-t border-border mt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="h-8 w-8 text-primary" />
              <span className="font-bold text-xl">CYBER-TAP</span>
            </div>
            <p className="text-muted-foreground mb-4">
              {t('footer.tagline')}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">{t('footer.quickLinks')}</h3>
            <div className="flex flex-col gap-2">
              <NavLink to="/" className="text-muted-foreground hover:text-foreground transition-colors">
                {t('nav.home')}
              </NavLink>
              <NavLink to="/education" className="text-muted-foreground hover:text-foreground transition-colors">
                {t('nav.learn')}
              </NavLink>
              <NavLink to="/report" className="text-muted-foreground hover:text-foreground transition-colors">
                {t('nav.report')}
              </NavLink>
              <NavLink to="/about" className="text-muted-foreground hover:text-foreground transition-colors">
                {t('nav.about')}
              </NavLink>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-4">{t('footer.contact')}</h3>
            <div className="flex flex-col gap-3">
              <a href="tel:999" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                <Phone className="h-4 w-4" />
                <span className="text-sm">{t('footer.emergencyContact')}</span>
              </a>
              <a href="mailto:report@cybertap.zm" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                <Mail className="h-4 w-4" />
                <span className="text-sm">{t('footer.email')}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-muted-foreground text-sm">
            {t('footer.rights')}
          </p>
          <div className="flex gap-6 text-sm">
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              {t('footer.privacy')}
            </a>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              {t('footer.terms')}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
