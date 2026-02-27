import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CartService } from '../../../core/services/cart.service';
import { Cart } from '../../../core/models';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatDividerModule, MatProgressSpinnerModule],
  template: `
    <div class="page-container">
      <h2>Shopping Cart</h2>
      <div *ngIf="loading" class="loading-center"><mat-spinner></mat-spinner></div>
      <div *ngIf="!loading && cart">
        <div *ngIf="cart.items.length === 0" class="empty-cart">
          <mat-icon>shopping_cart</mat-icon>
          <h3>Your cart is empty</h3>
          <a mat-raised-button color="primary" routerLink="/home">Continue Shopping</a>
        </div>
        <div *ngIf="cart.items.length > 0" class="cart-layout">
          <div class="cart-items">
            <mat-card *ngFor="let item of cart.items" class="cart-item">
              <div class="item-content">
                <img [src]="item.productImageUrl || 'https://picsum.photos/100'" [alt]="item.productName" class="item-image">
                <div class="item-details">
                  <h4>{{ item.productName }}</h4>
                  <div class="item-price">₹{{ item.unitPrice | number:'1.2-2' }}</div>
                </div>
                <div class="item-controls">
                  <div class="quantity-control">
                    <button mat-icon-button (click)="updateQty(item.id, item.quantity - 1)"><mat-icon>remove</mat-icon></button>
                    <span class="qty">{{ item.quantity }}</span>
                    <button mat-icon-button (click)="updateQty(item.id, item.quantity + 1)"><mat-icon>add</mat-icon></button>
                  </div>
                  <div class="item-subtotal">₹{{ item.subtotal | number:'1.2-2' }}</div>
                  <button mat-icon-button color="warn" (click)="removeItem(item.id)"><mat-icon>delete</mat-icon></button>
                </div>
              </div>
            </mat-card>
          </div>
          <mat-card class="order-summary">
            <mat-card-header><mat-card-title>Order Summary</mat-card-title></mat-card-header>
            <mat-card-content>
              <div class="summary-row"><span>Items ({{ cart.totalItems }})</span><span>₹{{ cart.totalAmount | number:'1.2-2' }}</span></div>
              <div class="summary-row"><span>Delivery</span><span class="text-success">FREE</span></div>
              <mat-divider></mat-divider>
              <div class="summary-row total"><span>Total Amount</span><span>₹{{ cart.totalAmount | number:'1.2-2' }}</span></div>
            </mat-card-content>
            <mat-card-actions>
              <a mat-raised-button color="primary" routerLink="/home/checkout" class="full-width checkout-btn">
                PLACE ORDER
              </a>
            </mat-card-actions>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container{max-width:1200px;margin:0 auto;padding:16px;}
    .loading-center{display:flex;justify-content:center;padding:48px;}
    .cart-layout{display:grid;grid-template-columns:1fr 320px;gap:16px;align-items:start;}
    .cart-item{margin-bottom:8px;}
    .item-content{display:flex;gap:16px;align-items:center;padding:16px;}
    .item-image{width:80px;height:80px;object-fit:contain;border-radius:4px;}
    .item-details{flex:1;}
    .item-price{color:#888;font-size:14px;}
    .item-controls{display:flex;flex-direction:column;align-items:flex-end;gap:8px;}
    .quantity-control{display:flex;align-items:center;border:1px solid #e0e0e0;border-radius:4px;}
    .qty{padding:0 16px;font-weight:500;}
    .item-subtotal{font-weight:500;}
    .summary-row{display:flex;justify-content:space-between;padding:8px 0;}
    .total{font-size:18px;font-weight:700;margin-top:8px;}
    .checkout-btn{height:48px;font-size:16px;width:100%;}
    .empty-cart{text-align:center;padding:64px;color:#888;}
    .empty-cart mat-icon{font-size:80px;height:80px;width:80px;display:block;margin:0 auto 16px;}
    .text-success{color:#2e7d32;}
    @media(max-width:768px){.cart-layout{grid-template-columns:1fr;}}
  `]
})
export class CartComponent implements OnInit {
  cart: Cart | null = null;
  loading = true;
  constructor(private cartService: CartService) {}
  ngOnInit(): void { this.cartService.getCart().subscribe(r => { this.cart = r.data; this.loading = false; }); }
  updateQty(itemId: number, qty: number): void { this.cartService.updateItem(itemId, qty).subscribe(r => this.cart = r.data); }
  removeItem(itemId: number): void { this.cartService.removeItem(itemId).subscribe(r => this.cart = r.data); }
}
