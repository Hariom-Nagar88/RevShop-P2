import { Routes } from '@angular/router';
export const sellerRoutes: Routes = [
  { path: 'dashboard', loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent) },
  { path: 'products', loadComponent: () => import('./products/products.component').then(m => m.ProductsComponent) },
  { path: 'orders', loadComponent: () => import('./orders/seller-orders.component').then(m => m.SellerOrdersComponent) },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];
