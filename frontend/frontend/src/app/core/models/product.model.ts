export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
  imageUrl: string;
  categoryId: number;
  categoryName: string;
  sellerId: number;
  sellerName: string;
  averageRating: number;
  reviewCount: number;
}

export interface ProductRequest {
  name: string;
  description: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
  categoryId: number;
  imageUrl: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
