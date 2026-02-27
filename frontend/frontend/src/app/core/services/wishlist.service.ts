import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Product } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private apiUrl = environment.apiUrl + '/buyer';

  constructor(private http: HttpClient) {}

  getWishlist(): Observable<ApiResponse<Product[]>> {
    return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/wishlist`);
  }

  addToWishlist(productId: number): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.apiUrl}/wishlist/${productId}`, {});
  }

  removeFromWishlist(productId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/wishlist/${productId}`);
  }
}
