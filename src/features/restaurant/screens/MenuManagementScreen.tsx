import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import {
  guestOrderApi,
  MenuDto,
  MenuCategoryDto,
  MenuItemDto,
  VariantGroup,
  AddOnOption,
} from '@/services/guestOrderApi';
import { Button } from '@/components/common/Button';
import { UniversalSelect } from '@/components/common/UniversalSelect';
import { PageContainer, PageHeader, PageActions } from '@/components/layout';
import {
  StatusBadge,
  FormDrawer,
  FormSection,
  DetailDrawer,
} from '@/components/enterprise';
import { DataTable } from '@/components/data-table/DataTable';
import { toast } from 'sonner';
import {
  UtensilsCrossed,
  Plus,
  Clock,
  CheckCircle2,
  Power,
  Copy,
  Trash2,
  Edit,
  Eye,
  Calendar,
  Layers,
  Smartphone,
  Tablet,
  Monitor,
  Sparkles,
  Search,
} from 'lucide-react';

export const MenuManagementScreen: React.FC = () => {
  // Main Navigation Tabs
  const [activeTab, setActiveTab] = useState<'ITEMS' | 'MENUS' | 'CATEGORIES' | 'PREVIEW'>('ITEMS');

  // Loading States
  const [loadingItems, setLoadingItems] = useState<boolean>(true);
  const [loadingMenus, setLoadingMenus] = useState<boolean>(true);
  const [loadingCategories, setLoadingCategories] = useState<boolean>(true);

  // Data Collections
  const [items, setItems] = useState<MenuItemDto[]>([]);
  const [menus, setMenus] = useState<MenuDto[]>([]);
  const [categories, setCategories] = useState<MenuCategoryDto[]>([]);

  // Filters for Items
  const [itemSearch, setItemSearch] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');
  const [selectedDietaryFilter, setSelectedDietaryFilter] = useState<string>('ALL');
  const [selectedMenuFilter, setSelectedMenuFilter] = useState<string>('ALL');

  // Drawers: Item
  const [showItemDrawer, setShowItemDrawer] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<MenuItemDto | null>(null);
  const [selectedItemDetail, setSelectedItemDetail] = useState<MenuItemDto | null>(null);
  const [itemSubmitting, setItemSubmitting] = useState<boolean>(false);

  // Form Fields: Item
  const [itemCode, setItemCode] = useState<string>('');
  const [itemName, setItemName] = useState<string>('');
  const [itemCategory, setItemCategory] = useState<string>('MAINS');
  const [itemMenuId, setItemMenuId] = useState<number | undefined>(undefined);
  const [itemDescription, setItemDescription] = useState<string>('');
  const [itemPrice, setItemPrice] = useState<number>(20.0);
  const [itemTaxPercent, setItemTaxPercent] = useState<number>(5.0);
  const [itemPrepTime, setItemPrepTime] = useState<number>(15);
  const [itemDietaryType, setItemDietaryType] = useState<string>('VEG');
  const [itemIsAvailable, setItemIsAvailable] = useState<boolean>(true);
  const [itemIsGuestVisible, setItemIsGuestVisible] = useState<boolean>(true);
  const [itemIsFeatured, setItemIsFeatured] = useState<boolean>(false);
  const [itemImageUrl, setItemImageUrl] = useState<string>('');
  const [itemAllergens, setItemAllergens] = useState<string>('');
  const [itemVariants, setItemVariants] = useState<VariantGroup[]>([]);
  const [itemAddOns, setItemAddOns] = useState<AddOnOption[]>([]);

  // Drawers: Menu
  const [showMenuDrawer, setShowMenuDrawer] = useState<boolean>(false);
  const [editingMenu, setEditingMenu] = useState<MenuDto | null>(null);
  const [menuSubmitting, setMenuSubmitting] = useState<boolean>(false);

  // Form Fields: Menu
  const [menuCode, setMenuCode] = useState<string>('');
  const [menuName, setMenuName] = useState<string>('');
  const [menuDescription, setMenuDescription] = useState<string>('');
  const [menuType, setMenuType] = useState<string>('ALL_DAY');
  const [menuStatus, setMenuStatus] = useState<string>('PUBLISHED');
  const [menuIsGuestVisible, setMenuIsGuestVisible] = useState<boolean>(true);
  const [menuDisplayPriority, setMenuDisplayPriority] = useState<number>(1);
  const [menuAvailableDays, setMenuAvailableDays] = useState<string>('MON,TUE,WED,THU,FRI,SAT,SUN');
  const [menuStartTime, setMenuStartTime] = useState<string>('00:00');
  const [menuEndTime, setMenuEndTime] = useState<string>('23:59');
  const [menuImageUrl, setMenuImageUrl] = useState<string>('');

  // Drawers: Category
  const [showCategoryDrawer, setShowCategoryDrawer] = useState<boolean>(false);
  const [editingCategory, setEditingCategory] = useState<MenuCategoryDto | null>(null);
  const [categorySubmitting, setCategorySubmitting] = useState<boolean>(false);

  // Form Fields: Category
  const [categoryCode, setCategoryCode] = useState<string>('');
  const [categoryName, setCategoryName] = useState<string>('');
  const [categoryMenuId, setCategoryMenuId] = useState<number | undefined>(undefined);
  const [categoryDescription, setCategoryDescription] = useState<string>('');
  const [categoryDisplayOrder, setCategoryDisplayOrder] = useState<number>(1);
  const [categoryIsGuestVisible, setCategoryIsGuestVisible] = useState<boolean>(true);
  const [categoryImageUrl, setCategoryImageUrl] = useState<string>('');

  // Preview Viewport: 'MOBILE' | 'TABLET' | 'DESKTOP'
  const [previewViewport, setPreviewViewport] = useState<'MOBILE' | 'TABLET' | 'DESKTOP'>('MOBILE');
  const [previewCategory, setPreviewCategory] = useState<string>('ALL');

  // Fetch all collections
  const fetchAllData = useCallback(async () => {
    setLoadingItems(true);
    setLoadingMenus(true);
    setLoadingCategories(true);

    try {
      const [itemsRes, menusRes, catsRes] = await Promise.all([
        guestOrderApi.getMenuItems(),
        guestOrderApi.getMenus(),
        guestOrderApi.getCategories(),
      ]);

      if (itemsRes.success && itemsRes.data) setItems(itemsRes.data);
      if (menusRes.success && menusRes.data) setMenus(menusRes.data);
      if (catsRes.success && catsRes.data) setCategories(catsRes.data);
    } catch {
      toast.error('Failed to load menu configuration.');
    } finally {
      setLoadingItems(false);
      setLoadingMenus(false);
      setLoadingCategories(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // -------------------------------------------------------------
  // ITEM ACTIONS & FORM HANDLERS
  // -------------------------------------------------------------
  const handleOpenCreateItem = () => {
    setEditingItem(null);
    setItemCode(`MNU-${Math.floor(100 + Math.random() * 900)}`);
    setItemName('');
    setItemCategory(categories[0]?.categoryCode || 'MAINS');
    setItemMenuId(menus[0]?.id);
    setItemDescription('');
    setItemPrice(20.0);
    setItemTaxPercent(5.0);
    setItemPrepTime(15);
    setItemDietaryType('VEG');
    setItemIsAvailable(true);
    setItemIsGuestVisible(true);
    setItemIsFeatured(false);
    setItemImageUrl('');
    setItemAllergens('');
    setItemVariants([
      {
        name: 'Portion Size',
        required: true,
        options: [
          { name: 'Regular', price: 0 },
          { name: 'Large / Sharing', price: 6.5 },
        ],
      },
    ]);
    setItemAddOns([
      { name: 'Extra Sauce / Dip', price: 2.5 },
      { name: 'Truffle Glaze', price: 4.0 },
    ]);
    setShowItemDrawer(true);
  };

  const handleOpenEditItem = (item: MenuItemDto) => {
    setEditingItem(item);
    setItemCode(item.itemCode);
    setItemName(item.itemName);
    setItemCategory(item.category);
    setItemMenuId(item.menuId || undefined);
    setItemDescription(item.description || '');
    setItemPrice(item.price);
    setItemTaxPercent(item.taxPercent ?? 5.0);
    setItemPrepTime(item.preparationTimeMinutes);
    setItemDietaryType(item.dietaryType);
    setItemIsAvailable(item.isAvailable);
    setItemIsGuestVisible(item.isGuestVisible ?? true);
    setItemIsFeatured(item.isFeatured ?? false);
    setItemImageUrl(item.imageUrl || '');
    setItemAllergens(item.allergens || '');

    try {
      setItemVariants(item.variantsJson ? JSON.parse(item.variantsJson) : []);
    } catch {
      setItemVariants([]);
    }

    try {
      setItemAddOns(item.addOnsJson ? JSON.parse(item.addOnsJson) : []);
    } catch {
      setItemAddOns([]);
    }

    setShowItemDrawer(true);
  };

  const handleToggleItemAvailability = async (item: MenuItemDto) => {
    const res = await guestOrderApi.toggleItemAvailability(item.id, !item.isAvailable);
    if (res.success) {
      toast.success(`${item.itemName} is now ${!item.isAvailable ? 'Available' : 'Unavailable'}`);
      fetchAllData();
    } else {
      toast.error('Failed to update availability.');
    }
  };

  const handleDeleteItem = async (item: MenuItemDto) => {
    if (!window.confirm(`Are you sure you want to delete "${item.itemName}"?`)) return;
    const res = await guestOrderApi.deleteMenuItem(item.id);
    if (res.success) {
      toast.success('Dish removed from menu.');
      fetchAllData();
    } else {
      toast.error(res.message || 'Failed to delete dish.');
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemCode.trim() || !itemName.trim()) {
      toast.error('Item code and dish name are required.');
      return;
    }

    setItemSubmitting(true);
    const payload = {
      itemCode: itemCode.trim().toUpperCase(),
      itemName: itemName.trim(),
      category: itemCategory.trim().toUpperCase(),
      menuId: itemMenuId || null,
      description: itemDescription.trim() || null,
      price: Number(itemPrice),
      taxPercent: Number(itemTaxPercent),
      preparationTimeMinutes: Number(itemPrepTime),
      dietaryType: itemDietaryType,
      isAvailable: itemIsAvailable,
      isGuestVisible: itemIsGuestVisible,
      isFeatured: itemIsFeatured,
      imageUrl: itemImageUrl.trim() || null,
      allergens: itemAllergens.trim() || null,
      variantsJson: itemVariants.length > 0 ? JSON.stringify(itemVariants) : null,
      addOnsJson: itemAddOns.length > 0 ? JSON.stringify(itemAddOns) : null,
    };

    if (editingItem) {
      const res = await guestOrderApi.updateMenuItem(editingItem.id, payload);
      if (res.success) {
        toast.success('Dish updated successfully.');
        setShowItemDrawer(false);
        fetchAllData();
      } else {
        toast.error(res.message || 'Failed to update dish.');
      }
    } else {
      const res = await guestOrderApi.createMenuItem(payload);
      if (res.success) {
        toast.success('New dish added to menu.');
        setShowItemDrawer(false);
        fetchAllData();
      } else {
        toast.error(res.message || 'Failed to add dish.');
      }
    }
    setItemSubmitting(false);
  };

  // -------------------------------------------------------------
  // MENU ACTIONS & FORM HANDLERS
  // -------------------------------------------------------------
  const handleOpenCreateMenu = () => {
    setEditingMenu(null);
    setMenuCode(`MNU-SCH-${Math.floor(100 + Math.random() * 900)}`);
    setMenuName('');
    setMenuDescription('');
    setMenuType('ALL_DAY');
    setMenuStatus('PUBLISHED');
    setMenuIsGuestVisible(true);
    setMenuDisplayPriority(menus.length + 1);
    setMenuAvailableDays('MON,TUE,WED,THU,FRI,SAT,SUN');
    setMenuStartTime('00:00');
    setMenuEndTime('23:59');
    setMenuImageUrl('');
    setShowMenuDrawer(true);
  };

  const handleOpenEditMenu = (menu: MenuDto) => {
    setEditingMenu(menu);
    setMenuCode(menu.menuCode);
    setMenuName(menu.menuName);
    setMenuDescription(menu.description || '');
    setMenuType(menu.menuType);
    setMenuStatus(menu.status);
    setMenuIsGuestVisible(menu.isGuestVisible);
    setMenuDisplayPriority(menu.displayPriority);
    setMenuAvailableDays(menu.availableDays || 'MON,TUE,WED,THU,FRI,SAT,SUN');
    setMenuStartTime(menu.startTime || '00:00');
    setMenuEndTime(menu.endTime || '23:59');
    setMenuImageUrl(menu.imageUrl || '');
    setShowMenuDrawer(true);
  };

  const handleToggleMenuStatus = async (menu: MenuDto) => {
    const nextStatus = menu.status === 'PUBLISHED' ? 'UNPUBLISHED' : 'PUBLISHED';
    const res = await guestOrderApi.toggleMenuStatus(menu.id, nextStatus);
    if (res.success) {
      toast.success(`Menu marked as ${nextStatus}.`);
      fetchAllData();
    } else {
      toast.error('Failed to update menu status.');
    }
  };

  const handleDuplicateMenu = async (menu: MenuDto) => {
    const res = await guestOrderApi.duplicateMenu(menu.id);
    if (res.success) {
      toast.success(`Duplicated "${menu.menuName}".`);
      fetchAllData();
    } else {
      toast.error('Failed to duplicate menu.');
    }
  };

  const handleDeleteMenu = async (menu: MenuDto) => {
    if (!window.confirm(`Delete menu "${menu.menuName}"? Associated dishes will be unassigned.`)) return;
    const res = await guestOrderApi.deleteMenu(menu.id);
    if (res.success) {
      toast.success('Menu deleted.');
      fetchAllData();
    } else {
      toast.error(res.message || 'Failed to delete menu.');
    }
  };

  const handleSaveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!menuCode.trim() || !menuName.trim()) {
      toast.error('Menu code and name are required.');
      return;
    }

    setMenuSubmitting(true);
    const payload = {
      menuCode: menuCode.trim().toUpperCase(),
      menuName: menuName.trim(),
      description: menuDescription.trim() || null,
      menuType,
      status: menuStatus,
      isGuestVisible: menuIsGuestVisible,
      displayPriority: Number(menuDisplayPriority),
      availableDays: menuAvailableDays,
      startTime: menuStartTime || null,
      endTime: menuEndTime || null,
      imageUrl: menuImageUrl.trim() || null,
    };

    if (editingMenu) {
      const res = await guestOrderApi.updateMenu(editingMenu.id, payload);
      if (res.success) {
        toast.success('Menu updated.');
        setShowMenuDrawer(false);
        fetchAllData();
      } else {
        toast.error(res.message || 'Failed to update menu.');
      }
    } else {
      const res = await guestOrderApi.createMenu(payload);
      if (res.success) {
        toast.success('Menu created.');
        setShowMenuDrawer(false);
        fetchAllData();
      } else {
        toast.error(res.message || 'Failed to create menu.');
      }
    }
    setMenuSubmitting(false);
  };

  // -------------------------------------------------------------
  // CATEGORY ACTIONS & FORM HANDLERS
  // -------------------------------------------------------------
  const handleOpenCreateCategory = () => {
    setEditingCategory(null);
    setCategoryCode(`CAT-${Math.floor(100 + Math.random() * 900)}`);
    setCategoryName('');
    setCategoryMenuId(menus[0]?.id);
    setCategoryDescription('');
    setCategoryDisplayOrder(categories.length + 1);
    setCategoryIsGuestVisible(true);
    setCategoryImageUrl('');
    setShowCategoryDrawer(true);
  };

  const handleOpenEditCategory = (cat: MenuCategoryDto) => {
    setEditingCategory(cat);
    setCategoryCode(cat.categoryCode);
    setCategoryName(cat.categoryName);
    setCategoryMenuId(cat.menuId || undefined);
    setCategoryDescription(cat.description || '');
    setCategoryDisplayOrder(cat.displayOrder);
    setCategoryIsGuestVisible(cat.isGuestVisible);
    setCategoryImageUrl(cat.imageUrl || '');
    setShowCategoryDrawer(true);
  };

  const handleDeleteCategory = async (cat: MenuCategoryDto) => {
    if (!window.confirm(`Delete category "${cat.categoryName}"?`)) return;
    const res = await guestOrderApi.deleteCategory(cat.id);
    if (res.success) {
      toast.success('Category deleted.');
      fetchAllData();
    } else {
      toast.error('Failed to delete category.');
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryCode.trim() || !categoryName.trim()) {
      toast.error('Category code and name are required.');
      return;
    }

    setCategorySubmitting(true);
    const payload = {
      categoryCode: categoryCode.trim().toUpperCase(),
      categoryName: categoryName.trim(),
      menuId: categoryMenuId || null,
      description: categoryDescription.trim() || null,
      displayOrder: Number(categoryDisplayOrder),
      isGuestVisible: categoryIsGuestVisible,
      imageUrl: categoryImageUrl.trim() || null,
    };

    if (editingCategory) {
      const res = await guestOrderApi.updateCategory(editingCategory.id, payload);
      if (res.success) {
        toast.success('Category updated.');
        setShowCategoryDrawer(false);
        fetchAllData();
      } else {
        toast.error(res.message || 'Failed to update category.');
      }
    } else {
      const res = await guestOrderApi.createCategory(payload);
      if (res.success) {
        toast.success('Category added.');
        setShowCategoryDrawer(false);
        fetchAllData();
      } else {
        toast.error(res.message || 'Failed to add category.');
      }
    }
    setCategorySubmitting(false);
  };

  // -------------------------------------------------------------
  // FILTERED DATA
  // -------------------------------------------------------------
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.itemName.toLowerCase().includes(itemSearch.toLowerCase()) ||
        item.itemCode.toLowerCase().includes(itemSearch.toLowerCase());
      const matchesCat =
        selectedCategoryFilter === 'ALL' || item.category === selectedCategoryFilter;
      const matchesDiet =
        selectedDietaryFilter === 'ALL' || item.dietaryType === selectedDietaryFilter;
      const matchesMenu =
        selectedMenuFilter === 'ALL' || (item.menuId && String(item.menuId) === selectedMenuFilter);

      return matchesSearch && matchesCat && matchesDiet && matchesMenu;
    });
  }, [items, itemSearch, selectedCategoryFilter, selectedDietaryFilter, selectedMenuFilter]);

  // -------------------------------------------------------------
  // TABLE COLUMNS (Single-Row Standard: Strict h-10.5, no wrap)
  // -------------------------------------------------------------
  const itemColumns = useMemo<ColumnDef<any, any>[]>(
    () => [
      {
        accessorKey: 'itemCode',
        header: 'Code',
        size: 110,
        cell: (info) => (
          <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'itemName',
        header: 'Dish / Item',
        minSize: 200,
        cell: (info) => {
          const item = info.row.original as MenuItemDto;
          return (
            <div className="flex items-center gap-2 truncate">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.itemName}
                  className="w-7 h-7 rounded-md object-cover border border-slate-200 dark:border-slate-800 shrink-0"
                />
              ) : (
                <div className="w-7 h-7 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-center shrink-0">
                  <UtensilsCrossed className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                </div>
              )}
              <div className="truncate">
                <span className="font-medium text-slate-900 dark:text-slate-100 text-xs">
                  {item.itemName}
                </span>
                {item.isFeatured && (
                  <span className="ml-1.5 px-1 py-0.2 rounded text-[9px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    ★
                  </span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: 'category',
        header: 'Category',
        size: 130,
        cell: (info) => (
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'price',
        header: 'Base Price',
        size: 100,
        cell: (info) => (
          <span className="font-semibold text-slate-900 dark:text-slate-100 text-xs">
            ${info.getValue<number>().toFixed(2)}
          </span>
        ),
      },
      {
        accessorKey: 'dietaryType',
        header: 'Dietary',
        size: 100,
        cell: (info) => {
          const d = info.getValue<string>();
          const isVeg = d === 'VEG' || d === 'VEGAN';
          return (
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                isVeg
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800'
                  : 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              {d}
            </span>
          );
        },
      },
      {
        accessorKey: 'preparationTimeMinutes',
        header: 'Prep Time',
        size: 90,
        cell: (info) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {info.getValue<number>()} mins
          </span>
        ),
      },
      {
        accessorKey: 'isAvailable',
        header: 'Live Stock',
        size: 110,
        cell: (info) => {
          const item = info.row.original as MenuItemDto;
          return (
            <button
              onClick={() => handleToggleItemAvailability(item)}
              title="Click to toggle availability"
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold transition-all ${
                item.isAvailable
                  ? 'bg-emerald-100/80 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 hover:bg-emerald-200'
                  : 'bg-rose-100/80 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 hover:bg-rose-200'
              }`}
            >
              <Power className="w-2.5 h-2.5" />
              {item.isAvailable ? 'In Stock' : 'Out of Stock'}
            </button>
          );
        },
      },
      {
        accessorKey: 'isGuestVisible',
        header: 'Guest Portal',
        size: 100,
        cell: (info) => {
          const val = info.getValue<boolean>() ?? true;
          return (
            <StatusBadge
              status={val ? 'VISIBLE' : 'HIDDEN'}
              variant={val ? 'success' : 'neutral'}
            />
          );
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 100,
        cell: (info) => {
          const item = info.row.original as MenuItemDto;
          return (
            <div className="flex items-center gap-1">
              <button
                onClick={() => setSelectedItemDetail(item)}
                title="View Specifications"
                className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleOpenEditItem(item)}
                title="Edit Dish"
                className="p-1 text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/50 rounded transition-colors"
              >
                <Edit className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDeleteItem(item)}
                title="Delete Dish"
                className="p-1 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        },
      },
    ],
    []
  );

  const menuColumns = useMemo<ColumnDef<any, any>[]>(
    () => [
      {
        accessorKey: 'menuCode',
        header: 'Code',
        size: 120,
        cell: (info) => (
          <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'menuName',
        header: 'Menu Title',
        minSize: 220,
        cell: (info) => {
          const m = info.row.original as MenuDto;
          return (
            <div className="flex flex-col truncate">
              <span className="font-medium text-slate-900 dark:text-slate-100 text-xs">
                {m.menuName}
              </span>
              {m.description && (
                <span className="text-[10px] text-slate-500 truncate">{m.description}</span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: 'menuType',
        header: 'Type',
        size: 110,
        cell: (info) => (
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'startTime',
        header: 'Schedule Hours',
        size: 140,
        cell: (info) => {
          const m = info.row.original as MenuDto;
          return (
            <span className="text-xs font-mono text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              {m.startTime || '00:00'} – {m.endTime || '23:59'}
            </span>
          );
        },
      },
      {
        accessorKey: 'itemCount',
        header: 'Dishes',
        size: 80,
        cell: (info) => (
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {info.getValue<number>()} items
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Publish Status',
        size: 120,
        cell: (info) => {
          const m = info.row.original as MenuDto;
          const isPub = m.status === 'PUBLISHED';
          return (
            <button
              onClick={() => handleToggleMenuStatus(m)}
              title="Click to toggle publish status"
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                isPub
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {isPub ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
              {m.status}
            </button>
          );
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 110,
        cell: (info) => {
          const menu = info.row.original as MenuDto;
          return (
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleOpenEditMenu(menu)}
                title="Edit Menu"
                className="p-1 text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/50 rounded transition-colors"
              >
                <Edit className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDuplicateMenu(menu)}
                title="Duplicate Menu"
                className="p-1 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDeleteMenu(menu)}
                title="Delete Menu"
                className="p-1 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        },
      },
    ],
    []
  );

  const categoryColumns = useMemo<ColumnDef<any, any>[]>(
    () => [
      {
        accessorKey: 'categoryCode',
        header: 'Code',
        size: 120,
        cell: (info) => (
          <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'categoryName',
        header: 'Category Name',
        minSize: 200,
        cell: (info) => {
          const cat = info.row.original as MenuCategoryDto;
          return (
            <div className="flex items-center gap-2 truncate">
              <div className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                <Layers className="w-3 h-3 text-slate-500" />
              </div>
              <span className="font-medium text-xs text-slate-900 dark:text-slate-100 truncate">
                {cat.categoryName}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: 'menuName',
        header: 'Assigned Menu',
        size: 160,
        cell: (info) => (
          <span className="text-xs text-slate-600 dark:text-slate-400 truncate">
            {info.getValue<string>() || 'Global (All Menus)'}
          </span>
        ),
      },
      {
        accessorKey: 'displayOrder',
        header: 'Display Priority',
        size: 110,
        cell: (info) => (
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            #{info.getValue<number>()}
          </span>
        ),
      },
      {
        accessorKey: 'isGuestVisible',
        header: 'Guest Visible',
        size: 110,
        cell: (info) => {
          const val = info.getValue<boolean>();
          return (
            <StatusBadge
              status={val ? 'VISIBLE' : 'HIDDEN'}
              variant={val ? 'success' : 'neutral'}
            />
          );
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 90,
        cell: (info) => {
          const cat = info.row.original as MenuCategoryDto;
          return (
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleOpenEditCategory(cat)}
                title="Edit Category"
                className="p-1 text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/50 rounded transition-colors"
              >
                <Edit className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDeleteCategory(cat)}
                title="Delete Category"
                className="p-1 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        },
      },
    ],
    []
  );

  return (
    <PageContainer>
      <PageHeader
        title="Restaurant & In-Room Menu Management"
        badge={<StatusBadge status="ACTIVE" label="Live F&B Engine" />}
        actions={
          <PageActions>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchAllData}
              className="text-xs h-8"
            >
              Refresh
            </Button>

            {activeTab === 'ITEMS' && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                onClick={handleOpenCreateItem}
                className="text-xs h-8 bg-amber-600 hover:bg-amber-700 text-white"
              >
                Add New Dish
              </Button>
            )}

            {activeTab === 'MENUS' && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                onClick={handleOpenCreateMenu}
                className="text-xs h-8 bg-amber-600 hover:bg-amber-700 text-white"
              >
                Create Menu
              </Button>
            )}

            {activeTab === 'CATEGORIES' && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                onClick={handleOpenCreateCategory}
                className="text-xs h-8 bg-amber-600 hover:bg-amber-700 text-white"
              >
                Add Category
              </Button>
            )}
          </PageActions>
        }
      />

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 mb-4">
        {[
          { key: 'ITEMS', label: `Dishes & Items (${items.length})`, icon: UtensilsCrossed },
          { key: 'MENUS', label: `Menus & Schedules (${menus.length})`, icon: Calendar },
          { key: 'CATEGORIES', label: `Categories (${categories.length})`, icon: Layers },
          { key: 'PREVIEW', label: 'Preview as Guest', icon: Smartphone },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all ${
                isActive
                  ? 'border-amber-600 text-amber-600 dark:text-amber-400 bg-amber-50/30 dark:bg-amber-950/10'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: DISHES & ITEMS */}
      {activeTab === 'ITEMS' && (
        <div className="space-y-3">
          {/* Filter Toolbar */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 bg-slate-50/80 dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                value={itemSearch}
                onChange={(e) => setItemSearch(e.target.value)}
                placeholder="Search dish name or code..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded focus:ring-1 focus:ring-amber-500 outline-none"
              />
            </div>

            <UniversalSelect
              label=""
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Categories' },
                ...categories.map((c) => ({ value: c.categoryCode, label: c.categoryName })),
              ]}
              className="text-xs h-8"
            />

            <UniversalSelect
              label=""
              value={selectedDietaryFilter}
              onChange={(e) => setSelectedDietaryFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Dietary Classifications' },
                { value: 'VEG', label: 'Vegetarian (VEG)' },
                { value: 'NON_VEG', label: 'Non-Vegetarian' },
                { value: 'VEGAN', label: 'Vegan Plant-Based' },
                { value: 'EGG', label: 'Contains Egg' },
              ]}
              className="text-xs h-8"
            />

            <UniversalSelect
              label=""
              value={selectedMenuFilter}
              onChange={(e) => setSelectedMenuFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Menus & Outlets' },
                ...menus.map((m) => ({ value: String(m.id), label: m.menuName })),
              ]}
              className="text-xs h-8"
            />
          </div>

          {/* Data Table */}
          <DataTable<any>
            data={filteredItems}
            columns={itemColumns}
            totalCount={filteredItems.length}
            pageIndex={0}
            pageSize={50}
            onPageChange={() => {}}
            onPageSizeChange={() => {}}
            isLoading={loadingItems}
          />
        </div>
      )}

      {/* TAB 2: MENUS & SCHEDULES */}
      {activeTab === 'MENUS' && (
        <div className="space-y-3">
          <DataTable<any>
            data={menus}
            columns={menuColumns}
            totalCount={menus.length}
            pageIndex={0}
            pageSize={50}
            onPageChange={() => {}}
            onPageSizeChange={() => {}}
            isLoading={loadingMenus}
          />
        </div>
      )}

      {/* TAB 3: CATEGORIES */}
      {activeTab === 'CATEGORIES' && (
        <div className="space-y-3">
          <DataTable<any>
            data={categories}
            columns={categoryColumns}
            totalCount={categories.length}
            pageIndex={0}
            pageSize={50}
            onPageChange={() => {}}
            onPageSizeChange={() => {}}
            isLoading={loadingCategories}
          />
        </div>
      )}

      {/* TAB 4: LIVE GUEST PREVIEW (Interactive Admin Preview) */}
      {activeTab === 'PREVIEW' && (
        <div className="space-y-4">
          {/* Viewport Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 text-white p-3 rounded-xl shadow-lg border border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Live Guest Ordering Sandbox
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                Non-transactional Preview
              </span>
            </div>

            <div className="flex items-center gap-2 bg-slate-800/80 p-1 rounded-lg border border-slate-700">
              <button
                onClick={() => setPreviewViewport('MOBILE')}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded transition-all ${
                  previewViewport === 'MOBILE'
                    ? 'bg-amber-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                Mobile (375px)
              </button>
              <button
                onClick={() => setPreviewViewport('TABLET')}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded transition-all ${
                  previewViewport === 'TABLET'
                    ? 'bg-amber-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Tablet className="w-3.5 h-3.5" />
                Tablet (768px)
              </button>
              <button
                onClick={() => setPreviewViewport('DESKTOP')}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded transition-all ${
                  previewViewport === 'DESKTOP'
                    ? 'bg-amber-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                Desktop (1200px)
              </button>
            </div>
          </div>

          {/* Sandbox Frame Container */}
          <div className="flex justify-center bg-slate-100 dark:bg-slate-950 p-6 rounded-2xl border border-slate-300 dark:border-slate-800 min-h-[680px]">
            <div
              className={`transition-all duration-300 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col ${
                previewViewport === 'MOBILE'
                  ? 'w-[375px] h-[720px]'
                  : previewViewport === 'TABLET'
                  ? 'w-[768px] h-[720px]'
                  : 'w-full max-w-[1200px] h-[720px]'
              }`}
            >
              {/* Device Header Bar */}
              <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between text-[11px] shrink-0">
                <span className="font-semibold text-amber-400">Grand Hotel & Resort • Room 101</span>
                <span className="text-slate-400">Guest In-Room Dining</span>
              </div>

              {/* Guest Portal Body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Hero Header */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-md">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-serif font-bold text-base">In-Room Culinary Service</h3>
                      <p className="text-xs text-amber-100 mt-0.5">
                        Freshly prepared dishes delivered directly to Suite 101
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                      <UtensilsCrossed className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                {/* Category Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  <button
                    onClick={() => setPreviewCategory('ALL')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-full shrink-0 transition-colors ${
                      previewCategory === 'ALL'
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    All Items
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setPreviewCategory(c.categoryCode)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-full shrink-0 transition-colors ${
                        previewCategory === c.categoryCode
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {c.categoryName}
                    </button>
                  ))}
                </div>

                {/* Products Grid */}
                <div
                  className={`grid gap-3 ${
                    previewViewport === 'MOBILE'
                      ? 'grid-cols-1'
                      : previewViewport === 'TABLET'
                      ? 'grid-cols-2'
                      : 'grid-cols-3'
                  }`}
                >
                  {items
                    .filter(
                      (item) =>
                        item.isAvailable &&
                        (previewCategory === 'ALL' || item.category === previewCategory)
                    )
                    .map((item) => (
                      <div
                        key={item.id}
                        className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm flex flex-col justify-between p-3"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                                item.dietaryType === 'VEG' || item.dietaryType === 'VEGAN'
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                              }`}
                            >
                              {item.dietaryType}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {item.preparationTimeMinutes}m
                            </span>
                          </div>

                          <h4 className="font-semibold text-xs text-slate-900 dark:text-slate-100 line-clamp-1">
                            {item.itemName}
                          </h4>
                          {item.description && (
                            <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                              {item.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100 dark:border-slate-700/50">
                          <span className="font-bold text-xs text-slate-900 dark:text-slate-100">
                            ${item.price.toFixed(2)}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                            + Add to Order
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* DRAWER: CREATE / EDIT DISH ITEM */}
      {/* ------------------------------------------------------------- */}
      <FormDrawer
        isOpen={showItemDrawer}
        onClose={() => setShowItemDrawer(false)}
        onSubmit={handleSaveItem}
        title={editingItem ? `Edit Dish: ${editingItem.itemName}` : 'Add New Culinary Dish'}
        submitText={editingItem ? 'Save Changes' : 'Create Dish'}
        isLoading={itemSubmitting}
        width="lg"
      >
        <div className="space-y-4">
          <FormSection title="Dish Identity & Pricing">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Item Code *
                </label>
                <input
                  type="text"
                  required
                  value={itemCode}
                  onChange={(e) => setItemCode(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded font-mono uppercase"
                  placeholder="e.g. MNU-MAIN-01"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Dish Title *
                </label>
                <input
                  type="text"
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded"
                  placeholder="e.g. Pan-Seared Atlantic Halibut"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Category *
                </label>
                <UniversalSelect
                  label=""
                  value={itemCategory}
                  onChange={(e) => setItemCategory(e.target.value)}
                  options={categories.map((c) => ({
                    value: c.categoryCode,
                    label: c.categoryName,
                  }))}
                  className="text-xs h-8"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Menu Schedule
                </label>
                <UniversalSelect
                  label=""
                  value={itemMenuId ? String(itemMenuId) : ''}
                  onChange={(e) => setItemMenuId(e.target.value ? Number(e.target.value) : undefined)}
                  options={[
                    { value: '', label: 'Global (All Menus)' },
                    ...menus.map((m) => ({ value: String(m.id), label: m.menuName })),
                  ]}
                  className="text-xs h-8"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Base Price ($) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={itemPrice}
                  onChange={(e) => setItemPrice(parseFloat(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tax Percent (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={itemTaxPercent}
                  onChange={(e) => setItemTaxPercent(parseFloat(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Prep Time (Mins)
                </label>
                <input
                  type="number"
                  min="1"
                  value={itemPrepTime}
                  onChange={(e) => setItemPrepTime(parseInt(e.target.value, 10))}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Dietary Classification
                </label>
                <UniversalSelect
                  label=""
                  value={itemDietaryType}
                  onChange={(e) => setItemDietaryType(e.target.value)}
                  options={[
                    { value: 'VEG', label: 'Vegetarian' },
                    { value: 'NON_VEG', label: 'Non-Vegetarian' },
                    { value: 'VEGAN', label: 'Vegan Plant-Based' },
                    { value: 'EGG', label: 'Contains Egg' },
                  ]}
                  className="text-xs h-8"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Culinary Description
              </label>
              <textarea
                rows={2}
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
                placeholder="Key ingredients, culinary techniques, and seasoning..."
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded"
              />
            </div>
          </FormSection>

          <FormSection title="Media & Allergens">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={itemImageUrl}
                  onChange={(e) => setItemImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Allergen Alerts
                </label>
                <input
                  type="text"
                  value={itemAllergens}
                  onChange={(e) => setItemAllergens(e.target.value)}
                  placeholder="e.g. Dairy, Gluten, Tree Nuts, Shellfish"
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded"
                />
              </div>
            </div>

            <div className="flex items-center gap-6 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={itemIsAvailable}
                  onChange={(e) => setItemIsAvailable(e.target.checked)}
                  className="w-4 h-4 text-amber-600 rounded border-slate-300"
                />
                <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                  In Stock / Orderable
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={itemIsGuestVisible}
                  onChange={(e) => setItemIsGuestVisible(e.target.checked)}
                  className="w-4 h-4 text-amber-600 rounded border-slate-300"
                />
                <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                  Visible in Guest Portal
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={itemIsFeatured}
                  onChange={(e) => setItemIsFeatured(e.target.checked)}
                  className="w-4 h-4 text-amber-600 rounded border-slate-300"
                />
                <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                  Featured Chef Specialty
                </span>
              </label>
            </div>
          </FormSection>

          {/* Variants & Add-ons configuration preview */}
          <FormSection title="Configurable Variants & Add-ons">
            <div className="bg-slate-50 dark:bg-slate-950/40 p-3 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Active Customizations:
                </span>
                <span className="text-[10px] text-slate-500">
                  {itemVariants.length} Variant Group(s) • {itemAddOns.length} Add-on(s)
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Guests can select portion sizes and gourmet add-ons directly in the mobile ordering sheet with automatic server-side price calculation.
              </p>
            </div>
          </FormSection>
        </div>
      </FormDrawer>

      {/* ------------------------------------------------------------- */}
      {/* DRAWER: CREATE / EDIT MENU SCHEDULE */}
      {/* ------------------------------------------------------------- */}
      <FormDrawer
        isOpen={showMenuDrawer}
        onClose={() => setShowMenuDrawer(false)}
        onSubmit={handleSaveMenu}
        title={editingMenu ? `Edit Menu: ${editingMenu.menuName}` : 'Create Menu Schedule'}
        submitText={editingMenu ? 'Save Menu' : 'Create Menu'}
        isLoading={menuSubmitting}
        width="md"
      >
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Menu Code *
            </label>
            <input
              type="text"
              required
              value={menuCode}
              onChange={(e) => setMenuCode(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded font-mono uppercase"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Menu Name *
            </label>
            <input
              type="text"
              required
              value={menuName}
              onChange={(e) => setMenuName(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded"
              placeholder="e.g. Late-Night In-Room Dining"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Menu Type
              </label>
              <UniversalSelect
                label=""
                value={menuType}
                onChange={(e) => setMenuType(e.target.value)}
                options={[
                  { value: 'ALL_DAY', label: 'All Day (24/7)' },
                  { value: 'BREAKFAST', label: 'Breakfast Menu' },
                  { value: 'LUNCH', label: 'Lunch Menu' },
                  { value: 'DINNER', label: 'Dinner Menu' },
                  { value: 'LATE_NIGHT', label: 'Late Night Cravings' },
                  { value: 'SPECIAL', label: 'Chef Specialty' },
                ]}
                className="text-xs h-8"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Status
              </label>
              <UniversalSelect
                label=""
                value={menuStatus}
                onChange={(e) => setMenuStatus(e.target.value)}
                options={[
                  { value: 'PUBLISHED', label: 'Published (Active)' },
                  { value: 'DRAFT', label: 'Draft' },
                  { value: 'UNPUBLISHED', label: 'Unpublished' },
                ]}
                className="text-xs h-8"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Start Time (HH:mm)
              </label>
              <input
                type="time"
                value={menuStartTime}
                onChange={(e) => setMenuStartTime(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                End Time (HH:mm)
              </label>
              <input
                type="time"
                value={menuEndTime}
                onChange={(e) => setMenuEndTime(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Available Days (Comma Separated)
            </label>
            <input
              type="text"
              value={menuAvailableDays}
              onChange={(e) => setMenuAvailableDays(e.target.value)}
              placeholder="MON,TUE,WED,THU,FRI,SAT,SUN"
              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded font-mono uppercase"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={menuDescription}
              onChange={(e) => setMenuDescription(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded"
            />
          </div>
        </div>
      </FormDrawer>

      {/* ------------------------------------------------------------- */}
      {/* DRAWER: CREATE / EDIT CATEGORY */}
      {/* ------------------------------------------------------------- */}
      <FormDrawer
        isOpen={showCategoryDrawer}
        onClose={() => setShowCategoryDrawer(false)}
        onSubmit={handleSaveCategory}
        title={editingCategory ? `Edit Category: ${editingCategory.categoryName}` : 'Add Menu Category'}
        submitText={editingCategory ? 'Save Category' : 'Add Category'}
        isLoading={categorySubmitting}
        width="md"
      >
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Category Code *
            </label>
            <input
              type="text"
              required
              value={categoryCode}
              onChange={(e) => setCategoryCode(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded font-mono uppercase"
              placeholder="e.g. MAINS, APPETIZERS"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded"
              placeholder="e.g. Signature Mains & Grills"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Assign to Menu
              </label>
              <UniversalSelect
                label=""
                value={categoryMenuId ? String(categoryMenuId) : ''}
                onChange={(e) => setCategoryMenuId(e.target.value ? Number(e.target.value) : undefined)}
                options={[
                  { value: '', label: 'Global (All Menus)' },
                  ...menus.map((m) => ({ value: String(m.id), label: m.menuName })),
                ]}
                className="text-xs h-8"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Display Order
              </label>
              <input
                type="number"
                min="1"
                value={categoryDisplayOrder}
                onChange={(e) => setCategoryDisplayOrder(parseInt(e.target.value, 10))}
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={categoryIsGuestVisible}
                onChange={(e) => setCategoryIsGuestVisible(e.target.checked)}
                className="w-4 h-4 text-amber-600 rounded border-slate-300"
              />
              <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                Visible in Guest Mobile Ordering Tabs
              </span>
            </label>
          </div>
        </div>
      </FormDrawer>

      {/* ------------------------------------------------------------- */}
      {/* DETAIL DRAWER: ITEM SPECIFICATIONS */}
      {/* ------------------------------------------------------------- */}
      {selectedItemDetail && (
        <DetailDrawer
          isOpen={!!selectedItemDetail}
          onClose={() => setSelectedItemDetail(null)}
          title={`Dish Specs: ${selectedItemDetail.itemName}`}
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3">
              {selectedItemDetail.imageUrl ? (
                <img
                  src={selectedItemDetail.imageUrl}
                  alt={selectedItemDetail.itemName}
                  className="w-20 h-20 rounded-xl object-cover border border-slate-200 dark:border-slate-800"
                />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-center">
                  <UtensilsCrossed className="w-8 h-8 text-amber-600 dark:text-amber-400" />
                </div>
              )}
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                  {selectedItemDetail.itemName}
                </h3>
                <p className="font-mono text-xs text-slate-500">{selectedItemDetail.itemCode}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-bold text-amber-600 text-sm">
                    ${selectedItemDetail.price.toFixed(2)}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-600 dark:text-slate-400">
                    {selectedItemDetail.preparationTimeMinutes} min prep
                  </span>
                </div>
              </div>
            </div>

            {selectedItemDetail.description && (
              <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Description
                </span>
                <p className="text-slate-700 dark:text-slate-300">
                  {selectedItemDetail.description}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 block">Category</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {selectedItemDetail.category}
                </span>
              </div>
              <div className="p-2.5 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 block">Dietary Type</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {selectedItemDetail.dietaryType}
                </span>
              </div>
            </div>

            {selectedItemDetail.allergens && (
              <div className="p-2.5 bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 rounded-lg">
                <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase block mb-0.5">
                  Allergen Warnings
                </span>
                <span className="text-slate-700 dark:text-slate-300">
                  {selectedItemDetail.allergens}
                </span>
              </div>
            )}

            <div className="pt-3 flex justify-end">
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setSelectedItemDetail(null);
                  handleOpenEditItem(selectedItemDetail);
                }}
                className="bg-amber-600 hover:bg-amber-700 text-white"
              >
                Edit Dish
              </Button>
            </div>
          </div>
        </DetailDrawer>
      )}
    </PageContainer>
  );
};
