import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Product, SalesAnalytics } from '../models';

@Injectable({ providedIn: 'root' })
export class SellerService {
  private api = `${environment.apiUrl}/seller`;

  constructor(private http: HttpClient) {}

  getProducts(): Observable<ApiResponse<Product[]>> {
    return this.http.get<ApiResponse<Product[]>>(`${this.api}/products`);
  }

  createProduct(data: any): Observable<ApiResponse<Product>> {
    return this.http.post<ApiResponse<Product>>(`${this.api}/products`, data);
  }

  updateProduct(id: number, data: any): Observable<ApiResponse<Product>> {
    return this.http.put<ApiResponse<Product>>(`${this.api}/products/${id}`, data);
  }

  deleteProduct(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/products/${id}`);
  }

  uploadImage(file: File): Observable<ApiResponse<string>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ApiResponse<string>>(`${this.api}/products/upload-image`, formData);
  }

  getAnalytics(): Observable<ApiResponse<SalesAnalytics>> {
    return this.http.get<ApiResponse<SalesAnalytics>>(`${this.api}/analytics`);
  }

  getLowStock(): Observable<ApiResponse<Product[]>> {
    return this.http.get<ApiResponse<Product[]>>(`${this.api}/inventory/low-stock`);
  }
}
