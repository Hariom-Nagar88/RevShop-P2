package com.revshop.controller;

import com.revshop.dto.request.*;
import com.revshop.dto.response.*;
import com.revshop.security.UserPrincipal;
import com.revshop.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/buyer")
@Tag(name = "Buyer")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class BuyerController {
    private final CartService cartService;
    private final WishlistService wishlistService;
    private final OrderService orderService;
    private final ReviewService reviewService;
    private final NotificationService notificationService;

    // Cart
    @GetMapping("/cart")
    public ResponseEntity<ApiResponse<CartResponse>> getCart(@AuthenticationPrincipal UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(cartService.getCart(user.getId())));
    }

    @PostMapping("/cart")
    public ResponseEntity<ApiResponse<CartResponse>> addToCart(@AuthenticationPrincipal UserPrincipal user,
            @Valid @RequestBody CartItemRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Added to cart", cartService.addToCart(user.getId(), request)));
    }

    @PutMapping("/cart/{itemId}")
    public ResponseEntity<ApiResponse<CartResponse>> updateCartItem(@AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long itemId, @RequestParam Integer quantity) {
        return ResponseEntity.ok(ApiResponse.success(cartService.updateCartItem(user.getId(), itemId, quantity)));
    }

    @DeleteMapping("/cart/{itemId}")
    public ResponseEntity<ApiResponse<CartResponse>> removeFromCart(@AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long itemId) {
        return ResponseEntity.ok(ApiResponse.success(cartService.removeFromCart(user.getId(), itemId)));
    }

    // Wishlist
    @GetMapping("/wishlist")
    public ResponseEntity<ApiResponse<WishlistResponse>> getWishlist(@AuthenticationPrincipal UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(wishlistService.getWishlist(user.getId())));
    }

    @PostMapping("/wishlist/{productId}")
    public ResponseEntity<ApiResponse<WishlistResponse>> addToWishlist(@AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long productId) {
        return ResponseEntity.ok(ApiResponse.success("Added to wishlist", wishlistService.addToWishlist(user.getId(), productId)));
    }

    @DeleteMapping("/wishlist/{productId}")
    public ResponseEntity<ApiResponse<WishlistResponse>> removeFromWishlist(@AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long productId) {
        return ResponseEntity.ok(ApiResponse.success(wishlistService.removeFromWishlist(user.getId(), productId)));
    }

    // Orders
    @PostMapping("/orders/checkout")
    public ResponseEntity<ApiResponse<OrderResponse>> placeOrder(@AuthenticationPrincipal UserPrincipal user,
            @Valid @RequestBody CheckoutRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Order placed!", orderService.placeOrder(user.getId(), request)));
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<?>> getOrders(@AuthenticationPrincipal UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(orderService.getBuyerOrders(user.getId())));
    }

    @GetMapping("/orders/{orderId}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrder(@AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long orderId) {
        return ResponseEntity.ok(ApiResponse.success(orderService.getOrderById(orderId, user.getId())));
    }

    // Reviews
    @PostMapping("/reviews")
    public ResponseEntity<ApiResponse<ReviewResponse>> addReview(@AuthenticationPrincipal UserPrincipal user,
            @Valid @RequestBody ReviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Review added", reviewService.addReview(user.getId(), request)));
    }

    // Notifications
    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<?>> getNotifications(@AuthenticationPrincipal UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(notificationService.getUserNotifications(user.getId())));
    }

    @GetMapping("/notifications/unread-count")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(@AuthenticationPrincipal UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(notificationService.getUnreadCount(user.getId())));
    }

    @PostMapping("/notifications/mark-read")
    public ResponseEntity<ApiResponse<Void>> markAllRead(@AuthenticationPrincipal UserPrincipal user) {
        notificationService.markAllAsRead(user.getId());
        return ResponseEntity.ok(ApiResponse.success("Marked as read", null));
    }
}
