import { api } from './api';

export interface RoomQrCodeDto {
  id: number;
  propertyId: number;
  roomId: number;
  roomNumber: string;
  roomType: string;
  qrToken: string;
  qrUrl: string;
  requirePin: boolean;
  pinCode?: string | null;
  isActive: boolean;
  scanCount: number;
  generatedAt: string;
  lastScannedAt?: string | null;
}

export interface GenerateRoomQrRequest {
  roomId: number;
  requirePin?: boolean;
  pinCode?: string | null;
}

export interface BulkGenerateRoomQrRequest {
  roomIds?: number[];
  overwriteExisting?: boolean;
}

export interface QrValidationResultDto {
  isValid: boolean;
  errorCode?: string | null;
  errorMessage?: string | null;
  propertyId?: number | null;
  propertyName?: string | null;
  roomId?: number | null;
  roomNumber?: string | null;
  roomType?: string | null;
  requirePin: boolean;
  isOccupied: boolean;
  guestName?: string | null;
  sessionToken?: string | null;
}

export interface GuestSessionInitRequest {
  qrToken: string;
  pinCode?: string | null;
  guestName?: string | null;
  guestPhone?: string | null;
}

export interface GuestSessionDto {
  sessionToken: string;
  propertyId: number;
  propertyName: string;
  roomId: number;
  roomNumber: string;
  guestDisplayName?: string | null;
  isStayVerified: boolean;
  verificationMode: string;
  expiresAt: string;
}

export interface VariantOption {
  name: string;
  price: number;
}

export interface VariantGroup {
  name: string;
  required: boolean;
  options: VariantOption[];
}

export interface AddOnOption {
  name: string;
  price: number;
}

export interface MenuDto {
  id: number;
  propertyId: number;
  menuCode: string;
  menuName: string;
  description?: string | null;
  imageUrl?: string | null;
  menuType: string; // ALL_DAY, BREAKFAST, LUNCH, DINNER, LATE_NIGHT, SPECIAL
  status: string; // DRAFT, PUBLISHED, UNPUBLISHED, SCHEDULED, ARCHIVED
  isGuestVisible: boolean;
  displayPriority: number;
  availableDays: string;
  startTime?: string | null;
  endTime?: string | null;
  effectiveFrom?: string | null;
  effectiveUntil?: string | null;
  applicableOutlets: string;
  itemCount: number;
  categoryCount: number;
}

export interface CreateMenuRequest {
  menuCode: string;
  menuName: string;
  description?: string | null;
  imageUrl?: string | null;
  menuType: string;
  status: string;
  isGuestVisible: boolean;
  displayPriority: number;
  availableDays: string;
  startTime?: string | null;
  endTime?: string | null;
  effectiveFrom?: string | null;
  effectiveUntil?: string | null;
  applicableOutlets?: string | null;
}

export interface UpdateMenuRequest {
  menuName: string;
  description?: string | null;
  imageUrl?: string | null;
  menuType: string;
  status: string;
  isGuestVisible: boolean;
  displayPriority: number;
  availableDays: string;
  startTime?: string | null;
  endTime?: string | null;
  effectiveFrom?: string | null;
  effectiveUntil?: string | null;
  applicableOutlets?: string | null;
}

export interface MenuCategoryDto {
  id: number;
  propertyId: number;
  menuId?: number | null;
  menuName?: string | null;
  categoryCode: string;
  categoryName: string;
  description?: string | null;
  imageUrl?: string | null;
  displayOrder: number;
  isGuestVisible: boolean;
  applicableOutlets: string;
  itemCount: number;
}

export interface CreateMenuCategoryRequest {
  menuId?: number | null;
  categoryCode: string;
  categoryName: string;
  description?: string | null;
  imageUrl?: string | null;
  displayOrder: number;
  isGuestVisible: boolean;
  applicableOutlets?: string | null;
}

export interface UpdateMenuCategoryRequest {
  menuId?: number | null;
  categoryName: string;
  description?: string | null;
  imageUrl?: string | null;
  displayOrder: number;
  isGuestVisible: boolean;
  applicableOutlets?: string | null;
}

export interface MenuItemDto {
  id: number;
  itemCode: string;
  itemName: string;
  category: string;
  description?: string | null;
  price: number;
  preparationTimeMinutes: number;
  dietaryType: string; // VEG, NON_VEG, VEGAN, EGG
  isAvailable: boolean;
  imageUrl?: string | null;
  menuId?: number | null;
  menuName?: string | null;
  menuCategoryId?: number | null;
  categoryName?: string | null;
  isGuestVisible?: boolean;
  isFeatured?: boolean;
  displayOrder?: number;
  taxPercent?: number;
  status?: string;
  allergens?: string | null;
  variantsJson?: string | null;
  addOnsJson?: string | null;
  applicableOutlets?: string | null;
}

export interface CreateOrderItemRequest {
  menuItemId: number;
  quantity: number;
  notes?: string | null;
  selectedVariantsJson?: string | null;
  selectedAddOnsJson?: string | null;
  optionsPrice?: number;
}

export interface GuestPlaceOrderRequest {
  sessionToken: string;
  guestDisplayName?: string | null;
  deliveryContactPhone?: string | null;
  specialInstructions?: string | null;
  paymentMethod: string;
  items: CreateOrderItemRequest[];
}

export interface RestaurantOrderItemDto {
  id: number;
  menuItemId: number;
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: string;
  notes?: string | null;
  selectedVariantsJson?: string | null;
  selectedAddOnsJson?: string | null;
  basePrice?: number;
  optionsPrice?: number;
}

export interface RestaurantOrderDto {
  id: number;
  orderNumber: string;
  orderType: string;
  tableId?: number | null;
  tableNumber?: string | null;
  roomId?: number | null;
  roomNumber?: string | null;
  guestId?: number | null;
  guestName?: string | null;
  folioId?: number | null;
  status: string;
  subTotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  paymentStatus: string;
  paymentMethod?: string | null;
  serverUserId?: number | null;
  serverUserName?: string | null;
  specialInstructions?: string | null;
  placedAt: string;
  preparedAt?: string | null;
  servedAt?: string | null;
  items: RestaurantOrderItemDto[];
  deliveredAt?: string | null;
  source?: string | null;
  deliveryContactPhone?: string | null;
  guestDisplayName?: string | null;
  isStayVerified: boolean;
  estimatedDeliveryMinutes?: number | null;
  deliveryStaffName?: string | null;
}

export type StaffRoomOrderDto = RestaurantOrderDto;

export interface GuestOrderSummaryDto {
  id: number;
  orderNumber: string;
  roomId: number;
  roomNumber: string;
  guestDisplayName?: string | null;
  deliveryContactPhone?: string | null;
  isStayVerified: boolean;
  status: string;
  subTotal: number;
  taxAmount: number;
  totalAmount: number;
  paymentStatus: string;
  paymentMethod?: string | null;
  specialInstructions?: string | null;
  placedAt: string;
  acceptedAt?: string | null;
  preparedAt?: string | null;
  deliveredAt?: string | null;
  estimatedDeliveryMinutes?: number | null;
  deliveryStaffName?: string | null;
  items: RestaurantOrderItemDto[];
}

export interface GuestCreateServiceRequest {
  sessionToken: string;
  requestType: string;
  description?: string | null;
}

export interface StaffUpdateRoomOrderStatusRequest {
  status: string;
  estimatedDeliveryMinutes?: number | null;
  deliveryStaffName?: string | null;
}

export const guestOrderApi = {
  // Public Guest Portal endpoints
  resolveQrToken: (token: string) =>
    api.get<QrValidationResultDto>(`/guest-order/resolve/${encodeURIComponent(token)}`),

  initSession: (data: GuestSessionInitRequest) =>
    api.post<GuestSessionDto>('/guest-order/session', data),

  getGuestMenu: (sessionToken: string, category?: string) => {
    let url = `/guest-order/menu?sessionToken=${encodeURIComponent(sessionToken)}`;
    if (category && category !== 'ALL') {
      url += `&category=${encodeURIComponent(category)}`;
    }
    return api.get<MenuItemDto[]>(url);
  },

  placeGuestOrder: (data: GuestPlaceOrderRequest) =>
    api.post<GuestOrderSummaryDto>('/guest-order/orders', data),

  getGuestOrderDetails: (orderNumber: string) =>
    api.get<GuestOrderSummaryDto>(`/guest-order/orders/${encodeURIComponent(orderNumber)}`),

  createGuestServiceRequest: (data: GuestCreateServiceRequest) =>
    api.post<{ requestId: number }>('/guest-order/services', data),

  // Staff / Restaurant Menus Management
  getMenus: (status?: string) => {
    let url = '/restaurant/menus';
    if (status && status !== 'ALL') url += `?status=${encodeURIComponent(status)}`;
    return api.get<MenuDto[]>(url);
  },

  getMenuById: (id: number) =>
    api.get<MenuDto>(`/restaurant/menus/${id}`),

  createMenu: (data: CreateMenuRequest) =>
    api.post<MenuDto>('/restaurant/menus', data),

  updateMenu: (id: number, data: UpdateMenuRequest) =>
    api.put<MenuDto>(`/restaurant/menus/${id}`, data),

  toggleMenuStatus: (id: number, status: string) =>
    api.put<MenuDto>(`/restaurant/menus/${id}/status`, { status }),

  duplicateMenu: (id: number) =>
    api.post<MenuDto>(`/restaurant/menus/${id}/duplicate`, {}),

  deleteMenu: (id: number) =>
    api.delete(`/restaurant/menus/${id}`),

  // Categories
  getCategories: (menuId?: number) => {
    let url = '/restaurant/categories';
    if (menuId) url += `?menuId=${menuId}`;
    return api.get<MenuCategoryDto[]>(url);
  },

  createCategory: (data: CreateMenuCategoryRequest) =>
    api.post<MenuCategoryDto>('/restaurant/categories', data),

  updateCategory: (id: number, data: UpdateMenuCategoryRequest) =>
    api.put<MenuCategoryDto>(`/restaurant/categories/${id}`, data),

  deleteCategory: (id: number) =>
    api.delete(`/restaurant/categories/${id}`),

  // Menu Items
  getMenuItems: (category?: string, menuId?: number) => {
    let url = '/restaurant/menu';
    const params: string[] = [];
    if (category && category !== 'ALL') params.push(`category=${encodeURIComponent(category)}`);
    if (menuId) params.push(`menuId=${menuId}`);
    if (params.length > 0) url += `?${params.join('&')}`;
    return api.get<MenuItemDto[]>(url);
  },

  createMenuItem: (data: any) =>
    api.post<MenuItemDto>('/restaurant/menu', data),

  updateMenuItem: (id: number, data: any) =>
    api.put<MenuItemDto>(`/restaurant/menu/${id}`, data),

  toggleItemAvailability: (id: number, isAvailable: boolean) =>
    api.put<MenuItemDto>(`/restaurant/menu/${id}/availability`, { isAvailable }),

  deleteMenuItem: (id: number) =>
    api.delete(`/restaurant/menu/${id}`),

  // Staff QR & In-room dining endpoints
  getRoomQrCodes: () =>
    api.get<RoomQrCodeDto[]>('/guest-order/qr-codes'),

  generateRoomQr: (data: GenerateRoomQrRequest) =>
    api.post<RoomQrCodeDto>('/guest-order/generate', data),

  bulkGenerateRoomQr: (data: BulkGenerateRoomQrRequest) =>
    api.post<RoomQrCodeDto[]>('/guest-order/bulk-generate', data),

  revokeRoomQr: (qrCodeId: number) =>
    api.delete(`/guest-order/qr-codes/${qrCodeId}`),

  getRoomOrders: (page = 1, pageSize = 15, status?: string) => {
    let url = `/guest-order/room-orders?page=${page}&pageSize=${pageSize}`;
    if (status && status !== 'ALL') {
      url += `&status=${encodeURIComponent(status)}`;
    }
    return api.get<{
      items: RestaurantOrderDto[];
      totalCount: number;
      page: number;
      pageSize: number;
    }>(url);
  },

  updateRoomOrderStatus: (orderId: number, data: StaffUpdateRoomOrderStatusRequest) =>
    api.put<RestaurantOrderDto>(`/guest-order/room-orders/${orderId}/status`, data),
};
