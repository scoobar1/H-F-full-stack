import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ImageUpload from '@/components/ImageUpload';
import ImageGallery from '@/components/ImageGallery';
import { toast } from 'sonner';
import { itemsAPI } from '@/lib/api';

const EditItem = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    description: '',
    quantity: '',
    unit: 'pieces',
    minLevel: '',
    maxLevel: '',
    location: '',
    purchasePrice: '',
    sellingPrice: '',
    currency: 'EGP',
    category: '',
    supplier: '',
    brand: '',
    dimensions: '',
    weight: '',
    color: '',
    notes: '',
  });

  const categories = [
    'rawMaterials',
    'tools',
    'equipment',
    'consumables',
    'fasteners',
    'measuring',
    'safety',
    'machineParts',
    'electrical',
    'other',
  ];

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }
    fetchItem();
  }, [id, isAuthenticated]);

  const fetchItem = async () => {
    if (!id) return;
    try {
      setIsFetching(true);
      const data = await itemsAPI.getById(id);
      const item = data.item;
      
      setFormData({
        name: item.name || '',
        sku: item.sku || '',
        description: item.description || '',
        quantity: item.quantity?.toString() || '0',
        unit: item.unit || 'pieces',
        minLevel: item.min_level?.toString() || '0',
        maxLevel: item.max_level?.toString() || '0',
        location: item.location || '',
        purchasePrice: item.purchase_price?.toString() || '',
        sellingPrice: item.selling_price?.toString() || '',
        currency: item.currency || 'EGP',
        category: item.category || '',
        supplier: item.supplier || '',
        brand: item.brand || '',
        dimensions: item.dimensions || '',
        weight: item.weight || '',
        color: item.color || '',
        notes: item.notes || '',
      });
      
      setImages(item.images && Array.isArray(item.images) ? item.images : []);
    } catch (error: any) {
      console.error('Error fetching item:', error);
      toast.error(error.message || 'Failed to load item');
      navigate('/inventory');
    } finally {
      setIsFetching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!id) return;

    if (!formData.name) {
      toast.error(t('addItem.nameRequired') || 'Item name is required');
      return;
    }

    setIsLoading(true);
    try {
      const itemData = {
        ...formData,
        quantity: formData.quantity ? parseInt(formData.quantity) : 0,
        minLevel: formData.minLevel ? parseInt(formData.minLevel) : 0,
        maxLevel: formData.maxLevel ? parseInt(formData.maxLevel) : 0,
        purchasePrice: formData.purchasePrice ? parseFloat(formData.purchasePrice) : null,
        sellingPrice: formData.sellingPrice ? parseFloat(formData.sellingPrice) : null,
        images: images,
      };

      await itemsAPI.update(id, itemData);
      toast.success('Item updated successfully');
      navigate('/inventory');
    } catch (error: any) {
      console.error('Error updating item:', error);
      toast.error(error.message || 'Failed to update item');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    fetchItem();
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (isFetching) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-muted-foreground">Loading item...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-4 sm:mb-6 animate-fade-in">
        {t('addItem.editTitle') || 'Edit Item'}
      </h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>{t('addItem.basicInfo')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t('addItem.name')} *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sku">{t('addItem.sku')}</Label>
                <Input
                  id="sku"
                  value={formData.sku}
                  onChange={(e) => handleChange('sku', e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">{t('addItem.description')}</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Images Upload */}
        <Card>
          <CardHeader>
            <CardTitle>{t('addItem.images')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ImageUpload images={images} onChange={setImages} maxImages={5} />
            {images.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <h3 className="text-sm font-semibold mb-3">{t('addItem.viewGallery') || 'View Gallery'}</h3>
                <ImageGallery images={images} title={formData.name || 'Item Images'} />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Category */}
        <Card>
          <CardHeader>
            <CardTitle>{t('addItem.category')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={formData.category} onValueChange={(value) => handleChange('category', value)}>
              <SelectTrigger>
                <SelectValue placeholder={t('addItem.category')} />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {t(`category.${cat}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Inventory */}
        <Card>
          <CardHeader>
            <CardTitle>{t('addItem.inventory')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quantity">{t('addItem.quantity')} *</Label>
                <Input
                  id="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => handleChange('quantity', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minLevel">{t('addItem.minLevel')}</Label>
                <Input
                  id="minLevel"
                  type="number"
                  value={formData.minLevel}
                  onChange={(e) => handleChange('minLevel', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxLevel">{t('addItem.maxLevel')}</Label>
                <Input
                  id="maxLevel"
                  type="number"
                  value={formData.maxLevel}
                  onChange={(e) => handleChange('maxLevel', e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">{t('addItem.location')}</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => handleChange('location', e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Pricing */}
        <Card>
          <CardHeader>
            <CardTitle>{t('addItem.pricing')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="purchasePrice">{t('addItem.purchasePrice')}</Label>
                <Input
                  id="purchasePrice"
                  type="number"
                  step="0.01"
                  value={formData.purchasePrice}
                  onChange={(e) => handleChange('purchasePrice', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sellingPrice">{t('addItem.sellingPrice')}</Label>
                <Input
                  id="sellingPrice"
                  type="number"
                  step="0.01"
                  value={formData.sellingPrice}
                  onChange={(e) => handleChange('sellingPrice', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">{t('addItem.currency')}</Label>
                <Select value={formData.currency} onValueChange={(value) => handleChange('currency', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EGP">EGP (ج.م)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="SAR">SAR (﷼)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Information */}
        <Card>
          <CardHeader>
            <CardTitle>{t('addItem.additional')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="supplier">{t('addItem.supplier')}</Label>
                <Input
                  id="supplier"
                  value={formData.supplier}
                  onChange={(e) => handleChange('supplier', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="brand">{t('addItem.brand')}</Label>
                <Input
                  id="brand"
                  value={formData.brand}
                  onChange={(e) => handleChange('brand', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dimensions">{t('addItem.dimensions')}</Label>
                <Input
                  id="dimensions"
                  value={formData.dimensions}
                  onChange={(e) => handleChange('dimensions', e.target.value)}
                  placeholder="L x W x H"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">{t('addItem.weight')}</Label>
                <Input
                  id="weight"
                  value={formData.weight}
                  onChange={(e) => handleChange('weight', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="color">{t('addItem.color')}</Label>
                <Input
                  id="color"
                  value={formData.color}
                  onChange={(e) => handleChange('color', e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">{t('addItem.notes')}</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button type="submit" className="w-full sm:w-auto sm:flex-1" disabled={isLoading}>
            {isLoading ? (t('addItem.saving') || 'Saving...') : (t('addItem.update') || 'Update Item')}
          </Button>
          <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={handleReset}>
            {t('addItem.reset')}
          </Button>
          <Button type="button" variant="secondary" className="w-full sm:w-auto" onClick={() => navigate('/inventory')}>
            {t('addItem.cancel')}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditItem;

