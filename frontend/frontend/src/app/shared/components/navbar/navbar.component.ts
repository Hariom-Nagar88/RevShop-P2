import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatMenuModule } from '@angular/material/menu';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule,
    MatToolbarModule, MatButtonModule, MatIconModule, MatBadgeModule,
    MatMenuModule, MatFormFieldModule, MatInputModule, MatDividerModule],
  template: `
    <mat-toolbar color="primary" class="navbar">
      <a routerLink="/home" class="logo">
        <mat-icon>store</mat-icon>
        <span class="logo-text">RevShop</span>
      </a>

      <div class="search-bar" *ngIf="!isSeller">
        <div class="search-wrap">
          <input class="search-input" placeholder="Search products..." [(ngModel)]="searchQuery" (keyup.enter)="search()"/>
          <button mat-icon-button (click)="search()"><mat-icon>search</mat-icon></button>
        </div>
      </div>

      <span class="spacer"></span>

      <ng-container *ngIf="!isLoggedIn">
        <a mat-button routerLink="/auth/login">Login</a>
        <a mat-raised-button color="accent" routerLink="/auth/register">Sign Up</a>
      </ng-container>

      <ng-container *ngIf="isLoggedIn && isBuyer">
        <a mat-icon-button routerLink="/home/wishlist" title="Wishlist">
          <mat-icon>favorite_border</mat-icon>
        </a>
        <a mat-icon-button routerLink="/home/cart"
          [matBadge]="cartCount > 0 ? cartCount.toString() : null"
          matBadgeColor="accent">
          <mat-icon>shopping_cart</mat-icon>
        </a>
        <button mat-icon-button [matMenuTriggerFor]="userMenu">
          <mat-icon>account_circle</mat-icon>
        </button>
        <mat-menu #userMenu="matMenu">
          <div class="menu-user-name">{{ userName }}</div>
          <button mat-menu-item routerLink="/home/orders"><mat-icon>receipt_long</mat-icon> My Orders</button>
          <button mat-menu-item routerLink="/home/wishlist"><mat-icon>favorite</mat-icon> Wishlist</button>
          <button mat-menu-item routerLink="/home/notifications"><mat-icon>notifications</mat-icon> Notifications</button>
          <mat-divider></mat-divider>
          <button mat-menu-item (click)="logout()"><mat-icon>logout</mat-icon> Logout</button>
        </mat-menu>
      </ng-container>

      <ng-container *ngIf="isLoggedIn && isSeller">
        <span class="seller-name hide-mobile">{{ userName }}</span>
        <button mat-icon-button [matMenuTriggerFor]="sellerMenu">
          <mat-icon>account_circle</mat-icon>
        </button>
        <mat-menu #sellerMenu="matMenu">
          <button mat-menu-item routerLink="/seller/dashboard"><mat-icon>dashboard</mat-icon> Dashboard</button>
          <button mat-menu-item routerLink="/seller/products"><mat-icon>inventory</mat-icon> Products</button>
          <button mat-menu-item routerLink="/seller/orders"><mat-icon>receipt_long</mat-icon> Orders</button>
          <mat-divider></mat-divider>
          <button mat-menu-item (click)="logout()"><mat-icon>logout</mat-icon> Logout</button>
        </mat-menu>
      </ng-container>
    </mat-toolbar>
  `,
  styles: [`
    .navbar{position:sticky;top:0;z-index:1000;}
    .logo{display:flex;align-items:center;gap:8px;text-decoration:none;color:white;font-size:20px;font-weight:700;}
    .spacer{flex:1;}
    .search-bar{flex:1;max-width:480px;margin:0 16px;}
    .search-wrap{display:flex;align-items:center;background:white;border-radius:4px;overflow:hidden;}
    .search-input{flex:1;border:none;outline:none;padding:8px 12px;font-size:14px;color:#212121;}
    .seller-name{margin-right:8px;font-weight:500;}
    .menu-user-name{padding:8px 16px;font-weight:500;color:#1565c0;border-bottom:1px solid #e0e0e0;margin-bottom:4px;}
    @media(max-width:600px){.search-bar{max-width:200px;}.hide-mobile{display:none;}}
  `]
})
export class NavbarComponent {
  searchQuery = '';

  constructor(private auth: AuthService, private cartService: CartService, private router: Router) {}

  get isLoggedIn(): boolean { return this.auth.isLoggedIn; }
  get isBuyer(): boolean { return this.auth.isBuyer; }
  get isSeller(): boolean { return this.auth.isSeller; }
  get userName(): string { return this.auth.currentUser?.name ?? ''; }
  get cartCount(): number { return this.cartService.cartCount; }

  search(): void {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/home'], { queryParams: { search: this.searchQuery.trim() } });
    }
  }

  logout(): void { this.auth.logout(); }
}
