# RevShop Backend

## Overview
RevShop is a full-stack e-commerce platform with role-based access (BUYER/SELLER) built with Spring Boot, JPA, MySQL, and JWT authentication.

## Tech Stack
- Java 17, Spring Boot 3.2, Maven
- Spring Security + JWT (io.jsonwebtoken 0.12)
- Spring Data JPA + MySQL 8
- MapStruct, Lombok, Validation
- SpringDoc OpenAPI 2.3 (Swagger UI)
- JUnit5 + Mockito

## MySQL Setup
1. Install MySQL 8
2. Create database: `CREATE DATABASE revshop_db;`
3. Update `src/main/resources/application.yml`:
   - `spring.datasource.username`: root
   - `spring.datasource.password`: Harsh88

Default: username=`root`, password=`root`

## How to Run
```bash
# Install dependencies and package
mvn clean install -DskipTests

# Run the application
mvn spring-boot:run
```

Or in IntelliJ:
1. Open project from `/backend` folder
2. Wait for Maven to download dependencies
3. Run `RevShopApplication.java`

## JWT Flow
1. User registers/logs in via `/api/auth/register` or `/api/auth/login`
2. Server returns `{ token, role, userId, ... }`
3. Client attaches `Authorization: Bearer <token>` header to all protected requests
4. Token expiry: **24 hours** (configurable in `app.jwt.expiration`)

## Swagger UI
- URL: http://localhost:8080/swagger-ui.html
- To authorize: Click "Authorize" → Enter `Bearer <your-jwt-token>`
- All endpoints documented with request/response examples

## Sample Credentials
| Role   | Email                | Password   |
|--------|----------------------|------------|
| BUYER  | buyer@revshop.com    | buyer123   |
| SELLER | seller@revshop.com   | seller123  |

## Key API Endpoints

### Auth (Public)
- `POST /api/auth/register` - Register (role: BUYER or SELLER)
- `POST /api/auth/login` - Login → returns JWT

### Products (Public)
- `GET /api/products?page=0&size=12` - Paginated product list
- `GET /api/products/search?keyword=phone` - Search
- `GET /api/products/category/{id}` - By category
- `GET /api/products/{id}` - Product detail
- `GET /api/products/{id}/reviews` - Product reviews

### Categories (Public)
- `GET /api/categories` - All categories
- `GET /api/categories/{id}` - Category detail

### Buyer (Requires BUYER JWT)
- `GET/POST /api/buyer/cart` - Cart operations
- `PUT/DELETE /api/buyer/cart/{itemId}` - Update/remove cart item
- `GET/POST /api/buyer/wishlist` - Wishlist
- `POST /api/buyer/orders/checkout` - Place order
- `GET /api/buyer/orders` - Order history
- `POST /api/buyer/reviews` - Add review
- `GET /api/buyer/notifications` - Notifications

### Seller (Requires SELLER JWT)
- `GET/POST /api/seller/products` - Product management
- `PUT/DELETE /api/seller/products/{id}` - Edit/delete product
- `POST /api/seller/products/upload-image` - Image upload
- `GET /api/seller/orders` - View orders
- `PATCH /api/seller/orders/{id}/status` - Update order status
- `GET /api/seller/analytics` - Sales analytics
- `GET /api/seller/inventory/low-stock` - Low stock alerts
 
- 
- Application Working link - https://www.loom.com/share/14caf95d16d64c708dbef40ef8492d98