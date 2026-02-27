import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { Cart } from '../../../core/models';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatDividerModule, MatSnackBarModule],
  template: `
    <div class="page-container">
      <h2>Checkout</h2>
      <div class="checkout-layout">
        <mat-card>
          <mat-card-header><mat-card-title>Delivery & Payment</mat-card-title></mat-card-header>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="placeOrder()">
              <h3>Shipping Address</h3>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Shipping Address</mat-label>
                <textarea matInput formControlName="shippingAddress" rows="3" placeholder="Street, City, State, PIN"></textarea>
                <mat-error>Required</mat-error>
              </mat-form-field>
              <h3>Billing Address</h3>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Billing Address</mat-label>
                <textarea matInput formControlName="billingAddress" rows="3"></textarea>
                <mat-error>Required</mat-error>
              </mat-form-field>
              <h3>Payment</h3>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Payment Method</mat-label>
                <mat-select formControlName="paymentMethod">
                  <mat-option value="COD">Cash on Delivery</mat-option>
                  <mat-option value="CREDIT_CARD">Credit Card (Simulated)</mat-option>
                  <mat-option value="DEBIT_CARD">Debit Card (Simulated)</mat-option>
                </mat-select>
              </mat-form-field>
              <button mat-raised-button color="primary" type="submit" class="full-width place-btn" [disabled]="form.invalid || loading">
                {{ loading ? 'Placing Order...' : 'PLACE ORDER' }}
              </button>
            </form>
          </mat-card-content>
        </mat-card>
        <mat-card *ngIf="cart">
          <mat-card-header><mat-card-title>Order Summary</mat-card-title></mat-card-header>
          <mat-card-content>
            <div *ngFor="let item of cart.items" class="summary-item">
              <span>{{ item.productName }} × {{ item.quantity }}</span>
              <span>₹{{ item.subtotal | number:'1.2-2' }}</span>
            </div>
            <mat-divider></mat-divider>
            <div class="total-row"><strong>Total</strong><strong>₹{{ cart.totalAmount | number:'1.2-2' }}</strong></div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .page-container{max-width:1200px;margin:0 auto;padding:16px;}
    .checkout-layout{display:grid;grid-template-columns:1fr 350px;gap:16px;align-items:start;}
    form{display:flex;flex-direction:column;gap:8px;margin-top:8px;}
    .place-btn{height:48px;font-size:16px;margin-top:8px;}
    .summary-item{display:flex;justify-content:space-between;padding:8px 0;font-size:14px;}
    .total-row{display:flex;justify-content:space-between;padding:12px 0;font-size:18px;}
    @media(max-width:768px){.checkout-layout{grid-template-columns:1fr;}}
  `]
})
export class CheckoutComponent implements OnInit {
  form = this.fb.group({
    shippingAddress: ['', Validators.required],
    billingAddress: ['', Validators.required],
    paymentMethod: ['COD', Validators.required]
  });
  cart: Cart | null = null;
  loading = false;

  constructor(private fb: FormBuilder, private cartService: CartService, private orderService: OrderService, private router: Router, private snackBar: MatSnackBar) {}

  ngOnInit(): void { this.cartService.getCart().subscribe(r => this.cart = r.data); }

  placeOrder(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.orderService.checkout(this.form.value).subscribe({
      next: (r) => {
        this.loading = false;
        this.snackBar.open('Order placed successfully! #' + r.data.id, 'Close', { duration: 4000 });
        this.router.navigate(['/home/orders']);
      },
      error: (err) => { this.loading = false; this.snackBar.open(err.error?.message || 'Order failed', 'Close', { duration: 3000 }); }
    });
  }
}
