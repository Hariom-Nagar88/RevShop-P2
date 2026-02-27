import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SellerService } from '../../../core/services/seller.service';
import { NotificationService } from '../../../core/services/notification.service';
import { SalesAnalytics, Notification } from '../../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatGridListModule, MatListModule, MatProgressSpinnerModule],
  template: `
    <div class="page-container">
      <h2>Seller Dashboard</h2>
      <div *ngIf="loading" class="loading-center"><mat-spinner></mat-spinner></div>
      <div *ngIf="!loading && analytics">
        <!-- Analytics Cards -->
        <div class="analytics-grid">
          <mat-card class="analytics-card primary-card">
            <mat-icon>receipt_long</mat-icon>
            <div class="stat-value">{{ analytics.totalOrders }}</div>
            <div class="stat-label">Total Orders</div>
          </mat-card>
          <mat-card class="analytics-card success-card">
            <mat-icon>currency_rupee</mat-icon>
            <div class="stat-value">₹{{ analytics.totalRevenue | number:'1.0-0' }}</div>
            <div class="stat-label">Total Revenue</div>
          </mat-card>
          <mat-card class="analytics-card">
            <mat-icon>inventory_2</mat-icon>
            <div class="stat-value">{{ analytics.totalProducts }}</div>
            <div class="stat-label">Total Products</div>
          </mat-card>
          <mat-card class="analytics-card warn-card">
            <mat-icon>warning</mat-icon>
            <div class="stat-value">{{ analytics.lowStockProducts }}</div>
            <div class="stat-label">Low Stock Alerts</div>
          </mat-card>
        </div>

        <!-- Quick Actions -->
        <div class="quick-actions">
          <a mat-raised-button color="primary" routerLink="/seller/products"><mat-icon>add</mat-icon> Add Product</a>
          <a mat-raised-button routerLink="/seller/orders"><mat-icon>receipt_long</mat-icon> View Orders</a>
          <a mat-raised-button routerLink="/seller/products"><mat-icon>inventory</mat-icon> Manage Inventory</a>
        </div>

        <!-- Top Products -->
        <mat-card *ngIf="analytics.topProducts?.length" class="mt-16">
          <mat-card-header><mat-card-title>Top Products</mat-card-title></mat-card-header>
          <mat-card-content>
            <mat-list>
              <mat-list-item *ngFor="let p of analytics.topProducts">
                <img matListItemAvatar [src]="p.imageUrl || 'https://picsum.photos/40'" [alt]="p.name">
                <div matListItemTitle>{{ p.name }}</div>
                <div matListItemLine>Stock: {{ p.stock }} | ₹{{ p.price | number:'1.2-2' }}</div>
                <span matListItemMeta *ngIf="p.lowStock" class="badge-warn">Low Stock</span>
              </mat-list-item>
            </mat-list>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .page-container{max-width:1200px;margin:0 auto;padding:16px;}
    .loading-center{display:flex;justify-content:center;padding:48px;}
    .analytics-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:24px;}
    .analytics-card{padding:24px;text-align:center;}
    .analytics-card mat-icon{font-size:40px;height:40px;width:40px;margin-bottom:8px;}
    .primary-card mat-icon{color:#1565c0;}
    .success-card mat-icon{color:#2e7d32;}
    .warn-card mat-icon{color:#e65100;}
    .stat-value{font-size:32px;font-weight:700;margin-bottom:4px;}
    .stat-label{color:#666;font-size:14px;}
    .quick-actions{display:flex;gap:12px;margin-bottom:16px;flex-wrap:wrap;}
    .badge-warn{background:#fff3e0;color:#e65100;padding:2px 8px;border-radius:4px;font-size:12px;}
    @media(max-width:768px){.analytics-grid{grid-template-columns:repeat(2,1fr);}}
  `]
})
export class DashboardComponent implements OnInit {
  analytics: SalesAnalytics | null = null;
  loading = true;

  constructor(private sellerService: SellerService) {}
  ngOnInit(): void { this.sellerService.getAnalytics().subscribe(r => { this.analytics = r.data; this.loading = false; }); }
}
