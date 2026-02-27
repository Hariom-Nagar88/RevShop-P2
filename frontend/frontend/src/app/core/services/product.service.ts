import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PageResponse, Product } from '../models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private api = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  getProducts(page = 0, size = 12, sortBy = 'createdAt', direction = 'desc'): Observable<ApiResponse<PageResponse<Product>>> {
    const params = new HttpParams().set('page', page).set('size', size).set('sortBy', sortBy).set('direction', direction);
    return this.http.get<ApiResponse<PageResponse<Product>>>(`${this.api}/products`, { params });
  }

  search(keyword: string, page = 0, size = 12): Observable<ApiResponse<PageResponse<Product>>> {
    const params = new HttpParams().set('keyword', keyword).set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<Product>>>(`${this.api}/products/search`, { params });
  }

  getByCategory(categoryId: number, page = 0, size = 12): Observable<ApiResponse<PageResponse<Product>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<Product>>>(`${this.api}/products/category/${categoryId}`, { params });
  }

  getById(id: number): Observable<ApiResponse<Product>> {
    return this.http.get<ApiResponse<Product>>(`${this.api}/products/${id}`);
  }

  getReviews(id: number): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.api}/products/${id}/reviews`);
  }

  getCategories(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.api}/categories`);
  }
}
