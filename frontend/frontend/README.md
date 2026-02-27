# RevShop Frontend

## Overview
Angular 17 frontend for RevShop e-commerce with Material UI, role-based routing, and JWT authentication.

## Tech Stack
- Angular 17 (standalone components, lazy loading)
- Angular Material 17 (Flipkart-style UI)
- RxJS, Reactive Forms
- HTTP Interceptor for JWT
- Route Guards for BUYER/SELLER

## Setup

```bash
cd frontend
npm install
ng serve
```

Open: http://localhost:4200

## Environment Config
Edit `src/environments/environment.ts`:
```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api'  // Backend URL
};
```

## Authentication Flow
1. User visits `/auth/register` → selects role (Step 1) → fills details (Step 2)
2. On login, JWT is stored in `localStorage`
3. `JwtInterceptor` automatically attaches `Authorization: Bearer <token>` to every request
4. Route guards redirect unauthorized users:
   - `buyerGuard` → only BUYER role
   - `sellerGuard` → only SELLER role
   - `guestGuard` → only unauthenticated users (login/register pages)

## Features

### Buyer
- Home with product grid, category filters, search
- Product detail with reviews
- Cart with quantity management
- Wishlist
- Checkout with address + payment selection
- Order history with status tracker
- Notifications

### Seller
- Dashboard with analytics cards (orders, revenue, products, low stock)
- Product management (CRUD + image upload)
- Order management with status updates
- Low stock alerts

## Test Credentials
| Role   | Email                | Password   |
|--------|----------------------|------------|
| BUYER  | buyer@revshop.com    | buyer123   |
| SELLER | seller@revshop.com   | seller123  |

## Project Structure
```
src/app/
├── core/
│   ├── guards/         # auth, buyer, seller, guest guards
│   ├── interceptors/   # JWT interceptor
│   ├── models/         # TypeScript interfaces
│   └── services/       # API services
├── features/
│   ├── auth/           # login, register
│   ├── buyer/          # home, cart, checkout, orders, wishlist, notifications
│   └── seller/         # dashboard, products, orders
└── shared/
    └── components/     # navbar
```
