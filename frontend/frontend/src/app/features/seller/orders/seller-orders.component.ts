import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { OrderService } from '../../../core/services/order.service';
import { FormsModule } from '@angular/forms';
import { Order } from '../../../core/models';

@Component({
  selector: 'app-seller-orders',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatTableModule,
    MatSelectModule, MatChipsModule, MatSnackBarModule, MatExpansionModule, MatProgressSpinnerModule, FormsModule],
  template: `
    <div class="page-container">
      <h2>Orders</h2>
      <div *ngIf="loading" class="loading-center"><mat-spinner></mat-spinner></div>
      <div *ngIf="!loading">
        <div *ngIf="orders.length === 0" class="empty">
          <mat-icon>receipt_long</mat-icon><p>No orders yet</p>
        </div>
        <mat-accordion *ngIf="orders.length > 0">
          <mat-expansion-panel *ngFor="let order of orders">
            <mat-expansion-panel-header>
              <mat-panel-title>Order #{{ order.id }} — {{ order.buyerName }}</mat-panel-title>
              <mat-panel-description>
                ₹{{ order.totalAmount | number:'1.2-2' }} &nbsp;
                <span [class]="getStatusClass(order.status)">{{ order.status }}</span>
              </mat-panel-description>
            </mat-expansion-panel-header>
            <div class="order-details">
              <div class="order-meta">
                <span>Buyer: {{ order.buyerEmail }}</span>
                <span>Date: {{ order.createdAt | date:'mediumDate' }}</span>
                <span>Payment: {{ order.paymentMethod }}</span>
              </div>
              <div *ngFor="let item of order.items" class="order-item">
                <img [src]="item.productImageUrl || 'https://picsum.photos/50'" class="item-img">
                <div class="item-info">
                  <div>{{ item.productName }}</div>
                  <div class="item-sub">{{ item.quantity }} × ₹{{ item.unitPrice | number:'1.2-2' }}</div>
                </div>
                <span class="item-total">₹{{ item.subtotal | number:'1.2-2' }}</span>
              </div>
              <div class="ship-to">Ship to: {{ order.shippingAddress }}</div>
              <div class="status-update">
                <label>Update Status:</label>
                <select [(ngModel)]="statusUpdates[order.id]" class="status-select">
                  <option value="PLACED">PLACED</option>
                  <option value="SHIPPED">SHIPPED</option>
                  <option value="DELIVERED">DELIVERED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
                <button mat-raised-button color="primary" (click)="updateStatus(order.id)">Update</button>
              </div>
            </div>
          </mat-expansion-panel>
        </mat-accordion>
      </div>
    </div>
  `,
  styles: [`
    .page-container{max-width:1000px;margin:0 auto;padding:16px;}
    .loading-center{display:flex;justify-content:center;padding:48px;}
    .empty{text-align:center;padding:48px;color:#888;}
    .empty mat-icon{font-size:64px;height:64px;width:64px;display:block;margin:0 auto 16px;}
    .order-details{padding:8px 0;}
    .order-meta{display:flex;gap:16px;font-size:14px;color:#666;margin-bottom:12px;flex-wrap:wrap;}
    .order-item{display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid #f0f0f0;}
    .item-img{width:50px;height:50px;object-fit:contain;}
    .item-info{flex:1;}
    .item-sub{font-size:13px;color:#888;}
    .item-total{font-weight:500;}
    .ship-to{margin:12px 0;font-size:14px;color:#555;}
    .status-update{display:flex;align-items:center;gap:12px;margin-top:12px;}
    .status-select{padding:8px;border:1px solid #e0e0e0;border-radius:4px;}
    .badge-success{background:#e8f5e9;color:#2e7d32;padding:2px 8px;border-radius:4px;font-size:12px;}
    .badge-warn{background:#fff3e0;color:#e65100;padding:2px 8px;border-radius:4px;font-size:12px;}
    .badge-info{background:#e3f2fd;color:#1565c0;padding:2px 8px;border-radius:4px;font-size:12px;}
    .badge-error{background:#ffebee;color:#c62828;padding:2px 8px;border-radius:4px;font-size:12px;}
  `]
})
export class SellerOrdersComponent implements OnInit {
  orders: Order[] = [];
  loading = true;
  statusUpdates: { [orderId: number]: string } = {};

  constructor(private orderService: OrderService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.orderService.getSellerOrders().subscribe(r => {
      this.orders = r.data;
      this.orders.forEach(o => this.statusUpdates[o.id] = o.status);
      this.loading = false;
    });
  }

  updateStatus(orderId: number): void {
    const status = this.statusUpdates[orderId];
    this.orderService.updateStatus(orderId, status).subscribe({
      next: (r) => {
        const idx = this.orders.findIndex(o => o.id === orderId);
        if (idx >= 0) this.orders[idx] = r.data;
        this.snackBar.open('Status updated!', 'Close', { duration: 2000 });
      },
      error: err => this.snackBar.open(err.error?.message || 'Failed', 'Close', { duration: 3000 })
    });
  }

  getStatusClass(status: string): string {
    return { PLACED:'badge-info', SHIPPED:'badge-warn', DELIVERED:'badge-success', CANCELLED:'badge-error' }[status] || '';
  }
}
