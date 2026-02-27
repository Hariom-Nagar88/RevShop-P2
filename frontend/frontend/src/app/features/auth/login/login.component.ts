import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, MatCardModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="auth-container">
      <mat-card class="auth-card">
        <mat-card-header>
          <mat-card-title>Welcome Back!</mat-card-title>
          <mat-card-subtitle>Login to your RevShop account</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput type="email" formControlName="email">
              <mat-icon matPrefix>email</mat-icon>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input matInput [type]="hide ? 'password' : 'text'" formControlName="password">
              <mat-icon matPrefix>lock</mat-icon>
              <button mat-icon-button matSuffix type="button" (click)="hide=!hide">
                <mat-icon>{{ hide ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </mat-form-field>
            <div class="demo-creds">
              <strong>Demo:</strong> buyer&#64;revshop.com / buyer123 &nbsp;|&nbsp; seller&#64;revshop.com / seller123
            </div>
            <button mat-raised-button color="primary" type="submit" class="full-width submit-btn" [disabled]="loading">
              <mat-spinner *ngIf="loading" diameter="20"></mat-spinner>
              <span *ngIf="!loading">Login</span>
            </button>
          </form>
        </mat-card-content>
        <mat-card-actions>
          <p class="center">Don't have an account? <a routerLink="/auth/register">Sign Up</a></p>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .auth-container { display:flex; justify-content:center; align-items:center; min-height:calc(100vh - 64px); padding:16px; }
    .auth-card { width:100%; max-width:420px; }
    form { display:flex; flex-direction:column; gap:8px; margin-top:16px; }
    .submit-btn { height:48px; font-size:16px; margin-top:8px; }
    .center { text-align:center; margin:8px 0; }
    .demo-creds { background:#e3f2fd; padding:12px; border-radius:4px; font-size:13px; }
    a { color:#1565c0; }
  `]
})
export class LoginComponent {
  loginForm = this.fb.group({ email: ['buyer@revshop.com', [Validators.required, Validators.email]], password: ['buyer123', Validators.required] });
  loading = false;
  hide = true;

  constructor(private fb: FormBuilder, private auth: AuthService, private cartService: CartService, private router: Router, private snackBar: MatSnackBar) {}

  onSubmit(): void {
    if (this.loginForm.invalid) return;
    this.loading = true;
    this.auth.login(this.loginForm.value as any).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.data.role === 'BUYER') { this.cartService.getCart().subscribe(); this.router.navigate(['/home']); }
        else this.router.navigate(['/seller/dashboard']);
      },
      error: (err) => { this.loading = false; this.snackBar.open(err.error?.message || 'Login failed', 'Close', { duration: 3000 }); }
    });
  }
}
