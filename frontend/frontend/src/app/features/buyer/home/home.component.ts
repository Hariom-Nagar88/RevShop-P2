import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product, Category } from '../../../core/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule,
    MatPaginatorModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="page-container">
      <div class="banner">
        <h1>Welcome to RevShop</h1>
        <p>Discover amazing products at great prices</p>
      </div>

      <!-- Category Filter Pills -->
      <div class="categories-row">
        <button class="cat-pill" [class.active]="!selectedCategoryId" (click)="filterByCategory(null)">All</button>
        <button class="cat-pill" *ngFor="let cat of categories"
          [class.active]="selectedCategoryId === cat.id"
          (click)="filterByCategory(cat.id)">{{ cat.name }}</button>
      </div>

      <div *ngIf="loading" class="loading-center"><mat-spinner></mat-spinner></div>
      <div *ngIf="!loading">
        <div class="search-info" *ngIf="searchQuery">
          Results for "<strong>{{ searchQuery }}</strong>" ({{ totalElements }} items)
        </div>
        <div class="product-grid">
          <div *ngFor="let product of products" class="flipkart-card product-card">
            <a [routerLink]="['/home/product', product.id]">
              <div class="product-img-wrap">
                <img [src]="product.imageUrl || 'https://picsum.photos/seed/' + product.id + '/300/250'"
                  [alt]="product.name" class="product-img">
                <span *ngIf="product.lowStock" class="low-stock-badge">Low Stock</span>
              </div>
              <div class="product-info">
                <div class="product-name">{{ product.name }}</div>
                <div class="product-cat">{{ product.categoryName }}</div>
                <div class="product-rating" *ngIf="product.averageRating">
                  <span class="star">★</span> {{ product.averageRating | number:'1.1-1' }}
                  <span class="review-count">({{ product.reviewCount }})</span>
                </div>
                <div class="product-price">₹{{ product.price | number:'1.2-2' }}</div>
              </div>
            </a>
            <div class="product-actions">
              <button mat-raised-button color="warn" (click)="addToCart(product, $event)"
                [disabled]="!auth.isLoggedIn || !auth.isBuyer" class="full-width">
                <mat-icon>shopping_cart</mat-icon> Add to Cart
              </button>
            </div>
          </div>
        </div>

        <div *ngIf="products.length === 0" class="no-products">
          <mat-icon>search_off</mat-icon><p>No products found</p>
        </div>
        <mat-paginator
          [length]="totalElements" [pageSize]="pageSize" [pageSizeOptions]="[12,24,48]"
          (page)="onPage($event)" *ngIf="totalElements > pageSize">
        </mat-paginator>
      </div>
    </div>
  `,
  styles: [`
    .page-container{max-width:1200px;margin:0 auto;padding:16px;}
    .banner{background:linear-gradient(135deg,#1565c0,#42a5f5);color:white;padding:48px 32px;border-radius:8px;margin-bottom:24px;text-align:center;}
    .banner h1{font-size:36px;margin-bottom:8px;}
    .categories-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px;}
    .cat-pill{padding:6px 18px;border-radius:20px;border:1px solid #1565c0;background:white;color:#1565c0;cursor:pointer;font-size:14px;transition:all 0.2s;}
    .cat-pill:hover,.cat-pill.active{background:#1565c0;color:white;}
    .loading-center{display:flex;justify-content:center;padding:48px;}
    .search-info{padding:8px 0;font-size:14px;color:#666;}
    .product-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;padding:8px 0;}
    .product-card{display:flex;flex-direction:column;background:white;border-radius:4px;box-shadow:0 1px 3px rgba(0,0,0,0.1);overflow:hidden;transition:box-shadow 0.2s;}
    .product-card:hover{box-shadow:0 4px 12px rgba(0,0,0,0.15);}
    .product-card a{text-decoration:none;color:inherit;flex:1;}
    .product-img-wrap{position:relative;height:200px;background:#f5f5f5;overflow:hidden;}
    .product-img{width:100%;height:100%;object-fit:contain;padding:8px;transition:transform 0.3s;}
    .product-card:hover .product-img{transform:scale(1.05);}
    .low-stock-badge{position:absolute;top:8px;left:8px;background:#c62828;color:white;padding:2px 8px;border-radius:4px;font-size:11px;}
    .product-info{padding:12px;}
    .product-name{font-weight:500;font-size:14px;line-height:1.4;margin-bottom:4px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;}
    .product-cat{font-size:12px;color:#888;margin-bottom:4px;}
    .product-rating{font-size:13px;color:#388e3c;margin-bottom:4px;}
    .star{color:#fb8c00;}
    .review-count{color:#888;}
    .product-price{font-size:18px;font-weight:700;color:#212121;}
    .product-actions{padding:8px 12px;border-top:1px solid #f0f0f0;}
    .no-products{text-align:center;padding:48px;color:#888;}
    .no-products mat-icon{font-size:64px;height:64px;width:64px;display:block;margin:0 auto 16px;}
    @media(max-width:600px){.product-grid{grid-template-columns:repeat(2,1fr);gap:8px;}}
  `]
})
export class HomeComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  selectedCategoryId: number | null = null;
  searchQuery = '';
  loading = false;
  totalElements = 0;
  pageSize = 12;
  currentPage = 0;

  constructor(
    public auth: AuthService,
    private productService: ProductService,
    private cartService: CartService,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.productService.getCategories().subscribe(r => this.categories = r.data);
    this.route.queryParams.subscribe(params => {
      this.searchQuery = params['search'] || '';
      this.loadProducts();
    });
  }

  loadProducts(): void {
    this.loading = true;
    const obs = this.searchQuery
      ? this.productService.search(this.searchQuery, this.currentPage, this.pageSize)
      : this.selectedCategoryId
      ? this.productService.getByCategory(this.selectedCategoryId, this.currentPage, this.pageSize)
      : this.productService.getProducts(this.currentPage, this.pageSize);
    obs.subscribe({
      next: r => { this.products = r.data.content; this.totalElements = r.data.totalElements; this.loading = false; },
      error: () => this.loading = false
    });
  }

  filterByCategory(id: number | null): void {
    this.selectedCategoryId = id;
    this.searchQuery = '';
    this.currentPage = 0;
    this.loadProducts();
  }

  onPage(e: PageEvent): void { this.currentPage = e.pageIndex; this.pageSize = e.pageSize; this.loadProducts(); }

  addToCart(product: Product, event: Event): void {
    event.preventDefault();
    this.cartService.addToCart(product.id, 1).subscribe({
      next: () => this.snackBar.open(product.name + ' added to cart!', 'Close', { duration: 2000 }),
      error: err => this.snackBar.open(err.error?.message || 'Failed to add', 'Close', { duration: 3000 })
    });
  }
}
