import { Shield, Globe, User, LayoutDashboard, FileText, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NavLink } from "./NavLink";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useAdmin } from "@/hooks/use-admin";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navigation = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { isAdmin } = useAdmin();

  const languages = [
    { code: 'en', name: t('languages.en') },
    { code: 'bem', name: t('languages.bem') },
    { code: 'nya', name: t('languages.nya') },
    { code: 'toi', name: t('languages.toi') },
  ];

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <NavLink 
            to={isAdmin ? "/admin/dashboard" : "/"} 
            className="flex items-center gap-2 font-bold text-xl"
          >
            <Shield className="h-8 w-8 text-primary" />
            <span className="text-foreground">CYBER-TAP</span>
          </NavLink>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {isAdmin ? (
              // Admin Navigation Links
              <>
                <NavLink
                  to="/admin/dashboard"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  activeClassName="text-foreground font-medium"
                >
                  <LayoutDashboard className="h-4 w-4 inline mr-2" />
                  Dashboard
                </NavLink>
                <NavLink
                  to="/admin"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  activeClassName="text-foreground font-medium"
                >
                  <FileText className="h-4 w-4 inline mr-2" />
                  Manage Incidents
                </NavLink>
                <NavLink
                  to="/analytics"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  activeClassName="text-foreground font-medium"
                >
                  <BarChart3 className="h-4 w-4 inline mr-2" />
                  Analytics
                </NavLink>
              </>
            ) : (
              // Regular User Navigation Links
              <>
                <NavLink
                  to="/"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  activeClassName="text-foreground font-medium"
                >
                  {t('nav.home')}
                </NavLink>
                <NavLink
                  to="/education"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  activeClassName="text-foreground font-medium"
                >
                  {t('nav.learn')}
                </NavLink>
                <NavLink
                  to="/report"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  activeClassName="text-foreground font-medium"
                >
                  {t('nav.report')}
                </NavLink>
                <NavLink
                  to="/about"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  activeClassName="text-foreground font-medium"
                >
                  {t('nav.about')}
                </NavLink>
              </>
            )}
            
            {/* Desktop Language Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <Globe className="h-4 w-4" />
                  <span className="hidden lg:inline">{languages.find(lang => lang.code === i18n.language)?.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={i18n.language === lang.code ? "bg-accent" : ""}
                  >
                    {lang.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {user && (
              <NavLink to="/profile">
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </NavLink>
            )}

            {!isAdmin && (
              <NavLink to="/report">
                <Button>{t('nav.reportIncident')}</Button>
              </NavLink>
            )}
          </div>

          {/* Mobile - Language Selector Only */}
          <div className="md:hidden flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <Globe className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={i18n.language === lang.code ? "bg-accent" : ""}
                  >
                    {lang.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

      </div>
    </nav>
  );
};

export default Navigation;
