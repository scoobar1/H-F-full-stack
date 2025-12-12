import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Plus, Edit, Trash2, Package, Images } from 'lucide-react';
import { toast } from 'sonner';
import { itemsAPI } from '@/lib/api';
import ImageGallery from '@/components/ImageGallery';

interface Item {
  id: string;
  name: string;
  sku?: string;
  description?: string;
  quantity: number;
  unit: string;
  category?: string;
  location?: string;
  purchasePrice?: number;
  sellingPrice?: number;
  currency: string;
  images?: string[];
  created_at: string;
}

const Inventory = () => {
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedItemForGallery, setSelectedItemForGallery] = useState<Item | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchItems();
    } else {
      navigate('/auth');
    }
  }, [isAuthenticated]);

  // Refresh items when navigating to this page
  useEffect(() => {
    if (isAuthenticated && location.pathname === '/inventory') {
      fetchItems();
    }
  }, [location.pathname, isAuthenticated]);

  const fetchItems = async () => {
    try {
      setIsLoading(true);
      const params: any = {};
      if (searchTerm) params.search = searchTerm;
      if (selectedCategory) params.category = selectedCategory;

      const data = await itemsAPI.getAll(params);
      setItems(data.items || []);
    } catch (error: any) {
      console.error('Error fetching items:', error);
      toast.error(error.message || 'Failed to load items');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      await itemsAPI.delete(id);
      toast.success('Item deleted successfully');
      fetchItems();
    } catch (error: any) {
      console.error('Error deleting item:', error);
      toast.error(error.message || 'Failed to delete item');
    }
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = !searchTerm ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.sku && item.sku.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = !selectedCategory || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(items.map(item => item.category).filter(Boolean)));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold">{t('nav.inventory')}</h1>
        <Button onClick={() => navigate('/add-item')}>
          <Plus className="mr-2 h-4 w-4" />
          {t('nav.addItem')}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('inventory.itemsList')}</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder={t('nav.search') || 'Search items...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            {categories.length > 0 && (
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border rounded-md"
              >
                <option value="">{t('inventory.allCategories')}</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            )}
            <Button variant="outline" onClick={fetchItems}>
              {t('inventory.refresh')}
            </Button>
          </div>

          {/* Items Table */}
          {isLoading ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">{t('common.loading')}</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-8">
              <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                {items.length === 0 ? t('inventory.noItems') : t('inventory.noMatch')}
              </p>
              {items.length === 0 && (
                <Button className="mt-4" onClick={() => navigate('/add-item')}>
                  <Plus className="mr-2 h-4 w-4" />
                  {t('nav.addItem')}
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('inventory.image')}</TableHead>
                    <TableHead>{t('addItem.name')}</TableHead>
                    <TableHead>{t('addItem.sku')}</TableHead>
                    <TableHead>{t('addItem.category')}</TableHead>
                    <TableHead>{t('common.quantity')}</TableHead>
                    <TableHead>{t('addItem.location')}</TableHead>
                    <TableHead>{t('common.price')}</TableHead>
                    <TableHead>{t('common.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.map((item) => {
                    const imageUrl = item.images && item.images.length > 0
                      ? (item.images[0].startsWith('http')
                        ? item.images[0]
                        : item.images[0].startsWith('/uploads')
                          ? `http://localhost:5000${item.images[0]}`
                          : `http://localhost:5000/uploads/${item.images[0]}`)
                      : null;
                    return (
                      <TableRow key={item.id} className="cursor-pointer hover:bg-muted/50" onClick={() => navigate(`/edit-item/${item.id}`)}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted flex items-center justify-center flex-shrink-0 cursor-pointer hover:ring-2 hover:ring-primary transition-all group" onClick={(e) => { e.stopPropagation(); if (item.images && item.images.length > 0) setSelectedItemForGallery(item); }}>
                              {imageUrl ? (
                                <img
                                  src={imageUrl}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    if (e.currentTarget.nextElementSibling) {
                                      (e.currentTarget.nextElementSibling as HTMLElement).classList.remove('hidden');
                                    }
                                  }}
                                />
                              ) : null}
                              <Package className={`h-6 w-6 text-muted-foreground ${imageUrl ? 'hidden' : ''}`} />
                              {item.images && item.images.length > 1 && (
                                <div className="absolute bottom-1 right-1 bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                  +{item.images.length - 1}
                                </div>
                              )}
                            </div>
                            {item.images && item.images.length > 1 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedItemForGallery(item);
                                }}
                                title="View Gallery"
                              >
                                <Images className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>{item.sku || '-'}</TableCell>
                        <TableCell>
                          {item.category ? (
                            <Badge variant="outline">{item.category}</Badge>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell>
                          {item.quantity} {item.unit}
                        </TableCell>
                        <TableCell>{item.location || '-'}</TableCell>
                        <TableCell>
                          {item.sellingPrice
                            ? `${item.sellingPrice} ${item.currency || 'USD'}`
                            : '-'}
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/edit-item/${item.id}`);
                              }}
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(item.id);
                              }}
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Summary */}
          {items.length > 0 && (
            <div className="mt-6 pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                {t('inventory.totalItems')}: {filteredItems.length} / {items.length}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Image Gallery Modal */}
      {selectedItemForGallery && selectedItemForGallery.images && selectedItemForGallery.images.length > 0 && (
        <ImageGallery
          images={selectedItemForGallery.images}
          title={selectedItemForGallery.name}
          onClose={() => setSelectedItemForGallery(null)}
        />
      )}
    </div>
  );
};

export default Inventory;
