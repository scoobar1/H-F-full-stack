import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Package, AlertTriangle, TrendingUp, Archive, Search, Plus, Eye, Minus, X, DollarSign, Layers } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { itemsAPI, financeAPI } from '@/lib/api';
import { toast } from 'sonner';

interface Item {
  id: string;
  name: string;
  sku?: string;
  category?: string;
  quantity: number;
  unit: string;
  min_level?: number;
  max_level?: number;
  location?: string;
  selling_price?: number;
  currency?: string;
  images?: string[];
  created_at: string;
}

const Dashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredItems, setFilteredItems] = useState<Item[]>([]);
  const [showValueModal, setShowValueModal] = useState(false);
  const [totalPaid, setTotalPaid] = useState(0);
  const [totalRemaining, setTotalRemaining] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      fetchItems();
      fetchFinanceStats();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (searchTerm) {
      const filtered = items.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.sku && item.sku.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.category && item.category.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredItems(filtered);
    } else {
      setFilteredItems(items);
    }
  }, [searchTerm, items]);

  const fetchItems = async () => {
    try {
      setIsLoading(true);
      const data = await itemsAPI.getAll();
      setItems(data.items || []);
      setFilteredItems(data.items || []);
    } catch (error: any) {
      console.error('Error fetching items:', error);
      toast.error(error.message || 'Failed to load items');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchFinanceStats = async () => {
    try {
      const data = await financeAPI.getAll();
      const transactions = data.transactions || [];
      const paid = transactions.reduce((sum: number, t: any) => sum + (t.paid_amount || 0), 0);
      const remaining = transactions.reduce((sum: number, t: any) => sum + (t.remaining_amount || 0), 0);
      setTotalPaid(paid);
      setTotalRemaining(remaining);
    } catch (error) {
      console.error('Error fetching finance stats:', error);
    }
  };

  const handleUpdateQuantity = async (e: React.MouseEvent, item: Item, change: number) => {
    e.stopPropagation(); // Prevent card click
    const newQuantity = Math.max(0, item.quantity + change);

    // Optimistic update
    const updatedItems = items.map(i =>
      i.id === item.id ? { ...i, quantity: newQuantity } : i
    );
    setItems(updatedItems);

    // Update filtered items as well if search is active
    if (searchTerm) {
      setFilteredItems(updatedItems.filter(i =>
        i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (i.sku && i.sku.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (i.category && i.category.toLowerCase().includes(searchTerm.toLowerCase()))
      ));
    } else {
      setFilteredItems(updatedItems);
    }

    try {
      await itemsAPI.update(item.id, { quantity: newQuantity });
      toast.success(t('common.success'));
    } catch (error) {
      // Revert on error
      console.error('Error updating quantity:', error);
      toast.error(t('common.error'));
      setItems(items); // Revert to original state (would need previous state, but this is a simple revert attempt)
      // Ideally we should fetch items again or keep previous state
      fetchItems();
    }
  };

  // Calculate stats
  const totalItems = items.length;
  const categories = new Set(items.map(item => item.category).filter(Boolean));
  const totalCategories = categories.size;
  const lowStockItems = items.filter(item =>
    item.min_level && item.quantity <= item.min_level
  );
  const lowStockCount = lowStockItems.length;

  // Calculate total value
  const totalValue = items.reduce((sum, item) => {
    if (item.selling_price && item.quantity) {
      return sum + (item.selling_price * item.quantity);
    }
    return sum;
  }, 0);

  // Get recent items (last 5)
  const recentItems = [...items]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  // Get low stock items sorted by urgency
  const lowStockSorted = [...lowStockItems]
    .sort((a, b) => {
      const urgencyA = a.min_level ? (a.quantity / a.min_level) : 0;
      const urgencyB = b.min_level ? (b.quantity / b.min_level) : 0;
      return urgencyA - urgencyB;
    })
    .slice(0, 5);

  const getUrgencyColor = (item: Item) => {
    if (!item.min_level) return 'bg-secondary text-secondary-foreground';
    const ratio = item.quantity / item.min_level;
    if (ratio <= 0.5) return 'bg-destructive text-destructive-foreground';
    if (ratio <= 0.75) return 'bg-warning text-warning-foreground';
    return 'bg-secondary text-secondary-foreground';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatCurrency = (amount: number, currency: string = 'EGP') => {
    if (amount >= 1000) {
      return `${(amount / 1000).toFixed(1)}K ${currency}`;
    }
    return `${amount.toFixed(0)} ${currency}`;
  };

  const stats = [
    {
      title: t('dashboard.totalItems'),
      value: totalItems.toString(),
      icon: Package,
      trend: `+${recentItems.length} ${t('dashboard.trend.recent')}`,
      color: 'text-primary'
    },
    {
      title: t('dashboard.categories'),
      value: totalCategories.toString(),
      icon: Archive,
      trend: `${totalCategories} ${t('dashboard.trend.active')}`,
      color: 'text-accent'
    },
    {
      title: t('dashboard.lowStockItems'),
      value: lowStockCount.toString(),
      icon: AlertTriangle,
      trend: lowStockCount > 0 ? t('dashboard.trend.attention') : t('dashboard.trend.good'),
      color: 'text-warning'
    },
    {
      title: t('dashboard.totalValue'),
      value: formatCurrency(totalValue, 'EGP'),
      icon: TrendingUp,
      trend: t('dashboard.trend.inventory'),
      color: 'text-success',
      onClick: () => setShowValueModal(true),
      cursor: 'cursor-pointer'
    },
    {
      title: t('finance.title'),
      value: `${formatCurrency(totalPaid, 'EGP')} / ${formatCurrency(totalRemaining, 'EGP')}`,
      icon: DollarSign,
      trend: t('finance.received') + ' / ' + t('finance.remaining'),
      color: 'text-green-600',
      onClick: () => navigate('/finance'),
      cursor: 'cursor-pointer'
    },
    {
      title: t('nav.woodInventory'),
      value: t('dashboard.manageWood'),
      icon: Layers,
      trend: t('dashboard.woodStock'),
      color: 'text-amber-600',
      onClick: () => navigate('/wood-inventory'),
      cursor: 'cursor-pointer'
    },
  ];

  const getImageUrl = (imagePath?: string) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    if (imagePath.startsWith('/uploads')) {
      return `http://localhost:5000${imagePath}`;
    }
    return `http://localhost:5000/uploads/${imagePath}`;
  };

  return (
    <div className="space-y-4 sm:space-y-6 px-4 sm:px-0">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary to-accent p-4 sm:p-6 md:p-8 rounded-lg text-primary-foreground animate-slide-up">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-1 sm:mb-2">
              {t('dashboard.welcome')}, {user?.name}! 👋
            </h1>
            <p className="opacity-90 text-xs sm:text-sm md:text-base">
              {t('dashboard.subtitle')}
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => navigate('/add-item')}
            className="w-full sm:w-auto"
          >
            <Plus className="mr-2 h-4 w-4" />
            {t('nav.addItem')}
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder={t('nav.search')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat, index) => (
          <Card
            key={index}
            className={`hover-lift ${stat.cursor || ''}`}
            style={{ animationDelay: `${index * 100}ms` }}
            onClick={stat.onClick}
          >
            <CardContent className="p-3 sm:p-4 md:p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground truncate">{stat.title}</p>
                  <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold mt-1">{stat.value}</p>
                  <p className={`text-xs sm:text-sm mt-1 ${stat.color}`}>{stat.trend}</p>
                </div>
                <stat.icon className={`h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 lg:h-12 lg:w-12 ${stat.color} flex-shrink-0`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Additions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t('dashboard.recentItems')}</CardTitle>
            <Button variant="outline" size="sm" onClick={() => navigate('/inventory')}>
              {t('dashboard.viewAll')}
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading...</p>
              </div>
            ) : recentItems.length === 0 ? (
              <div className="text-center py-8">
                <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">{t('dashboard.noRecentItems')}</p>
                <Button className="mt-4" onClick={() => navigate('/add-item')}>
                  <Plus className="mr-2 h-4 w-4" />
                  {t('dashboard.addFirstItem')}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentItems.map((item, index) => {
                  const imageUrl = item.images && item.images.length > 0 ? getImageUrl(item.images[0]) : null;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-2.5 sm:p-3 rounded-lg hover:bg-muted transition-all duration-200 hover-lift cursor-pointer group"
                      onClick={() => navigate(`/edit-item/${item.id}`)}
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="flex-shrink-0 w-12 h-12 sm:w-16 sm:h-16 rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.nextElementSibling!.classList.remove('hidden');
                            }}
                          />
                        ) : null}
                        <div className={`${imageUrl ? 'hidden' : ''} text-2xl sm:text-3xl`}>
                          <Package className="h-6 w-6 text-muted-foreground" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm sm:text-base truncate">{item.name}</h3>
                        <p className="text-xs sm:text-sm text-muted-foreground truncate">
                          {item.category ? t(`category.${item.category}`) : t('category.other')}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0 flex flex-col items-end gap-1">
                        <div className="flex items-center gap-2 bg-secondary/50 rounded-md p-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 hover:bg-background rounded-full"
                            onClick={(e) => handleUpdateQuantity(e, item, -1)}
                            disabled={item.quantity <= 0}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="font-semibold text-sm w-8 text-center">{item.quantity}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 hover:bg-background rounded-full"
                            onClick={(e) => handleUpdateQuantity(e, item, 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <span className="text-xs text-muted-foreground">{item.unit}</span>
                        <p className="text-xs text-muted-foreground">{formatDate(item.created_at)}</p>
                      </div>
                      <Eye className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Low Stock Alert */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              {t('dashboard.lowStock')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading...</p>
              </div>
            ) : lowStockSorted.length === 0 ? (
              <div className="text-center py-8">
                <AlertTriangle className="mx-auto h-12 w-12 text-success mb-4" />
                <p className="text-muted-foreground">{t('dashboard.noLowStock')}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {lowStockSorted.map((item, index) => {
                  const imageUrl = item.images && item.images.length > 0 ? getImageUrl(item.images[0]) : null;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-2.5 sm:p-3 rounded-lg border border-border hover:border-primary/50 transition-all duration-200 hover-lift cursor-pointer group"
                      onClick={() => navigate(`/edit-item/${item.id}`)}
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="flex-shrink-0 w-12 h-12 sm:w-16 sm:h-16 rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.nextElementSibling!.classList.remove('hidden');
                            }}
                          />
                        ) : null}
                        <div className={`${imageUrl ? 'hidden' : ''}`}>
                          <Package className="h-6 w-6 text-muted-foreground" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm sm:text-base truncate">{item.name}</h3>
                        <p className="text-xs sm:text-sm text-muted-foreground truncate">
                          {item.category ? t(`category.${item.category}`) : t('category.other')}
                        </p>
                      </div>
                      <div className="text-right space-y-1 flex-shrink-0">
                        <Badge className={`${getUrgencyColor(item)} text-xs`}>
                          {item.quantity}/{item.min_level}
                        </Badge>
                        <p className="text-xs text-muted-foreground">{t('dashboard.min')} {item.min_level}</p>
                      </div>
                      <Eye className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Search Results */}
      {searchTerm && filteredItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.searchResults')} ({filteredItems.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredItems.slice(0, 6).map((item) => {
                const imageUrl = item.images && item.images.length > 0 ? getImageUrl(item.images[0]) : null;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col p-4 rounded-lg border hover:border-primary transition-all cursor-pointer group"
                    onClick={() => navigate(`/edit-item/${item.id}`)}
                  >
                    <div className="w-full h-32 mb-3 rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling!.classList.remove('hidden');
                          }}
                        />
                      ) : null}
                      <div className={`${imageUrl ? 'hidden' : ''}`}>
                        <Package className="h-12 w-12 text-muted-foreground" />
                      </div>
                    </div>
                    <h3 className="font-semibold text-sm mb-1 truncate">{item.name}</h3>
                    <p className="text-xs text-muted-foreground mb-2 truncate">
                      {item.category ? t(`category.${item.category}`) : t('category.other')}
                    </p>
                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-2 bg-secondary/50 rounded-md p-1" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 hover:bg-background rounded-full"
                          onClick={(e) => handleUpdateQuantity(e, item, -1)}
                          disabled={item.quantity <= 0}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="font-semibold text-sm w-8 text-center">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 hover:bg-background rounded-full"
                          onClick={(e) => handleUpdateQuantity(e, item, 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      {item.selling_price && (
                        <span className="text-xs font-medium">
                          {item.selling_price} {item.currency || 'EGP'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            {filteredItems.length > 6 && (
              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => {
                  navigate('/inventory');
                  // You might want to pass search term via state
                }}
              >
                {t('dashboard.viewAllResults')} ({filteredItems.length})
              </Button>
            )}
          </CardContent>
        </Card>
      )}
      {/* Total Value Modal */}
      <Dialog open={showValueModal} onOpenChange={setShowValueModal}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>{t('dashboard.totalValue')}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('addItem.name')}</TableHead>
                  <TableHead>{t('addItem.category')}</TableHead>
                  <TableHead className="text-right">{t('common.quantity')}</TableHead>
                  <TableHead className="text-right">{t('addItem.sellingPrice')}</TableHead>
                  <TableHead className="text-right">{t('common.total')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.category ? t(`category.${item.category}`) : t('category.other')}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={(e) => handleUpdateQuantity(e, item, -1)}
                          disabled={item.quantity <= 0}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={(e) => handleUpdateQuantity(e, item, 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {item.selling_price ? `${item.selling_price} ${item.currency || 'EGP'}` : '-'}
                    </TableCell>
                    <TableCell className="text-right font-bold">
                      {item.selling_price && item.quantity
                        ? `${(item.selling_price * item.quantity).toLocaleString()} ${item.currency || 'EGP'}`
                        : '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="border-t pt-4 mt-4 flex justify-between items-center bg-muted/20 p-4 rounded-lg">
            <span className="font-bold text-lg">{t('common.total')}</span>
            <span className="font-bold text-xl text-primary">
              {formatCurrency(totalValue, 'EGP')}
            </span>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
