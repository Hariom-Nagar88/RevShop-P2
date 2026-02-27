package com.revshop.service;
import com.revshop.dto.request.CartItemRequest;
import com.revshop.dto.response.CartResponse;
public interface CartService {
    CartResponse getCart(Long buyerId);
    CartResponse addToCart(Long buyerId, CartItemRequest request);
    CartResponse updateCartItem(Long buyerId, Long itemId, Integer quantity);
    CartResponse removeFromCart(Long buyerId, Long itemId);
    void clearCart(Long buyerId);
}
