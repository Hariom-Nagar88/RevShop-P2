export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  productImageUrl: string;
  quantity: number;
  priceAtPurchase: number;
}

export interface Order {
  id: number;
  status: 'PLACED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentMethod: string;
  totalAmount: number;
  shippingAddress: string;
  billingAddress: string;
  placedAt: string;
  buyerName: string;
  buyerEmail: string;
  items: OrderItem[];
}

export interface CheckoutRequest {
  shippingAddress: string;
  billingAddress: string;
  paymentMethod: 'COD' | 'CREDIT_CARD' | 'DEBIT_CARD';
}
