import { Home, BookOpen, AlertTriangle, User, LayoutDashboard, FileText, BarChart3 } from "lucide-react";
import { NavLink } from "./NavLink";
import { useTranslation } from "react-i18next";
import { useAdmin } from "@/hooks/use-admin";

const BottomNav = () => {
  const { t } = useTranslation();
  const { isAdmin } = useAdmin();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border">
      {isAdmin ? (
        // Admin Mobile Navigation
        <div className="grid grid-cols-4 h-16">
          <NavLink
            to="/admin/dashboard"
            className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
            activeClassName="text-primary font-medium"
          >
            <LayoutDashboard className="h-5 w-5" />
            <span className="text-xs">Dashboard</span>
          </NavLink>
          
          <NavLink
            to="/admin"
            className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
            activeClassName="text-primary font-medium"
          >
            <FileText className="h-5 w-5" />
            <span className="text-xs">Incidents</span>
          </NavLink>
          
          <NavLink
            to="/analytics"
            className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
            activeClassName="text-primary font-medium"
          >
            <BarChart3 className="h-5 w-5" />
            <span className="text-xs">Analytics</span>
          </NavLink>
          
          <NavLink
            to="/profile"
            className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
            activeClassName="text-primary font-medium"
          >
            <User className="h-5 w-5" />
            <span className="text-xs">Profile</span>
          </NavLink>
        </div>
      ) : (
        // Regular User Mobile Navigation
        <div className="grid grid-cols-4 h-16">
          <NavLink
            to="/home"
            className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
            activeClassName="text-primary font-medium"
          >
            <Home className="h-5 w-5" />
            <span className="text-xs">{t('nav.home')}</span>
          </NavLink>
          
          <NavLink
            to="/education"
            className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
            activeClassName="text-primary font-medium"
          >
            <BookOpen className="h-5 w-5" />
            <span className="text-xs">{t('nav.learn')}</span>
          </NavLink>
          
          <NavLink
            to="/report"
            className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
            activeClassName="text-primary font-medium"
          >
            <AlertTriangle className="h-5 w-5" />
            <span className="text-xs">{t('nav.report')}</span>
          </NavLink>
          
          <NavLink
            to="/profile"
            className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
            activeClassName="text-primary font-medium"
          >
            <User className="h-5 w-5" />
            <span className="text-xs">Profile</span>
          </NavLink>
        </div>
      )}
    </nav>
  );
};

export default BottomNav;
