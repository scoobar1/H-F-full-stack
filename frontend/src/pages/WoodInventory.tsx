import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Package, Plus, Minus, Settings, X, Edit2 } from 'lucide-react';
import { itemsAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

interface Item {
    id: string;
    name: string;
    sku?: string;
    category?: string;
    quantity: number;
    unit: string;
    min_level?: number;
    thickness?: string;
    dimensions?: string;
    selling_price?: number;
    currency?: string;
    images?: string[];
}

const WoodInventory = () => {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [items, setItems] = useState<Item[]>([]);
    const [filteredItems, setFilteredItems] = useState<Item[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Filters
    const [selectedThickness, setSelectedThickness] = useState<string | null>(null);
    const [selectedDimension, setSelectedDimension] = useState<string | null>(null);

    // Configurable Options (persisted in localStorage)
    const [thicknessOptions, setThicknessOptions] = useState<string[]>(() => {
        const saved = localStorage.getItem('thicknessOptions');
        return saved ? JSON.parse(saved) : Array.from({ length: 24 }, (_, i) => `${i + 1}mm`);
    });

    const [dimensionOptions, setDimensionOptions] = useState<string[]>(() => {
        const saved = localStorage.getItem('dimensionOptions');
        return saved ? JSON.parse(saved) : ['122x244', '366x183', '1.5x1.5 (Layers)'];
    });

    const [isEditingOptions, setIsEditingOptions] = useState(false);
    const [newOption, setNewOption] = useState('');

    useEffect(() => {
        fetchItems();
    }, []);

    useEffect(() => {
        localStorage.setItem('thicknessOptions', JSON.stringify(thicknessOptions));
    }, [thicknessOptions]);

    useEffect(() => {
        localStorage.setItem('dimensionOptions', JSON.stringify(dimensionOptions));
    }, [dimensionOptions]);

    useEffect(() => {
        let result = items.filter(item => item.category === 'rawMaterials' || item.category === 'wood'); // Assuming 'wood' or 'rawMaterials'

        if (selectedThickness) {
            result = result.filter(item => item.thickness === selectedThickness);
        }

        if (selectedDimension) {
            result = result.filter(item => item.dimensions === selectedDimension);
        }

        setFilteredItems(result);
    }, [items, selectedThickness, selectedDimension]);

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

    const handleAddOption = (type: 'thickness' | 'dimension') => {
        if (!newOption) return;
        if (type === 'thickness') {
            setThicknessOptions([...thicknessOptions, newOption]);
        } else {
            setDimensionOptions([...dimensionOptions, newOption]);
        }
        setNewOption('');
    };

    const handleRemoveOption = (type: 'thickness' | 'dimension', option: string) => {
        if (type === 'thickness') {
            setThicknessOptions(thicknessOptions.filter(o => o !== option));
        } else {
            setDimensionOptions(dimensionOptions.filter(o => o !== option));
        }
    };

    const getImageUrl = (imagePath?: string) => {
        if (!imagePath) return null;
        if (imagePath.startsWith('http')) return imagePath;
        if (imagePath.startsWith('/uploads')) {
            return `http://localhost:5000${imagePath}`;
        }
        return `http://localhost:5000/uploads/${imagePath}`;
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">{t('nav.woodInventory') || 'Wood Inventory'}</h1>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline">
                            <Settings className="mr-2 h-4 w-4" />
                            {t('common.configure') || 'Configure Options'}
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Configure Wood Options</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <h3 className="font-semibold mb-2">Thickness Options</h3>
                                <div className="flex gap-2 mb-2">
                                    <Input
                                        placeholder="Add thickness (e.g. 25mm)"
                                        value={newOption}
                                        onChange={(e) => setNewOption(e.target.value)}
                                    />
                                    <Button onClick={() => handleAddOption('thickness')}>Add</Button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {thicknessOptions.map(opt => (
                                        <Badge key={opt} variant="secondary" className="gap-1">
                                            {opt}
                                            <X className="h-3 w-3 cursor-pointer" onClick={() => handleRemoveOption('thickness', opt)} />
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-2">Dimension Options</h3>
                                <div className="flex gap-2 mb-2">
                                    <Input
                                        placeholder="Add dimension (e.g. 200x200)"
                                        value={newOption}
                                        onChange={(e) => setNewOption(e.target.value)}
                                    />
                                    <Button onClick={() => handleAddOption('dimension')}>Add</Button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {dimensionOptions.map(opt => (
                                        <Badge key={opt} variant="secondary" className="gap-1">
                                            {opt}
                                            <X className="h-3 w-3 cursor-pointer" onClick={() => handleRemoveOption('dimension', opt)} />
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Thickness Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Filter by Thickness</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-2">
                        <Button
                            variant={selectedThickness === null ? "default" : "outline"}
                            onClick={() => setSelectedThickness(null)}
                            className="w-full"
                        >
                            All
                        </Button>
                        {thicknessOptions.map((thickness) => (
                            <Button
                                key={thickness}
                                variant={selectedThickness === thickness ? "default" : "outline"}
                                onClick={() => setSelectedThickness(thickness === selectedThickness ? null : thickness)}
                                className="w-full"
                            >
                                {thickness}
                            </Button>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Dimensions Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Filter by Dimensions</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant={selectedDimension === null ? "default" : "outline"}
                            onClick={() => setSelectedDimension(null)}
                        >
                            All
                        </Button>
                        {dimensionOptions.map((dim) => (
                            <Button
                                key={dim}
                                variant={selectedDimension === dim ? "default" : "outline"}
                                onClick={() => setSelectedDimension(dim === selectedDimension ? null : dim)}
                            >
                                {dim}
                            </Button>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Results */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredItems.length === 0 ? (
                    <div className="col-span-full text-center py-12 text-muted-foreground">
                        No wood items found matching filters.
                    </div>
                ) : (
                    filteredItems.map((item) => {
                        const imageUrl = item.images && item.images.length > 0 ? getImageUrl(item.images[0]) : null;
                        return (
                            <div
                                key={item.id}
                                className="flex flex-col p-4 rounded-lg border hover:border-primary transition-all cursor-pointer group bg-card"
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
                                <h3 className="font-semibold text-lg mb-1 truncate">{item.name}</h3>
                                <div className="flex gap-2 mb-2">
                                    {item.thickness && <Badge variant="secondary">{item.thickness}</Badge>}
                                    {item.dimensions && <Badge variant="outline">{item.dimensions}</Badge>}
                                </div>
                                <div className="flex items-center justify-between mt-auto">
                                    <span className="font-bold">{item.quantity} {item.unit}</span>
                                    {item.selling_price && (
                                        <span className="text-sm font-medium text-muted-foreground">
                                            {item.selling_price} {item.currency || 'EGP'}
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default WoodInventory;
