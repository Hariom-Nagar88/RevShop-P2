import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Order } from '../models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private buyerApi = `${environment.apiUrl}/buyer/orders`;
  private sellerApi = `${environment.apiUrl}/seller/orders`;

  constructor(private http: HttpClient) {}

  checkout(data: any): Observable<ApiResponse<Order>> {
    return this.http.post<ApiResponse<Order>>(`${this.buyerApi}/checkout`, data);
  }

  getBuyerOrders(): Observable<ApiResponse<Order[]>> {
    return this.http.get<ApiResponse<Order[]>>(this.buyerApi);
  }

  getBuyerOrder(id: number): Observable<ApiResponse<Order>> {
    return this.http.get<ApiResponse<Order>>(`${this.buyerApi}/${id}`);
  }

  getSellerOrders(): Observable<ApiResponse<Order[]>> {
    return this.http.get<ApiResponse<Order[]>>(this.sellerApi);
  }

  updateStatus(orderId: number, status: string): Observable<ApiResponse<Order>> {
    return this.http.patch<ApiResponse<Order>>(`${this.sellerApi}/${orderId}/status`, { status });
  }
}
