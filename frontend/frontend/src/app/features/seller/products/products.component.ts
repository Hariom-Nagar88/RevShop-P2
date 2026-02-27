import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SellerService } from '../../../core/services/seller.service';
import { ProductService } from '../../../core/services/product.service';
import { Product, Category } from '../../../core/models';

@Component({
  selector: 'app-seller-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatTableModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSnackBarModule, MatProgressSpinnerModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2>My Products</h2>
        <button mat-raised-button color="primary" (click)="openForm()">
          <mat-icon>add</mat-icon> Add Product
        </button>
      </div>

      <mat-card class="low-stock-card" *ngIf="lowStockCount > 0">
        <mat-icon color="warn">warning</mat-icon>
        <span>{{ lowStockCount }} product(s) are running low on stock!</span>
      </mat-card>

      <!-- Product Form -->
      <mat-card *ngIf="showForm" class="form-card">
        <mat-card-header>
          <mat-card-title>{{ editingId ? 'Edit Product' : 'Add New Product' }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="productForm" (ngSubmit)="saveProduct()">
            <div class="form-grid">
              <mat-form-field appearance="outline">
                <mat-label>Product Name</mat-label>
                <input matInput formControlName="name">
                <mat-error>Required</mat-error>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Category</mat-label>
                <mat-select formControlName="categoryId">
                  <mat-option *ngFor="let cat of categories" [value]="cat.id">{{ cat.name }}</mat-option>
                </mat-select>
                <mat-error>Required</mat-error>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Price (₹)</mat-label>
                <input matInput type="number" formControlName="price" min="0.01" step="0.01">
                <mat-error>Valid price required</mat-error>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Stock</mat-label>
                <input matInput type="number" formControlName="stock" min="0">
                <mat-error>Required</mat-error>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Low Stock Threshold</mat-label>
                <input matInput type="number" formControlName="lowStockThreshold" min="1">
              </mat-form-field>
            </div>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" rows="3"></textarea>
            </mat-form-field>
            <div class="image-row">
              <mat-form-field appearance="outline" class="flex-1">
                <mat-label>Image URL (or upload below)</mat-label>
                <input matInput formControlName="imageUrl" placeholder="https://...">
              </mat-form-field>
              <button mat-stroked-button type="button" (click)="fileInput.click()" class="upload-btn">
                <mat-icon>upload</mat-icon> {{ uploadingImage ? 'Uploading...' : 'Upload' }}
              </button>
              <input #fileInput type="file" accept="image/*" style="display:none" (change)="onFileSelect($event)">
            </div>
            <div class="form-actions">
              <button mat-button type="button" (click)="cancelForm()">Cancel</button>
              <button mat-raised-button color="primary" type="submit" [disabled]="productForm.invalid || saving">
                {{ saving ? 'Saving...' : 'Save Product' }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- Products Table -->
      <div *ngIf="loading" class="loading-center"><mat-spinner></mat-spinner></div>
      <mat-card *ngIf="!loading">
        <table mat-table [dataSource]="products" class="full-width">
          <ng-container matColumnDef="image">
            <th mat-header-cell *matHeaderCellDef>Image</th>
            <td mat-cell *matCellDef="let p">
              <img [src]="p.imageUrl || 'https://picsum.photos/seed/' + p.id + '/60/60'" class="table-img">
            </td>
          </ng-container>
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let p">
              {{ p.name }}
              <span *ngIf="p.lowStock" class="badge-warn">Low Stock</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="category">
            <th mat-header-cell *matHeaderCellDef>Category</th>
            <td mat-cell *matCellDef="let p">{{ p.categoryName }}</td>
          </ng-container>
          <ng-container matColumnDef="price">
            <th mat-header-cell *matHeaderCellDef>Price</th>
            <td mat-cell *matCellDef="let p">₹{{ p.price | number:'1.2-2' }}</td>
          </ng-container>
          <ng-container matColumnDef="stock">
            <th mat-header-cell *matHeaderCellDef>Stock</th>
            <td mat-cell *matCellDef="let p" [style.color]="p.lowStock ? '#c62828' : 'inherit'">{{ p.stock }}</td>
          </ng-container>
          <ng-container matColumnDef="rating">
            <th mat-header-cell *matHeaderCellDef>Rating</th>
            <td mat-cell *matCellDef="let p">
              <span *ngIf="p.averageRating" class="star-rating">★ {{ p.averageRating | number:'1.1-1' }}</span>
              <span *ngIf="!p.averageRating">—</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let p">
              <button mat-icon-button color="primary" (click)="editProduct(p)"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button color="warn" (click)="deleteProduct(p.id)"><mat-icon>delete</mat-icon></button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>
        <div *ngIf="products.length === 0" class="empty-table">No products yet. Click "Add Product" to get started!</div>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-container{max-width:1200px;margin:0 auto;padding:16px;}
    .page-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;}
    .low-stock-card{display:flex;align-items:center;gap:8px;padding:16px;background:#fff3e0;margin-bottom:16px;}
    .form-card{margin-bottom:16px;}
    .form-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;}
    .image-row{display:flex;gap:12px;align-items:center;margin-bottom:8px;}
    .flex-1{flex:1;}
    .upload-btn{height:56px;white-space:nowrap;}
    .form-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:8px;}
    .table-img{width:50px;height:50px;object-fit:contain;border-radius:4px;}
    .loading-center{display:flex;justify-content:center;padding:48px;}
    .empty-table{padding:32px;text-align:center;color:#888;}
    .badge-warn{background:#fff3e0;color:#e65100;padding:2px 8px;border-radius:4px;font-size:12px;margin-left:8px;}
    .star-rating{color:#fb8c00;}
    @media(max-width:768px){.form-grid{grid-template-columns:1fr;}}
  `]
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  loading = true;
  showForm = false;
  editingId: number | null = null;
  saving = false;
  uploadingImage = false;
  lowStockCount = 0;
  displayedColumns = ['image', 'name', 'category', 'price', 'stock', 'rating', 'actions'];

  // Use typed form with NonNullable where needed
  productForm = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    price: [0.01 as number, [Validators.required, Validators.min(0.01)]],
    stock: [0 as number, [Validators.required, Validators.min(0)]],
    lowStockThreshold: [10 as number, Validators.min(1)],
    categoryId: [0 as number, Validators.required],
    imageUrl: ['']
  });

  constructor(
    private fb: FormBuilder,
    private sellerService: SellerService,
    private productService: ProductService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.productService.getCategories().subscribe(r => this.categories = r.data);
    this.sellerService.getLowStock().subscribe(r => this.lowStockCount = r.data.length);
  }

  loadProducts(): void {
    this.loading = true;
    this.sellerService.getProducts().subscribe(r => { this.products = r.data; this.loading = false; });
  }

  openForm(): void {
    this.editingId = null;
    this.productForm.reset({ price: 0.01, stock: 0, lowStockThreshold: 10, categoryId: 0 });
    this.showForm = true;
  }

  cancelForm(): void { this.showForm = false; this.editingId = null; }

  editProduct(p: Product): void {
    this.editingId = p.id;
    // Cast to any to avoid strict null issues with patchValue
    this.productForm.patchValue({
      name: p.name,
      description: p.description || '',
      price: p.price as any,
      stock: p.stock as any,
      lowStockThreshold: p.lowStockThreshold as any,
      categoryId: p.categoryId as any,
      imageUrl: p.imageUrl || ''
    });
    this.showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  saveProduct(): void {
    if (this.productForm.invalid) return;
    this.saving = true;
    const data = this.productForm.value;
    const obs = this.editingId
      ? this.sellerService.updateProduct(this.editingId, data)
      : this.sellerService.createProduct(data);
    obs.subscribe({
      next: () => {
        this.saving = false;
        this.showForm = false;
        this.loadProducts();
        this.sellerService.getLowStock().subscribe(r => this.lowStockCount = r.data.length);
        this.snackBar.open('Product saved!', 'Close', { duration: 2000 });
      },
      error: err => { this.saving = false; this.snackBar.open(err.error?.message || 'Save failed', 'Close', { duration: 3000 }); }
    });
  }

  deleteProduct(id: number): void {
    if (!confirm('Delete this product?')) return;
    this.sellerService.deleteProduct(id).subscribe({
      next: () => { this.loadProducts(); this.snackBar.open('Product deleted', 'Close', { duration: 2000 }); },
      error: err => this.snackBar.open(err.error?.message || 'Delete failed', 'Close', { duration: 3000 })
    });
  }

  onFileSelect(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.uploadingImage = true;
    this.sellerService.uploadImage(file).subscribe({
      next: r => { this.productForm.patchValue({ imageUrl: r.data }); this.uploadingImage = false; },
      error: () => { this.uploadingImage = false; this.snackBar.open('Upload failed', 'Close', { duration: 3000 }); }
    });
  }
}
