import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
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

const AddItem = () => {
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    description: '',
    category: '',
    quantity: '',
    unit: 'pieces',
    min_level: '',
    max_level: '',
    location: '',
    purchase_price: '',
    selling_price: '',
    currency: 'EGP',
    supplier: '',
    brand: '',
    dimensions: '',
    thickness: '',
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('You must be logged in to add items');
      navigate('/auth');
      return;
    }

    if (!formData.name) {
      toast.error(t('addItem.nameRequired') || 'Item name is required');
      return;
    }

    setIsLoading(true);
    try {
      // Convert string values to numbers where needed
      const itemData = {
        ...formData,
        quantity: formData.quantity ? parseInt(formData.quantity) : 0,
        min_level: formData.min_level ? parseInt(formData.min_level) : 0,
        max_level: formData.max_level ? parseInt(formData.max_level) : 0,
        purchase_price: formData.purchase_price ? parseFloat(formData.purchase_price) : null,
        selling_price: formData.selling_price ? parseFloat(formData.selling_price) : null,
        images: images,
      };

      await itemsAPI.create(itemData);
      toast.success(t('addItem.success') || 'Item added successfully');
      handleReset();
      navigate('/inventory');
    } catch (error: any) {
      console.error('Error adding item:', error);
      toast.error(error.message || t('addItem.error') || 'Failed to add item');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setImages([]);
    setFormData({
      name: '',
      sku: '',
      description: '',
      category: '',
      quantity: '',
      unit: 'pieces',
      min_level: '',
      max_level: '',
      location: '',
      purchase_price: '',
      selling_price: '',
      currency: 'EGP',
      supplier: '',
      brand: '',
      dimensions: '',
      thickness: '',
      weight: '',
      color: '',
      notes: '',
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-4 sm:mb-6 animate-fade-in">{t('addItem.title')}</h1>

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
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sku">{t('addItem.sku')}</Label>
                <Input
                  id="sku"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">{t('addItem.description')}</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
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
            <Select value={formData.category} onValueChange={(value) => handleSelectChange('category', value)}>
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
                  name="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="min_level">{t('addItem.minLevel')}</Label>
                <Input
                  id="min_level"
                  name="min_level"
                  type="number"
                  value={formData.min_level}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max_level">{t('addItem.maxLevel')}</Label>
                <Input
                  id="max_level"
                  name="max_level"
                  type="number"
                  value={formData.max_level}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">{t('addItem.location')}</Label>
              <Input
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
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
                <Label htmlFor="purchase_price">{t('addItem.purchasePrice')}</Label>
                <Input
                  id="purchase_price"
                  name="purchase_price"
                  type="number"
                  step="0.01"
                  value={formData.purchase_price}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="selling_price">{t('addItem.sellingPrice')}</Label>
                <Input
                  id="selling_price"
                  name="selling_price"
                  type="number"
                  step="0.01"
                  value={formData.selling_price}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">{t('addItem.currency')}</Label>
                <Select value={formData.currency} onValueChange={(value) => handleSelectChange('currency', value)}>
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
          <CardContent>
            {/* Additional Info */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">{t('addItem.additional')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="supplier">{t('addItem.supplier')}</Label>
                  <Input
                    id="supplier"
                    name="supplier"
                    value={formData.supplier}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="brand">{t('addItem.brand')}</Label>
                  <Input
                    id="brand"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dimensions">{t('addItem.dimensions')}</Label>
                  <Input
                    id="dimensions"
                    name="dimensions"
                    placeholder="e.g. 122x244"
                    value={formData.dimensions}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="thickness">{t('addItem.thickness') || 'Thickness'}</Label>
                  <Input
                    id="thickness"
                    name="thickness"
                    placeholder="e.g. 18mm"
                    value={formData.thickness}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="weight">{t('addItem.weight')}</Label>
                  <Input
                    id="weight"
                    name="weight"
                    value={formData.weight}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="color">{t('addItem.color')}</Label>
                <Input
                  id="color"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">{t('addItem.notes')}</Label>
              <Textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button type="submit" className="w-full sm:w-auto sm:flex-1" disabled={isLoading}>
            {isLoading ? (t('addItem.saving') || 'Saving...') : t('addItem.save')}
          </Button>
          <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={handleReset}>
            {t('addItem.reset')}
          </Button>
          <Button type="button" variant="secondary" className="w-full sm:w-auto" onClick={() => window.history.back()}>
            {t('addItem.cancel')}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AddItem;
