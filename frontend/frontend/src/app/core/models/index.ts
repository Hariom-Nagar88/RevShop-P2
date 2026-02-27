export interface AuthResponse {
  token: string;
  type: string;
  expiresIn: number;
  role: 'BUYER' | 'SELLER';
  userId: number;
  name: string;
  email: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  mobile?: string;
  businessName?: string;
  role: 'BUYER' | 'SELLER';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
  imageUrl: string;
  active: boolean;
  categoryId: number;
  categoryName: string;
  sellerId: number;
  sellerName: string;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  lowStock: boolean;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  productCount: number;
}

export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  productImageUrl: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Cart {
  id: number;
  items: CartItem[];
  totalAmount: number;
  totalItems: number;
}

export interface Order {
  id: number;
  totalAmount: number;
  status: 'PLACED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentMethod: 'COD' | 'CREDIT_CARD' | 'DEBIT_CARD';
  shippingAddress: string;
  billingAddress: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  buyerName: string;
  buyerEmail: string;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  productImageUrl: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Review {
  id: number;
  productId: number;
  buyerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Notification {
  id: number;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface Wishlist {
  id: number;
  products: Product[];
}

export interface SalesAnalytics {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  lowStockProducts: number;
  topProducts: Product[];
}
