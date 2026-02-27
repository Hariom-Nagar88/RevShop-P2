import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { AuthService } from './core/services/auth.service';
import { CartService } from './core/services/cart.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <router-outlet></router-outlet>
  `,
  styles: [`:host { display: flex; flex-direction: column; min-height: 100vh; }`]
})
export class AppComponent implements OnInit {
  constructor(private auth: AuthService, private cartService: CartService) {}
  ngOnInit(): void {
    if (this.auth.isLoggedIn && this.auth.isBuyer) {
      this.cartService.getCart().subscribe();
    }
  }
}
