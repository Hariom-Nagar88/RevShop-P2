export interface Review {
  id: number;
  productId: number;
  buyerId: number;
  buyerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}
