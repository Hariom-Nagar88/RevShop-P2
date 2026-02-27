import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { OrderService } from '../../../core/services/order.service';
import { Order } from '../../../core/models';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule, MatExpansionModule, MatProgressSpinnerModule],
  template: `
    <div class="page-container">
      <h2>My Orders</h2>
      <div *ngIf="loading" class="loading-center"><mat-spinner></mat-spinner></div>
      <div *ngIf="!loading">
        <div *ngIf="orders.length === 0" class="empty">
          <mat-icon>receipt_long</mat-icon><p>No orders yet</p>
        </div>
        <mat-accordion *ngIf="orders.length > 0">
          <mat-expansion-panel *ngFor="let order of orders">
            <mat-expansion-panel-header>
              <mat-panel-title>Order #{{ order.id }}</mat-panel-title>
              <mat-panel-description>
                ₹{{ order.totalAmount | number:'1.2-2' }} &nbsp;
                <span [class]="getStatusClass(order.status)">{{ order.status }}</span>
              </mat-panel-description>
            </mat-expansion-panel-header>
            <div class="order-details">
              <div class="order-meta">
                <span>Date: {{ order.createdAt | date:'medium' }}</span>
                <span>Payment: {{ order.paymentMethod }}</span>
              </div>
              <div class="order-items">
                <div *ngFor="let item of order.items" class="order-item">
                  <img [src]="item.productImageUrl || 'https://picsum.photos/60'" class="item-img">
                  <div>
                    <div>{{ item.productName }}</div>
                    <div class="item-sub">Qty: {{ item.quantity }} × ₹{{ item.unitPrice | number:'1.2-2' }}</div>
                  </div>
                  <span class="item-total">₹{{ item.subtotal | number:'1.2-2' }}</span>
                </div>
              </div>
              <div class="addresses">
                <div><strong>Ship To:</strong> {{ order.shippingAddress }}</div>
              </div>
              <!-- Status Tracker -->
              <div class="status-tracker">
                <div *ngFor="let s of statuses" class="status-step" [class.active]="isStatusActive(order.status, s)" [class.current]="order.status === s">
                  <div class="step-dot"></div>
                  <span>{{ s }}</span>
                </div>
              </div>
            </div>
          </mat-expansion-panel>
        </mat-accordion>
      </div>
    </div>
  `,
  styles: [`
    .page-container{max-width:900px;margin:0 auto;padding:16px;}
    .loading-center{display:flex;justify-content:center;padding:48px;}
    .empty{text-align:center;padding:48px;color:#888;}
    .empty mat-icon{font-size:64px;height:64px;width:64px;display:block;margin:0 auto 16px;}
    .order-details{padding:8px 0;}
    .order-meta{display:flex;gap:24px;color:#666;font-size:14px;margin-bottom:16px;}
    .order-item{display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid #f0f0f0;}
    .item-img{width:60px;height:60px;object-fit:contain;border-radius:4px;}
    .item-sub{font-size:13px;color:#888;}
    .item-total{margin-left:auto;font-weight:500;}
    .addresses{margin:12px 0;font-size:14px;color:#555;}
    .status-tracker{display:flex;gap:0;margin-top:16px;}
    .status-step{display:flex;flex-direction:column;align-items:center;flex:1;position:relative;}
    .status-step::before{content:'';position:absolute;top:10px;left:-50%;width:100%;height:2px;background:#e0e0e0;z-index:0;}
    .status-step:first-child::before{display:none;}
    .step-dot{width:20px;height:20px;border-radius:50%;background:#e0e0e0;z-index:1;margin-bottom:4px;}
    .status-step.active .step-dot{background:#1565c0;}
    .status-step.current .step-dot{background:#43a047;box-shadow:0 0 0 4px rgba(67,160,71,0.2);}
    .status-step span{font-size:12px;color:#888;}
    .status-step.active span,.status-step.current span{color:#1565c0;font-weight:500;}
    .badge-success{background:#e8f5e9;color:#2e7d32;padding:2px 8px;border-radius:4px;font-size:12px;}
    .badge-warn{background:#fff3e0;color:#e65100;padding:2px 8px;border-radius:4px;font-size:12px;}
    .badge-info{background:#e3f2fd;color:#1565c0;padding:2px 8px;border-radius:4px;font-size:12px;}
  `]
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  loading = true;
  statuses = ['PLACED', 'SHIPPED', 'DELIVERED'];

  constructor(private orderService: OrderService) {}
  ngOnInit(): void { this.orderService.getBuyerOrders().subscribe(r => { this.orders = r.data; this.loading = false; }); }

  getStatusClass(status: string): string {
    return { PLACED:'badge-info', SHIPPED:'badge-warn', DELIVERED:'badge-success', CANCELLED:'badge-error' }[status] || '';
  }

  isStatusActive(current: string, step: string): boolean {
    const order = this.statuses.indexOf(current);
    const stepIdx = this.statuses.indexOf(step);
    return stepIdx <= order;
  }
}
