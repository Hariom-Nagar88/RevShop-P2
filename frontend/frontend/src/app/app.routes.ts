import { Routes } from '@angular/router';
import { guestGuard, sellerGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.authRoutes)
  },
  {
    path: 'home',
    loadChildren: () => import('./features/buyer/buyer.routes').then(m => m.buyerRoutes)
  },
  {
    path: 'seller',
    canActivate: [sellerGuard],
    loadChildren: () => import('./features/seller/seller.routes').then(m => m.sellerRoutes)
  },
  { path: '**', redirectTo: 'home' }
];
