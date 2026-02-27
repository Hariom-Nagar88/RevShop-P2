import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Notification } from '../models';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private unreadCount = new BehaviorSubject<number>(0);
  unreadCount$ = this.unreadCount.asObservable();

  constructor(private http: HttpClient) {}

  getNotifications(role: 'buyer' | 'seller'): Observable<ApiResponse<Notification[]>> {
    return this.http.get<ApiResponse<Notification[]>>(`${environment.apiUrl}/${role}/notifications`);
  }

  getUnreadCount(role: 'buyer' | 'seller'): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(`${environment.apiUrl}/${role}/notifications/unread-count`)
      .pipe(tap(r => this.unreadCount.next(r.data)));
  }

  markAllRead(): Observable<any> {
    return this.http.post(`${environment.apiUrl}/buyer/notifications/mark-read`, {})
      .pipe(tap(() => this.unreadCount.next(0)));
  }
}
