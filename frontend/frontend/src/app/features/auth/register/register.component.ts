import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatStepperModule } from '@angular/material/stepper';
import { MatRadioModule } from '@angular/material/radio';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, MatCardModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule, MatStepperModule, MatRadioModule, MatSnackBarModule, MatProgressSpinnerModule],
  template: `
    <div class="auth-container">
      <mat-card class="auth-card">
        <mat-card-header>
          <mat-card-title>Create Account</mat-card-title>
          <mat-card-subtitle>Join RevShop today</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <mat-stepper [linear]="true" #stepper>
            <!-- Step 1: Role Selection -->
            <mat-step [stepControl]="roleForm">
              <ng-template matStepLabel>Choose Role</ng-template>
              <form [formGroup]="roleForm">
                <div class="role-selection">
                  <div class="role-card" [class.selected]="roleForm.get('role')?.value === 'BUYER'" (click)="selectRole('BUYER')">
                    <mat-icon>shopping_bag</mat-icon>
                    <h3>Buyer</h3>
                    <p>Browse and purchase products</p>
                  </div>
                  <div class="role-card" [class.selected]="roleForm.get('role')?.value === 'SELLER'" (click)="selectRole('SELLER')">
                    <mat-icon>storefront</mat-icon>
                    <h3>Seller</h3>
                    <p>List and sell products</p>
                  </div>
                </div>
                <div class="step-actions">
                  <button mat-raised-button color="primary" matStepperNext [disabled]="roleForm.invalid">Next</button>
                </div>
              </form>
            </mat-step>

            <!-- Step 2: Details -->
            <mat-step [stepControl]="detailsForm">
              <ng-template matStepLabel>Your Details</ng-template>
              <form [formGroup]="detailsForm" (ngSubmit)="onSubmit()">
                <mat-form-field appearance="outline" class="full-width" *ngIf="isSeller">
                  <mat-label>Business Name</mat-label>
                  <input matInput formControlName="businessName">
                  <mat-icon matPrefix>business</mat-icon>
                </mat-form-field>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>{{ isSeller ? 'Owner Name' : 'Full Name' }}</mat-label>
                  <input matInput formControlName="name">
                  <mat-icon matPrefix>person</mat-icon>
                </mat-form-field>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Email</mat-label>
                  <input matInput type="email" formControlName="email">
                  <mat-icon matPrefix>email</mat-icon>
                </mat-form-field>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Mobile (10 digits)</mat-label>
                  <input matInput formControlName="mobile">
                  <mat-icon matPrefix>phone</mat-icon>
                </mat-form-field>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Password</mat-label>
                  <input matInput [type]="hide ? 'password' : 'text'" formControlName="password">
                  <mat-icon matPrefix>lock</mat-icon>
                  <button mat-icon-button matSuffix type="button" (click)="hide=!hide">
                    <mat-icon>{{ hide ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                </mat-form-field>
                <div class="step-actions">
                  <button mat-button matStepperPrevious type="button">Back</button>
                  <button mat-raised-button color="primary" type="submit" [disabled]="loading || detailsForm.invalid">
                    <mat-spinner *ngIf="loading" diameter="20"></mat-spinner>
                    <span *ngIf="!loading">Register</span>
                  </button>
                </div>
              </form>
            </mat-step>
          </mat-stepper>
        </mat-card-content>
        <mat-card-actions>
          <p class="center">Already have an account? <a routerLink="/auth/login">Login</a></p>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .auth-container { display:flex; justify-content:center; align-items:center; min-height:calc(100vh - 64px); padding:16px; }
    .auth-card { width:100%; max-width:480px; }
    form { display:flex; flex-direction:column; gap:8px; margin-top:16px; }
    .role-selection { display:flex; gap:16px; margin:16px 0; }
    .role-card { flex:1; padding:24px 16px; border:2px solid #e0e0e0; border-radius:8px; text-align:center; cursor:pointer; transition:all 0.2s; }
    .role-card:hover { border-color:#1565c0; }
    .role-card.selected { border-color:#1565c0; background:#e3f2fd; }
    .role-card mat-icon { font-size:40px; height:40px; width:40px; color:#1565c0; }
    .role-card h3 { margin:8px 0 4px; }
    .role-card p { font-size:13px; color:#666; }
    .step-actions { display:flex; gap:8px; justify-content:flex-end; margin-top:8px; }
    .center { text-align:center; margin:8px 0; }
    a { color:#1565c0; }
  `]
})
export class RegisterComponent {
  roleForm = this.fb.group({ role: ['', Validators.required] });
  detailsForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    mobile: ['', Validators.pattern(/^[0-9]{10}$/)],
    businessName: ['']
  });
  loading = false;
  hide = true;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router, private snackBar: MatSnackBar) {}

  get isSeller(): boolean { return this.roleForm.get('role')?.value === 'SELLER'; }

  selectRole(role: string): void {
    this.roleForm.patchValue({ role });
    if (role === 'SELLER') this.detailsForm.get('businessName')?.setValidators(Validators.required);
    else this.detailsForm.get('businessName')?.clearValidators();
    this.detailsForm.get('businessName')?.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.detailsForm.invalid) return;
    this.loading = true;
    const payload = { ...this.detailsForm.value, role: this.roleForm.get('role')?.value };
    this.auth.register(payload as any).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.data.role === 'BUYER') this.router.navigate(['/home']);
        else this.router.navigate(['/seller/dashboard']);
      },
      error: (err) => { this.loading = false; this.snackBar.open(err.error?.message || 'Registration failed', 'Close', { duration: 3000 }); }
    });
  }
}
