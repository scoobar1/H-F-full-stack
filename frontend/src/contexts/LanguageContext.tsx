import React, { createContext, useContext, useEffect, useState } from 'react';

type Language = 'en' | 'ar';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    // Auth
    'auth.welcome': 'Welcome to H&F',
    'auth.subtitle': 'CNC Warehouse Management System',
    'auth.username': 'Username',
    'auth.password': 'Password',
    'auth.login': 'Login',
    'auth.loginError': 'Invalid username or password',

    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.addItem': 'Add New Item',
    'nav.inventory': 'Inventory',
    'nav.settings': 'Settings',
    'nav.logout': 'Logout',
    'nav.search': 'Search items, categories...',
    'nav.notifications': 'Notifications',
    'nav.noNotifications': 'No new notifications',
    'nav.lowStockAlert': 'Low Stock Alert',
    'nav.woodInventory': 'Wood Inventory',

    // Dashboard
    'dashboard.welcome': 'Welcome back',
    'dashboard.recentItems': 'Recent Additions',
    'dashboard.lowStock': 'Low Stock Alert',
    'dashboard.totalItems': 'Total Items',
    'dashboard.categories': 'Categories',
    'dashboard.lowStockItems': 'Low Stock',
    'dashboard.totalValue': 'Total Value',
    'dashboard.viewAll': 'View All',
    'dashboard.noRecentItems': 'No recent items',
    'dashboard.noLowStock': 'All items are well stocked',
    'dashboard.addFirstItem': 'Add First Item',
    'dashboard.searchResults': 'Search Results',
    'dashboard.viewAllResults': 'View All Results',
    'dashboard.min': 'min:',
    'dashboard.trend.recent': 'recent',
    'dashboard.trend.active': 'active',
    'dashboard.trend.attention': 'Need attention',
    'dashboard.trend.good': 'All good',
    'dashboard.trend.inventory': 'Total inventory',
    'dashboard.subtitle': "Here's what's happening in your warehouse today",
    'dashboard.manageWood': 'Wood Stock',
    'dashboard.woodStock': 'Manage Wood',

    // Add Item
    'addItem.title': 'Add New Item',
    'addItem.basicInfo': 'Basic Information',
    'addItem.name': 'Item Name',
    'addItem.sku': 'SKU',
    'addItem.description': 'Description',
    'addItem.images': 'Images',
    'addItem.uploadImages': 'Upload Images',
    'addItem.inventory': 'Inventory',
    'addItem.quantity': 'Quantity',
    'addItem.unit': 'Unit',
    'addItem.minLevel': 'Min Level',
    'addItem.maxLevel': 'Max Level',
    'addItem.location': 'Location',
    'addItem.pricing': 'Pricing',
    'addItem.purchasePrice': 'Purchase Price',
    'addItem.sellingPrice': 'Selling Price',
    'addItem.currency': 'Currency',
    'addItem.category': 'Category',
    'addItem.additional': 'Additional Information',
    'addItem.supplier': 'Supplier',
    'addItem.brand': 'Brand',
    'addItem.dimensions': 'Dimensions',
    'addItem.thickness': 'Thickness',
    'addItem.weight': 'Weight',
    'addItem.color': 'Color',
    'addItem.notes': 'Notes',
    'addItem.save': 'Save Item',
    'addItem.saveAndNew': 'Save & Add Another',
    'addItem.cancel': 'Cancel',
    'addItem.reset': 'Reset',
    'addItem.success': 'Item added successfully',

    // Categories
    'category.rawMaterials': 'Raw Materials',
    'category.tools': 'Tools',
    'category.equipment': 'Equipment',
    'category.consumables': 'Consumables',
    'category.fasteners': 'Fasteners',
    'category.measuring': 'Measuring Tools',
    'category.safety': 'Safety Equipment',
    'category.machineParts': 'Machine Parts',
    'category.electrical': 'Electrical Components',
    'category.other': 'Other',

    // Settings
    'settings.title': 'Settings',
    'settings.profile': 'Profile Settings',
    'settings.username': 'Username',
    'settings.changePassword': 'Change Password',
    'settings.currentPassword': 'Current Password',
    'settings.newPassword': 'New Password',
    'settings.confirmPassword': 'Confirm Password',
    'settings.preferences': 'Preferences',
    'settings.language': 'Language',
    'settings.theme': 'Theme',
    'settings.notifications': 'Notifications',
    'settings.lowStockAlerts': 'Low Stock Alerts',
    'settings.display': 'Display',
    'settings.itemsPerPage': 'Items Per Page',
    'settings.sortOrder': 'Sort Order',
    'settings.save': 'Save Changes',
    'settings.success': 'Settings updated successfully',

    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.confirm': 'Confirm',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.view': 'View',
    'common.actions': 'Actions',
    'common.date': 'Date',
    'common.status': 'Status',
    'common.quantity': 'Quantity',
    'common.price': 'Price',
    'common.total': 'Total',

    // Finance
    'finance.title': 'Accounts & Clients',
    'finance.received': 'Total Received',
    'finance.remaining': 'Total Remaining',
    'finance.addTransaction': 'Add Transaction',
    'finance.clientName': 'Client Name',
    'finance.clientPhone': 'Client Phone',
    'finance.jobTitle': 'Job Account / Title',
    'finance.jobType': 'Job Type',
    'finance.paidAmount': 'Paid Amount',
    'finance.remainingAmount': 'Remaining Amount',
    'finance.expectedTime': 'Expected Time',
    'finance.export': 'Export to Excel',
    'finance.deleteConfirm': 'Are you sure you want to delete this transaction?',

    // Wood Inventory
    'wood.title': 'Wood Inventory',
    'wood.addSheet': 'Add Wood Sheet',
    'wood.addTitle': 'Add New Wood Sheet',
    'wood.type': 'Wood Type',
    'wood.selectType': 'Select type',
    'wood.thickness': 'Thickness (mm)',
    'wood.dimensions': 'Dimensions',
    'wood.pricePerSheet': 'Price per Sheet',
    'wood.quantity': 'Quantity',
    'wood.sheets': 'Sheets',
    'wood.totalValue': 'Total Inventory Value',
    'wood.totalDesc': 'Total value of all wood sheets in stock',
    'wood.allTypes': 'All Types',
    'wood.noItems': 'No wood items found.',
    'wood.startAdding': 'Add a new sheet to get started.',
    'wood.updatePrice': 'Update Price',
    'wood.priceUpdateSuccess': 'Price updated successfully',
    'wood.addSuccess': 'Wood item added successfully',
    'wood.export': 'Export to Excel',

    // Inventory
    'inventory.itemsList': 'Items List',
    'inventory.allCategories': 'All Categories',
    'inventory.refresh': 'Refresh',
    'inventory.noItems': 'No items found. Add your first item!',
    'inventory.noMatch': 'No items match your search.',
    'inventory.image': 'Image',
    'inventory.totalItems': 'Total Items',
    'inventory.deleteConfirm': 'Are you sure you want to delete this item?',
  },
  ar: {
    // Auth
    'auth.welcome': 'مرحباً بك في H&F',
    'auth.subtitle': 'نظام إدارة مستودع CNC',
    'auth.username': 'اسم المستخدم',
    'auth.password': 'كلمة المرور',
    'auth.login': 'تسجيل الدخول',
    'auth.loginError': 'اسم المستخدم أو كلمة المرور غير صحيحة',

    // Navigation
    'nav.dashboard': 'لوحة التحكم',
    'nav.addItem': 'إضافة عنصر جديد',
    'nav.inventory': 'المخزون',
    'nav.settings': 'الإعدادات',
    'nav.logout': 'تسجيل الخروج',
    'nav.search': 'البحث عن عناصر، فئات...',
    'nav.notifications': 'الإشعارات',
    'nav.noNotifications': 'لا توجد إشعارات جديدة',
    'nav.lowStockAlert': 'تنبيه مخزون منخفض',
    'nav.woodInventory': 'مخزون الخشب',

    // Dashboard
    'dashboard.welcome': 'مرحباً بعودتك',
    'dashboard.recentItems': 'الإضافات الأخيرة',
    'dashboard.lowStock': 'تنبيه المخزون المنخفض',
    'dashboard.totalItems': 'إجمالي العناصر',
    'dashboard.categories': 'الفئات',
    'dashboard.lowStockItems': 'مخزون منخفض',
    'dashboard.totalValue': 'القيمة الإجمالية',
    'dashboard.viewAll': 'عرض الكل',
    'dashboard.noRecentItems': 'لا توجد عناصر حديثة',
    'dashboard.noLowStock': 'جميع العناصر متوفرة بشكل جيد',
    'dashboard.addFirstItem': 'أضف أول عنصر',
    'dashboard.searchResults': 'نتائج البحث',
    'dashboard.viewAllResults': 'عرض كل النتائج',
    'dashboard.min': 'الحد الأدنى:',
    'dashboard.trend.recent': 'حديث',
    'dashboard.trend.active': 'نشط',
    'dashboard.trend.attention': 'يحتاج انتباه',
    'dashboard.trend.good': 'الكل جيد',
    'dashboard.trend.inventory': 'إجمالي المخزون',
    'dashboard.subtitle': 'إليك ما يحدث في مستودعك اليوم',
    'dashboard.manageWood': 'مخزون الخشب',
    'dashboard.woodStock': 'إدارة الأخشاب',

    // Add Item
    'addItem.title': 'إضافة عنصر جديد',
    'addItem.basicInfo': 'المعلومات الأساسية',
    'addItem.name': 'اسم العنصر',
    'addItem.sku': 'رمز التخزين',
    'addItem.description': 'الوصف',
    'addItem.images': 'الصور',
    'addItem.uploadImages': 'رفع الصور',
    'addItem.inventory': 'المخزون',
    'addItem.quantity': 'الكمية',
    'addItem.unit': 'الوحدة',
    'addItem.minLevel': 'الحد الأدنى',
    'addItem.maxLevel': 'الحد الأقصى',
    'addItem.location': 'الموقع',
    'addItem.pricing': 'التسعير',
    'addItem.purchasePrice': 'سعر الشراء',
    'addItem.sellingPrice': 'سعر البيع',
    'addItem.currency': 'العملة',
    'addItem.category': 'الفئة',
    'addItem.additional': 'معلومات إضافية',
    'addItem.supplier': 'المورد',
    'addItem.brand': 'العلامة التجارية',
    'addItem.dimensions': 'الأبعاد',
    'addItem.thickness': 'السمك',
    'addItem.weight': 'الوزن',
    'addItem.color': 'اللون',
    'addItem.notes': 'ملاحظات',
    'addItem.save': 'حفظ العنصر',
    'addItem.saveAndNew': 'حفظ وإضافة آخر',
    'addItem.cancel': 'إلغاء',
    'addItem.reset': 'إعادة تعيين',
    'addItem.success': 'تمت إضافة العنصر بنجاح',

    // Categories
    'category.rawMaterials': 'خامات',
    'category.tools': 'أدوات',
    'category.equipment': 'معدات',
    'category.consumables': 'مستهلكات',
    'category.fasteners': 'مسامير وبراغي',
    'category.measuring': 'أدوات قياس',
    'category.safety': 'معدات السلامة',
    'category.machineParts': 'قطع الآلات',
    'category.electrical': 'مكونات كهربائية',
    'category.other': 'أخرى',

    // Settings
    'settings.title': 'الإعدادات',
    'settings.profile': 'إعدادات الملف الشخصي',
    'settings.username': 'اسم المستخدم',
    'settings.changePassword': 'تغيير كلمة المرور',
    'settings.currentPassword': 'كلمة المرور الحالية',
    'settings.newPassword': 'كلمة المرور الجديدة',
    'settings.confirmPassword': 'تأكيد كلمة المرور',
    'settings.preferences': 'التفضيلات',
    'settings.language': 'اللغة',
    'settings.theme': 'المظهر',
    'settings.notifications': 'الإشعارات',
    'settings.lowStockAlerts': 'تنبيهات المخزون المنخفض',
    'settings.display': 'العرض',
    'settings.itemsPerPage': 'العناصر في الصفحة',
    'settings.sortOrder': 'ترتيب الفرز',
    'settings.save': 'حفظ التغييرات',
    'settings.success': 'تم تحديث الإعدادات بنجاح',

    // Common
    'common.loading': 'جاري التحميل...',
    'common.error': 'خطأ',
    'common.success': 'نجح',
    'common.confirm': 'تأكيد',
    'common.cancel': 'إلغاء',
    'common.delete': 'حذف',
    'common.edit': 'تعديل',
    'common.view': 'عرض',
    'common.actions': 'الإجراءات',
    'common.date': 'التاريخ',
    'common.status': 'الحالة',
    'common.quantity': 'الكمية',
    'common.price': 'السعر',
    'common.total': 'الإجمالي',

    // Finance
    'finance.title': 'الحسابات والعملاء',
    'finance.received': 'إجمالي المقبوضات',
    'finance.remaining': 'إجمالي المتبقي',
    'finance.addTransaction': 'إضافة معاملة',
    'finance.clientName': 'اسم العميل',
    'finance.clientPhone': 'رقم العميل',
    'finance.jobTitle': 'حساب الشغلانة',
    'finance.jobType': 'نوع الشغل',
    'finance.paidAmount': 'المبلغ المدفوع',
    'finance.remainingAmount': 'المبلغ المتبقي',
    'finance.expectedTime': 'الوقت المتوقع',
    'finance.export': 'تصدير إلى Excel',
    'finance.deleteConfirm': 'هل أنت متأكد من حذف هذه المعاملة؟',

    // Wood Inventory
    'wood.title': 'مخزون الخشب',
    'wood.addSheet': 'إضافة لوح خشب',
    'wood.addTitle': 'إضافة لوح خشب جديد',
    'wood.type': 'نوع الخشب',
    'wood.selectType': 'اختر النوع',
    'wood.thickness': 'السمك (مم)',
    'wood.dimensions': 'الأبعاد',
    'wood.pricePerSheet': 'سعر اللوح',
    'wood.quantity': 'الكمية',
    'wood.sheets': 'ألواح',
    'wood.totalValue': 'إجمالي قيمة المخزون',
    'wood.totalDesc': 'القيمة الإجمالية لجميع ألواح الخشب في المخزون',
    'wood.allTypes': 'كل الأنواع',
    'wood.noItems': 'لم يتم العثور على عناصر خشبية.',
    'wood.startAdding': 'أضف لوحًا جديدًا للبدء.',
    'wood.updatePrice': 'تحديث السعر',
    'wood.priceUpdateSuccess': 'تم تحديث السعر بنجاح',
    'wood.addSuccess': 'تمت إضافة عنصر الخشب بنجاح',
    'wood.export': 'تصدير إلى Excel',

    // Inventory
    'inventory.itemsList': 'قائمة العناصر',
    'inventory.allCategories': 'كل الفئات',
    'inventory.refresh': 'تحديث',
    'inventory.noItems': 'لم يتم العثور على عناصر. أضف أول عنصر!',
    'inventory.noMatch': 'لا توجد عناصر تطابق بحثك.',
    'inventory.image': 'الصورة',
    'inventory.totalItems': 'إجمالي العناصر',
    'inventory.deleteConfirm': 'هل أنت متأكد من حذف هذا العنصر؟',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = localStorage.getItem('language');
    return (stored as Language) || 'en';
  });

  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    localStorage.setItem('language', language);
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations['en']] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
