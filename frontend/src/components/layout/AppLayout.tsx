import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Outlet, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  LayoutDashboard,
  Plus,
  Package,
  Settings,
  LogOut,
  Search,
  Sun,
  Moon,
  User,
  Menu,
  X,
  Bell,
  Layers
} from 'lucide-react';
import logo from '@/assets/hf-logo.png';
import { itemsAPI } from '@/lib/api';
import { Badge } from '@/components/ui/badge';

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [lowStockItems, setLowStockItems] = useState<any[]>([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const data = await itemsAPI.getAll();
        const items = data.items || [];
        const lowStock = items.filter((item: any) =>
          item.min_level && item.quantity <= item.min_level
        );
        setLowStockItems(lowStock);
      } catch (error) {
        console.error('Failed to fetch notifications', error);
      }
    };

    if (user) {
      fetchNotifications();
      // Poll every minute
      const interval = setInterval(fetchNotifications, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const menuItems = [
    { icon: LayoutDashboard, label: t('nav.dashboard'), path: '/dashboard' },
    { icon: Layers, label: t('nav.woodInventory') || 'Wood Inventory', path: '/wood-inventory' },
    { icon: Plus, label: t('nav.addItem'), path: '/add-item' },
    { icon: Package, label: t('nav.inventory'), path: '/inventory' },
    { icon: Settings, label: t('nav.settings'), path: '/settings' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/auth');
    setShowLogoutDialog(false);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`${sidebarOpen ? 'w-64' : 'w-0 lg:w-20'
          } bg-card border-r border-border transition-all duration-300 flex flex-col fixed lg:relative h-full z-50 lg:z-auto ${!sidebarOpen ? '-translate-x-full lg:translate-x-0' : 'translate-x-0'
          }`}
      >
        <div className="p-3 sm:p-4 flex items-center justify-between border-b border-border">
          {sidebarOpen && (
            <div className="flex items-center gap-2 sm:gap-3 animate-fade-in">
              <img src={logo} alt="H&F" className="w-8 h-8 sm:w-10 sm:h-10" />
              <span className="font-bold text-lg sm:text-xl">H&F</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`${!sidebarOpen ? 'mx-auto' : ''} h-9 w-9 sm:h-10 sm:w-10`}
          >
            {sidebarOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
          </Button>
        </div>

        <nav className="flex-1 p-3 sm:p-4 space-y-1 sm:space-y-2">
          {menuItems.map((item, index) => (
            <Button
              key={item.path}
              variant={location.pathname === item.path ? 'default' : 'ghost'}
              className={`w-full transition-all duration-200 ${sidebarOpen ? 'justify-start' : 'justify-center'} h-11 sm:h-10 hover-lift`}
              onClick={() => {
                navigate(item.path);
                if (window.innerWidth < 1024) setSidebarOpen(false);
              }}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <item.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${sidebarOpen ? 'mr-2 sm:mr-3' : ''}`} />
              {sidebarOpen && <span className="text-sm sm:text-base">{item.label}</span>}
            </Button>
          ))}
        </nav>

        <div className="p-3 sm:p-4 border-t border-border">
          <Button
            variant="destructive"
            className={`w-full ${sidebarOpen ? 'justify-start' : 'justify-center'} h-11 sm:h-10 transition-all duration-200`}
            onClick={() => setShowLogoutDialog(true)}
          >
            <LogOut className={`h-4 w-4 sm:h-5 sm:w-5 ${sidebarOpen ? 'mr-2 sm:mr-3' : ''}`} />
            {sidebarOpen && <span className="text-sm sm:text-base">{t('nav.logout')}</span>}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden w-full">
        {/* Header */}
        <header className="bg-card border-b border-border p-3 md:p-4">
          <div className="flex items-center justify-between gap-2 md:gap-4">
            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden h-9 w-9"
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Search - REMOVED */}
            <div className="flex-1" />

            {/* Actions */}
            <div className="flex items-center gap-1 md:gap-2">
              {/* Notifications */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="h-9 w-9 sm:h-10 sm:w-10 relative">
                    <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
                    {lowStockItems.length > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] text-destructive-foreground animate-pulse">
                        {lowStockItems.length}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <DropdownMenuLabel>{t('nav.notifications')}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {lowStockItems.length === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                      {t('nav.noNotifications')}
                    </div>
                  ) : (
                    <div className="max-h-80 overflow-y-auto">
                      {lowStockItems.map((item) => (
                        <DropdownMenuItem
                          key={item.id}
                          className="flex flex-col items-start gap-1 p-3 cursor-pointer"
                          onClick={() => navigate(`/edit-item/${item.id}`)}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="font-semibold">{item.name}</span>
                            <Badge variant="destructive" className="text-xs">
                              {t('nav.lowStockAlert')}
                            </Badge>
                          </div>
                          <div className="text-xs text-muted-foreground w-full flex justify-between">
                            <span>{t('common.quantity')}: {item.quantity} {item.unit}</span>
                            <span>Min: {item.min_level}</span>
                          </div>
                        </DropdownMenuItem>
                      ))}
                    </div>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Language Switcher */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="h-9 w-9 sm:h-10 sm:w-10" title={language === 'en' ? 'Change Language' : 'تغيير اللغة'}>
                    <span className="text-base sm:text-lg">{language === 'en' ? '🇬🇧' : '🇸🇦'}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{t('settings.language') || 'Language'}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setLanguage('en')}
                    className={language === 'en' ? 'bg-accent' : ''}
                  >
                    <span className="mr-2 text-lg">🇬🇧</span> English
                    {language === 'en' && <span className="ml-auto text-xs">✓</span>}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setLanguage('ar')}
                    className={language === 'ar' ? 'bg-accent' : ''}
                  >
                    <span className="mr-2 text-lg">🇸🇦</span> العربية
                    {language === 'ar' && <span className="ml-auto text-xs">✓</span>}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Theme Toggle */}
              <Button variant="outline" size="icon" onClick={toggleTheme} className="h-9 w-9 sm:h-10 sm:w-10">
                {theme === 'light' ? <Moon className="h-4 w-4 sm:h-5 sm:w-5" /> : <Sun className="h-4 w-4 sm:h-5 sm:w-5" />}
              </Button>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="h-9 w-9 sm:h-10 sm:w-10">
                    <User className="h-4 w-4 sm:h-5 sm:w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{user?.name}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/settings')}>
                    <Settings className="mr-2 h-4 w-4" />
                    {t('nav.settings')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowLogoutDialog(true)}>
                    <LogOut className="mr-2 h-4 w-4" />
                    {t('nav.logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-3 sm:p-4 md:p-6">
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('nav.logout')}</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to logout?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout}>{t('common.confirm')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AppLayout;
