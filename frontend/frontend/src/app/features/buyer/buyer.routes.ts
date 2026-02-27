import { Routes } from '@angular/router';
import { buyerGuard } from '../../core/guards/auth.guard';

export const buyerRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'product/:id',
    loadComponent: () => import('./product-detail/product-detail.component').then(m => m.ProductDetailComponent)
  },
  {
    path: 'cart',
    canActivate: [buyerGuard],
    loadComponent: () => import('./cart/cart.component').then(m => m.CartComponent)
  },
  {
    path: 'checkout',
    canActivate: [buyerGuard],
    loadComponent: () => import('./checkout/checkout.component').then(m => m.CheckoutComponent)
  },
  {
    path: 'orders',
    canActivate: [buyerGuard],
    loadComponent: () => import('./orders/orders.component').then(m => m.OrdersComponent)
  },
  {
    path: 'wishlist',
    canActivate: [buyerGuard],
    loadComponent: () => import('./wishlist/wishlist.component').then(m => m.WishlistComponent)
  },
  {
    path: 'notifications',
    canActivate: [buyerGuard],
    loadComponent: () => import('./notifications/notifications.component').then(m => m.NotificationsComponent)
  }
];
