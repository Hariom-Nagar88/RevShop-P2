import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatBadgeModule } from '@angular/material/badge';
import { NotificationService } from '../../../core/services/notification.service';
import { Notification } from '../../../core/models';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatListModule, MatBadgeModule],
  template: `
    <div class="page-container">
      <div class="header">
        <h2>Notifications</h2>
        <button mat-button color="primary" (click)="markAllRead()">Mark all as read</button>
      </div>
      <mat-card>
        <mat-list>
          <mat-list-item *ngFor="let n of notifications" [class.unread]="!n.isRead">
            <mat-icon matListItemIcon [color]="n.isRead ? '' : 'primary'">notifications</mat-icon>
            <div matListItemTitle>{{ n.message }}</div>
            <div matListItemLine>{{ n.createdAt | date:'medium' }}</div>
          </mat-list-item>
          <div *ngIf="notifications.length === 0" class="empty">No notifications</div>
        </mat-list>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-container{max-width:800px;margin:0 auto;padding:16px;}
    .header{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;}
    .unread{background:#e3f2fd;}
    .empty{padding:32px;text-align:center;color:#888;}
  `]
})
export class NotificationsComponent implements OnInit {
  notifications: Notification[] = [];

  constructor(private notifService: NotificationService) {}

  ngOnInit(): void { this.notifService.getNotifications('buyer').subscribe(r => this.notifications = r.data); }

  markAllRead(): void {
    this.notifService.markAllRead().subscribe(() => {
      this.notifications = this.notifications.map(n => ({ ...n, isRead: true }));
    });
  }
}
