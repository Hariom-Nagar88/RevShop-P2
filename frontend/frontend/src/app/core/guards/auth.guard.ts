import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggedIn) return true;
  return router.createUrlTree(['/auth/login']);
};

export const buyerGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggedIn && auth.isBuyer) return true;
  if (auth.isLoggedIn) return router.createUrlTree(['/seller/dashboard']);
  return router.createUrlTree(['/auth/login']);
};

export const sellerGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggedIn && auth.isSeller) return true;
  if (auth.isLoggedIn) return router.createUrlTree(['/home']);
  return router.createUrlTree(['/auth/login']);
};

export const guestGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn) return true;
  if (auth.isBuyer) return router.createUrlTree(['/home']);
  return router.createUrlTree(['/seller/dashboard']);
};
