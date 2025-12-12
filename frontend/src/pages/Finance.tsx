import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, Plus, TrendingUp, TrendingDown, Trash2, Download } from 'lucide-react';
import { financeAPI } from '@/lib/api';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';

const Finance = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const [transactions, setTransactions] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        paid_amount: '',
        remaining_amount: '',
        type: '',
        client_name: '',
        client_phone: '',
        expected_time: ''
    });

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            setIsLoading(true);
            const data = await financeAPI.getAll();
            setTransactions(data.transactions || []);
        } catch (error) {
            console.error('Error fetching transactions:', error);
            toast.error('Failed to load transactions');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm(t('finance.deleteConfirm'))) return;
        try {
            await financeAPI.delete(id);
            toast.success('Transaction deleted');
            fetchTransactions();
        } catch (error) {
            console.error('Error deleting transaction:', error);
            toast.error('Failed to delete transaction');
        }
    };

    const handleExport = () => {
        const headers = [
            t('finance.clientName'),
            t('finance.clientPhone'),
            t('finance.jobTitle'),
            t('finance.jobType'),
            t('finance.paidAmount'),
            t('finance.remainingAmount'),
            t('finance.expectedTime'),
            t('common.date')
        ];

        const csvContent = [
            headers.join(','),
            ...transactions.map(t => [
                `"${t.client_name}"`,
                `"${t.client_phone || ''}"`,
                `"${t.title}"`,
                `"${t.type || ''}"`,
                t.paid_amount,
                t.remaining_amount,
                `"${t.expected_time || ''}"`,
                `"${new Date(t.created_at).toLocaleDateString()}"`
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `transactions_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await financeAPI.create({
                ...formData,
                paid_amount: Number(formData.paid_amount),
                remaining_amount: Number(formData.remaining_amount)
            });
            toast.success('Transaction added successfully');
            setIsDialogOpen(false);
            setFormData({
                title: '',
                paid_amount: '',
                remaining_amount: '',
                type: '',
                client_name: '',
                client_phone: '',
                expected_time: ''
            });
            fetchTransactions();
        } catch (error) {
            console.error('Error adding transaction:', error);
            toast.error('Failed to add transaction');
        }
    };

    const totalPaid = transactions.reduce((sum, t) => sum + (t.paid_amount || 0), 0);
    const totalRemaining = transactions.reduce((sum, t) => sum + (t.remaining_amount || 0), 0);

    return (
        <div className="space-y-6 p-4 sm:p-6 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <h1 className="text-2xl font-bold">{t('finance.title')}</h1>
                </div>
                <Button variant="outline" onClick={handleExport} className="gap-2">
                    <Download className="h-4 w-4" /> {t('finance.export')}
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-green-800 dark:text-green-300">
                            {t('finance.received')}
                        </CardTitle>
                        <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-700 dark:text-green-400">
                            {totalPaid.toLocaleString()} EGP
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-red-800 dark:text-red-300">
                            {t('finance.remaining')}
                        </CardTitle>
                        <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-700 dark:text-red-400">
                            {totalRemaining.toLocaleString()} EGP
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="flex justify-end">
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Plus className="h-4 w-4" /> {t('finance.addTransaction')}
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>{t('finance.addTransaction')}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                            <div className="grid gap-2">
                                <Label htmlFor="title">{t('finance.jobTitle')}</Label>
                                <Input id="title" name="title" value={formData.title} onChange={handleInputChange} required placeholder="e.g. Kitchen Cabinet" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="paid_amount">{t('finance.paidAmount')}</Label>
                                    <Input id="paid_amount" name="paid_amount" type="number" value={formData.paid_amount} onChange={handleInputChange} required />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="remaining_amount">{t('finance.remainingAmount')}</Label>
                                    <Input id="remaining_amount" name="remaining_amount" type="number" value={formData.remaining_amount} onChange={handleInputChange} required />
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="type">{t('finance.jobType')}</Label>
                                <Input id="type" name="type" value={formData.type} onChange={handleInputChange} placeholder="e.g. Installation" />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="client_name">{t('finance.clientName')}</Label>
                                <Input id="client_name" name="client_name" value={formData.client_name} onChange={handleInputChange} required />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="client_phone">{t('finance.clientPhone')}</Label>
                                <Input id="client_phone" name="client_phone" value={formData.client_phone} onChange={handleInputChange} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="expected_time">{t('finance.expectedTime')}</Label>
                                <Input id="expected_time" name="expected_time" value={formData.expected_time} onChange={handleInputChange} type="date" />
                            </div>
                            <Button type="submit" className="w-full">{t('common.confirm')}</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>{t('finance.title')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t('finance.clientName')}</TableHead>
                                <TableHead>{t('finance.jobTitle')}</TableHead>
                                <TableHead>{t('finance.jobType')}</TableHead>
                                <TableHead className="text-right">{t('finance.paidAmount')}</TableHead>
                                <TableHead className="text-right">{t('finance.remainingAmount')}</TableHead>
                                <TableHead className="text-right">{t('common.date')}</TableHead>
                                <TableHead className="text-right">{t('common.actions')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8">{t('common.loading')}</TableCell>
                                </TableRow>
                            ) : transactions.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8">No transactions found</TableCell>
                                </TableRow>
                            ) : (
                                transactions.map((t) => (
                                    <TableRow key={t.id}>
                                        <TableCell className="font-medium">
                                            <div>{t.client_name}</div>
                                            <div className="text-xs text-muted-foreground">{t.client_phone}</div>
                                        </TableCell>
                                        <TableCell>{t.title}</TableCell>
                                        <TableCell>{t.type}</TableCell>
                                        <TableCell className="text-right text-green-600 font-medium">
                                            {t.paid_amount?.toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-right text-red-600 font-medium">
                                            {t.remaining_amount?.toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-right text-muted-foreground">
                                            {new Date(t.created_at).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(t.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

export default Finance;
