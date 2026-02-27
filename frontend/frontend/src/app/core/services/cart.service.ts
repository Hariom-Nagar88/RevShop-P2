import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Cart } from '../models';

@Injectable({ providedIn: 'root' })
export class CartService {
  private cartSubject = new BehaviorSubject<Cart | null>(null);
  cart$ = this.cartSubject.asObservable();
  private api = `${environment.apiUrl}/buyer/cart`;

  constructor(private http: HttpClient) {}

  getCart(): Observable<ApiResponse<Cart>> {
    return this.http.get<ApiResponse<Cart>>(this.api)
      .pipe(tap(r => this.cartSubject.next(r.data)));
  }

  addToCart(productId: number, quantity: number): Observable<ApiResponse<Cart>> {
    return this.http.post<ApiResponse<Cart>>(this.api, { productId, quantity })
      .pipe(tap(r => this.cartSubject.next(r.data)));
  }

  updateItem(itemId: number, quantity: number): Observable<ApiResponse<Cart>> {
    return this.http.put<ApiResponse<Cart>>(`${this.api}/${itemId}?quantity=${quantity}`, {})
      .pipe(tap(r => this.cartSubject.next(r.data)));
  }

  removeItem(itemId: number): Observable<ApiResponse<Cart>> {
    return this.http.delete<ApiResponse<Cart>>(`${this.api}/${itemId}`)
      .pipe(tap(r => this.cartSubject.next(r.data)));
  }

  get cartCount(): number { return this.cartSubject.value?.totalItems ?? 0; }
}
