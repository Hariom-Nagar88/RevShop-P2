import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product, Review } from '../../../core/models';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatDividerModule, MatProgressSpinnerModule, MatSnackBarModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <div class="page-container" *ngIf="product">
      <div class="product-detail-grid">
        <div class="product-images">
          <img [src]="product.imageUrl || 'https://picsum.photos/500/400'" [alt]="product.name" class="main-image">
        </div>
        <div class="product-details">
          <div class="category-breadcrumb">{{ product.categoryName }}</div>
          <h1 class="product-title">{{ product.name }}</h1>
          <div class="rating-section" *ngIf="product.averageRating">
            <span class="rating-badge">
              {{ product.averageRating | number:'1.1-1' }} <mat-icon class="star-icon">star</mat-icon>
            </span>
            <span class="review-count">{{ product.reviewCount }} Reviews</span>
          </div>
          <mat-divider></mat-divider>
          <div class="price-section">
            <span class="price">₹{{ product.price | number:'1.2-2' }}</span>
          </div>
          <div class="stock-info" [class]="product.lowStock ? 'text-warn' : 'text-success'">
            {{ product.stock }} in stock
            <span *ngIf="product.lowStock"> - Only a few left!</span>
          </div>
          <p class="description">{{ product.description }}</p>
          <div class="seller-info">Sold by: <strong>{{ product.sellerName }}</strong></div>

          <div class="action-buttons" *ngIf="auth.isBuyer">
            <button mat-raised-button color="warn" (click)="addToCart()">
              <mat-icon>shopping_cart</mat-icon> ADD TO CART
            </button>
            <button mat-raised-button (click)="addToWishlist()">
              <mat-icon>favorite_border</mat-icon> WISHLIST
            </button>
          </div>
        </div>
      </div>

      <!-- Reviews -->
      <mat-card class="reviews-section">
        <mat-card-header>
          <mat-card-title>Ratings & Reviews</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div *ngFor="let review of reviews" class="review-item">
            <div class="review-header">
              <span class="review-rating">
                <span *ngFor="let s of [1,2,3,4,5]" class="star" [class.filled]="s <= review.rating">★</span>
              </span>
              <span class="reviewer-name">{{ review.buyerName }}</span>
            </div>
            <p class="review-comment">{{ review.comment }}</p>
            <mat-divider></mat-divider>
          </div>
          <div *ngIf="reviews.length === 0" class="no-reviews">No reviews yet</div>

          <div *ngIf="auth.isBuyer" class="add-review">
            <h3>Write a Review</h3>
            <form [formGroup]="reviewForm" (ngSubmit)="submitReview()">
              <mat-form-field appearance="outline">
                <mat-label>Rating</mat-label>
                <mat-select formControlName="rating">
                  <mat-option [value]="1">1 - Poor</mat-option>
                  <mat-option [value]="2">2 - Fair</mat-option>
                  <mat-option [value]="3">3 - Good</mat-option>
                  <mat-option [value]="4">4 - Very Good</mat-option>
                  <mat-option [value]="5">5 - Excellent</mat-option>
                </mat-select>
              </mat-form-field>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Comment</mat-label>
                <textarea matInput formControlName="comment" rows="3"></textarea>
              </mat-form-field>
              <button mat-raised-button color="primary" type="submit" [disabled]="reviewForm.invalid">Submit Review</button>
            </form>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
    <div *ngIf="loading" class="loading-center"><mat-spinner></mat-spinner></div>
  `,
  styles: [`
    .page-container{max-width:1200px;margin:0 auto;padding:16px;}
    .product-detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:32px;background:white;border-radius:8px;padding:24px;box-shadow:0 1px 3px rgba(0,0,0,0.1);margin-bottom:16px;}
    .main-image{width:100%;max-height:400px;object-fit:contain;}
    .category-breadcrumb{color:#888;font-size:13px;margin-bottom:8px;}
    .product-title{font-size:24px;font-weight:400;margin-bottom:12px;}
    .rating-badge{background:#388e3c;color:white;padding:4px 10px;border-radius:4px;display:inline-flex;align-items:center;gap:4px;}
    .star-icon{font-size:16px;height:16px;width:16px;}
    .review-count{color:#888;margin-left:8px;}
    .price-section{margin:16px 0;}
    .price{font-size:32px;font-weight:500;}
    .description{color:#555;line-height:1.6;margin:16px 0;}
    .seller-info{color:#888;font-size:14px;margin-bottom:16px;}
    .action-buttons{display:flex;gap:12px;}
    .reviews-section{margin-top:16px;}
    .review-item{padding:16px 0;}
    .review-header{display:flex;align-items:center;gap:12px;margin-bottom:8px;}
    .star{color:#ddd;font-size:20px;}.star.filled{color:#fb8c00;}
    .reviewer-name{font-weight:500;}
    .review-comment{color:#555;}
    .no-reviews{text-align:center;padding:24px;color:#888;}
    .add-review{margin-top:24px;padding-top:24px;border-top:1px solid #e0e0e0;}
    .add-review form{display:flex;flex-direction:column;gap:8px;max-width:500px;}
    .loading-center{display:flex;justify-content:center;padding:64px;}
    @media(max-width:768px){.product-detail-grid{grid-template-columns:1fr;}}
  `]
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
  reviews: Review[] = [];
  loading = true;
  reviewForm = this.fb.group({ rating: [5, Validators.required], comment: ['', [Validators.maxLength(1000)]] });

  constructor(private route: ActivatedRoute, private productService: ProductService, private cartService: CartService,
    public auth: AuthService, private http: HttpClient, private snackBar: MatSnackBar, private fb: FormBuilder) {}

  ngOnInit(): void {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.productService.getById(id).subscribe(r => { this.product = r.data; this.loading = false; });
    this.productService.getReviews(id).subscribe(r => this.reviews = r.data);
  }

  addToCart(): void {
    if (!this.product) return;
    this.cartService.addToCart(this.product.id, 1).subscribe({
      next: () => this.snackBar.open('Added to cart!', 'Close', { duration: 2000 }),
      error: err => this.snackBar.open(err.error?.message || 'Failed', 'Close', { duration: 3000 })
    });
  }

  addToWishlist(): void {
    if (!this.product) return;
    this.http.post<any>(`${environment.apiUrl}/buyer/wishlist/${this.product.id}`, {}).subscribe({
      next: () => this.snackBar.open('Added to wishlist!', 'Close', { duration: 2000 }),
      error: err => this.snackBar.open(err.error?.message || 'Failed', 'Close', { duration: 3000 })
    });
  }

  submitReview(): void {
    if (!this.product) return;
    const payload = { productId: this.product.id, ...this.reviewForm.value };
    this.http.post<any>(`${environment.apiUrl}/buyer/reviews`, payload).subscribe({
      next: (r) => { this.reviews.push(r.data); this.reviewForm.reset({ rating: 5 }); this.snackBar.open('Review added!', 'Close', { duration: 2000 }); },
      error: err => this.snackBar.open(err.error?.message || 'Failed', 'Close', { duration: 3000 })
    });
  }
}
