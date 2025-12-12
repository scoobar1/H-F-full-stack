import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Package, Plus, DollarSign, Ruler, Layers, Download } from 'lucide-react';
import { itemsAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface Item {
    id: string;
    name: string;
    category?: string;
    quantity: number;
    unit: string;
    thickness?: string;
    dimensions?: string;
    selling_price?: number;
    currency?: string;
    images?: string[];
}

const WOOD_CATEGORIES = [
    { id: 'counter', label: 'Counter' },
    { id: 'mdf', label: 'MDF' },
    { id: 'plywood', label: 'Plywood (Layers)' },
    { id: 'melamine', label: 'Melamine' }
];

const WoodInventory = () => {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [items, setItems] = useState<Item[]>([]);
    const [filteredItems, setFilteredItems] = useState<Item[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isPriceDialogOpen, setIsPriceDialogOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<Item | null>(null);
    const [newPrice, setNewPrice] = useState('');

    const [formData, setFormData] = useState({
        category: '',
        thickness: '',
        dimensions: '',
        price: '',
        quantity: '1'
    });

    useEffect(() => {
        fetchItems();
    }, []);

    useEffect(() => {
        let result = items.filter(item => WOOD_CATEGORIES.some(c => c.id === item.category));

        if (selectedCategory) {
            result = result.filter(item => item.category === selectedCategory);
        }

        setFilteredItems(result);
    }, [items, selectedCategory]);

    const fetchItems = async () => {
        try {
            setIsLoading(true);
            const data = await itemsAPI.getAll();
            setItems(data.items || []);
        } catch (error) {
            console.error('Error fetching items:', error);
            toast.error(t('common.error'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddWood = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const categoryLabel = WOOD_CATEGORIES.find(c => c.id === formData.category)?.label || formData.category;
            const name = `${categoryLabel} - ${formData.thickness}mm - ${formData.dimensions}`;

            await itemsAPI.create({
                name,
                category: formData.category,
                thickness: formData.thickness,
                dimensions: formData.dimensions,
                selling_price: Number(formData.price),
                quantity: Number(formData.quantity),
                unit: 'Sheet'
            });

            toast.success(t('wood.addSuccess'));
            setIsAddDialogOpen(false);
            setFormData({ category: '', thickness: '', dimensions: '', price: '', quantity: '1' });
            fetchItems();
        } catch (error) {
            console.error('Error adding item:', error);
            toast.error(t('common.error'));
        }
    };

    const handleUpdatePrice = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedItem) return;

        try {
            await itemsAPI.update(selectedItem.id, {
                selling_price: Number(newPrice)
            });
            toast.success(t('wood.priceUpdateSuccess'));
            setIsPriceDialogOpen(false);
            setNewPrice('');
            setSelectedItem(null);
            fetchItems();
        } catch (error) {
            console.error('Error updating price:', error);
            toast.error(t('common.error'));
        }
    };

    const handleExport = () => {
        const headers = [
            t('wood.type'),
            t('wood.thickness'),
            t('wood.dimensions'),
            t('wood.quantity'),
            t('wood.pricePerSheet'),
            t('common.total')
        ];

        const csvContent = [
            headers.join(','),
            ...filteredItems.map(item => {
                const categoryLabel = WOOD_CATEGORIES.find(c => c.id === item.category)?.label || item.category;
                return [
                    `"${categoryLabel}"`,
                    `"${item.thickness || ''}"`,
                    `"${item.dimensions || ''}"`,
                    item.quantity,
                    item.selling_price || 0,
                    (item.selling_price || 0) * item.quantity
                ].join(',');
            })
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `wood_inventory_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const openPriceDialog = (item: Item, e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedItem(item);
        setNewPrice(item.selling_price?.toString() || '');
        setIsPriceDialogOpen(true);
    };

    const totalValue = filteredItems.reduce((sum, item) => {
        return sum + ((item.selling_price || 0) * item.quantity);
    }, 0);

    const getImageUrl = (imagePath?: string) => {
        if (!imagePath) return null;
        if (imagePath.startsWith('http')) return imagePath;
        if (imagePath.startsWith('/uploads')) {
            return `http://localhost:5000${imagePath}`;
        }
        return `http://localhost:5000/uploads/${imagePath}`;
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-3xl font-bold">{t('wood.title')}</h1>
                <div className="flex gap-2 w-full sm:w-auto">
                    <Button variant="outline" onClick={handleExport} className="gap-2 flex-1 sm:flex-none">
                        <Download className="h-4 w-4" /> {t('wood.export')}
                    </Button>
                    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="gap-2 flex-1 sm:flex-none">
                                <Plus className="h-4 w-4" /> {t('wood.addSheet')}
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{t('wood.addTitle')}</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleAddWood} className="space-y-4 mt-4">
                                <div className="grid gap-2">
                                    <Label>{t('wood.type')}</Label>
                                    <Select
                                        value={formData.category}
                                        onValueChange={(val) => setFormData({ ...formData, category: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder={t('wood.selectType')} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {WOOD_CATEGORIES.map(cat => (
                                                <SelectItem key={cat.id} value={cat.id}>{cat.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label>{t('wood.thickness')}</Label>
                                        <Input
                                            placeholder="e.g. 18"
                                            value={formData.thickness}
                                            onChange={(e) => setFormData({ ...formData, thickness: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>{t('wood.dimensions')}</Label>
                                        <Input
                                            placeholder="e.g. 122x244"
                                            value={formData.dimensions}
                                            onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label>{t('wood.pricePerSheet')}</Label>
                                        <Input
                                            type="number"
                                            placeholder="0.00"
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>{t('wood.quantity')}</Label>
                                        <Input
                                            type="number"
                                            value={formData.quantity}
                                            onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                <Button type="submit" className="w-full">{t('wood.addSheet')}</Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <Card className="bg-primary/5 border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-lg font-medium text-primary">
                        {t('wood.totalValue')}
                    </CardTitle>
                    <DollarSign className="h-5 w-5 text-primary" />
                </CardHeader>
                <CardContent>
                    <div className="text-3xl font-bold text-primary">
                        {totalValue.toLocaleString()} EGP
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                        {t('wood.totalDesc')}
                    </p>
                </CardContent>
            </Card>

            <div className="flex flex-wrap gap-2">
                <Button
                    variant={selectedCategory === null ? "default" : "outline"}
                    onClick={() => setSelectedCategory(null)}
                >
                    {t('wood.allTypes')}
                </Button>
                {WOOD_CATEGORIES.map((cat) => (
                    <Button
                        key={cat.id}
                        variant={selectedCategory === cat.id ? "default" : "outline"}
                        onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                    >
                        {cat.label}
                    </Button>
                ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredItems.length === 0 ? (
                    <div className="col-span-full text-center py-12 text-muted-foreground">
                        <Layers className="mx-auto h-12 w-12 mb-4 opacity-50" />
                        <p>{t('wood.noItems')}</p>
                        <p className="text-sm">{t('wood.startAdding')}</p>
                    </div>
                ) : (
                    filteredItems.map((item) => {
                        const imageUrl = item.images && item.images.length > 0 ? getImageUrl(item.images[0]) : null;
                        const categoryLabel = WOOD_CATEGORIES.find(c => c.id === item.category)?.label || item.category;

                        return (
                            <div
                                key={item.id}
                                className="flex flex-col p-4 rounded-lg border hover:border-primary transition-all cursor-pointer group bg-card relative"
                                onClick={() => navigate(`/edit-item/${item.id}`)}
                            >
                                <div className="w-full h-32 mb-3 rounded-lg overflow-hidden bg-muted flex items-center justify-center relative">
                                    {imageUrl ? (
                                        <img
                                            src={imageUrl}
                                            alt={item.name}
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                e.currentTarget.style.display = 'none';
                                                const sibling = e.currentTarget.nextElementSibling;
                                                if (sibling) sibling.classList.remove('hidden');
                                            }}
                                        />
                                    ) : null}
                                    <div className={imageUrl ? 'hidden' : ''}>
                                        <Package className="h-12 w-12 text-muted-foreground" />
                                    </div>
                                    <Badge className="absolute top-2 right-2 bg-background/80 text-foreground backdrop-blur-sm hover:bg-background/90">
                                        {categoryLabel}
                                    </Badge>
                                </div>

                                <h3 className="font-semibold text-lg mb-1 truncate">{item.name}</h3>

                                <div className="flex gap-2 mb-3">
                                    {item.thickness && (
                                        <Badge variant="secondary" className="gap-1">
                                            <Layers className="h-3 w-3" /> {item.thickness}mm
                                        </Badge>
                                    )}
                                    {item.dimensions && (
                                        <Badge variant="outline" className="gap-1">
                                            <Ruler className="h-3 w-3" /> {item.dimensions}
                                        </Badge>
                                    )}
                                </div>

                                <div className="flex items-center justify-between mt-auto pt-2 border-t">
                                    <span className="font-bold text-lg">{item.quantity} {t('wood.sheets')}</span>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="gap-1 hover:bg-primary/10 hover:text-primary"
                                        onClick={(e) => openPriceDialog(item, e)}
                                    >
                                        <span className="font-medium">
                                            {item.selling_price ? item.selling_price.toLocaleString() : '-'} EGP
                                        </span>
                                        <DollarSign className="h-3 w-3" />
                                    </Button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <Dialog open={isPriceDialogOpen} onOpenChange={setIsPriceDialogOpen}>
                <DialogContent className="sm:max-w-[300px]">
                    <DialogHeader>
                        <DialogTitle>{t('wood.updatePrice')}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleUpdatePrice} className="space-y-4 mt-2">
                        <div className="grid gap-2">
                            <Label>{t('wood.pricePerSheet')} (EGP)</Label>
                            <Input
                                type="number"
                                value={newPrice}
                                onChange={(e) => setNewPrice(e.target.value)}
                                autoFocus
                            />
                        </div>
                        <Button type="submit" className="w-full">{t('wood.updatePrice')}</Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default WoodInventory;
