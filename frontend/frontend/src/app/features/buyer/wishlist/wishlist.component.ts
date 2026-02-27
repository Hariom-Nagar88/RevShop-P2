import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { HttpClient } from '@angular/common/http';
import { CartService } from '../../../core/services/cart.service';
import { environment } from '../../../../environments/environment';
import { Wishlist, Product } from '../../../core/models';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatSnackBarModule],
  template: `
    <div class="page-container">
      <h2>My Wishlist</h2>
      <div *ngIf="wishlist?.products?.length === 0" class="empty">
        <mat-icon>favorite_border</mat-icon><p>Your wishlist is empty</p>
        <a mat-raised-button color="primary" routerLink="/home">Browse Products</a>
      </div>
      <div class="product-grid" *ngIf="wishlist?.products?.length">
        <div *ngFor="let product of wishlist!.products" class="flipkart-card product-card">
          <a [routerLink]="['/home/product', product.id]">
            <img [src]="product.imageUrl || 'https://picsum.photos/200'" [alt]="product.name" class="product-img">
            <div class="product-info">
              <div class="product-name">{{ product.name }}</div>
              <div class="product-price">₹{{ product.price | number:'1.2-2' }}</div>
            </div>
          </a>
          <div class="card-actions">
            <button mat-raised-button color="warn" (click)="addToCart(product)"><mat-icon>shopping_cart</mat-icon> Add to Cart</button>
            <button mat-icon-button (click)="removeFromWishlist(product.id)"><mat-icon>delete</mat-icon></button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container{max-width:1200px;margin:0 auto;padding:16px;}
    .empty{text-align:center;padding:48px;color:#888;}
    .empty mat-icon{font-size:64px;height:64px;width:64px;display:block;margin:0 auto 16px;}
    .product-card a{text-decoration:none;color:inherit;}
    .product-img{width:100%;height:180px;object-fit:contain;padding:8px;}
    .product-info{padding:8px 12px;}
    .product-name{font-size:14px;font-weight:500;margin-bottom:4px;}
    .product-price{font-size:16px;font-weight:700;}
    .card-actions{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-top:1px solid #f0f0f0;}
  `]
})
export class WishlistComponent implements OnInit {
  wishlist: Wishlist | null = null;

  constructor(private http: HttpClient, private cartService: CartService, private snackBar: MatSnackBar) {}

  ngOnInit(): void { this.http.get<any>(`${environment.apiUrl}/buyer/wishlist`).subscribe(r => this.wishlist = r.data); }

  addToCart(product: Product): void {
    this.cartService.addToCart(product.id, 1).subscribe({
      next: () => this.snackBar.open('Added to cart!', 'Close', { duration: 2000 }),
      error: err => this.snackBar.open(err.error?.message || 'Failed', 'Close', { duration: 3000 })
    });
  }

  removeFromWishlist(productId: number): void {
    this.http.delete<any>(`${environment.apiUrl}/buyer/wishlist/${productId}`).subscribe(r => {
      this.wishlist = r.data;
      this.snackBar.open('Removed from wishlist', 'Close', { duration: 2000 });
    });
  }
}
