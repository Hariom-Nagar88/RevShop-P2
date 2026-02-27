import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/product.model';

export interface Analytics {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  topProducts: string[];
}

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  constructor(private http: HttpClient) {}

  getAnalytics(): Observable<ApiResponse<Analytics>> {
    return this.http.get<ApiResponse<Analytics>>(`${environment.apiUrl}/seller/analytics`);
  }
}
