package com.revshop.service;
import com.revshop.dto.response.WishlistResponse;
public interface WishlistService {
    WishlistResponse getWishlist(Long buyerId);
    WishlistResponse addToWishlist(Long buyerId, Long productId);
    WishlistResponse removeFromWishlist(Long buyerId, Long productId);
}
