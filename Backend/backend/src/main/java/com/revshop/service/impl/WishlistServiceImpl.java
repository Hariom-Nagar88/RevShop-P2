package com.revshop.service.impl;

import com.revshop.dto.response.*;
import com.revshop.entity.*;
import com.revshop.exception.ResourceNotFoundException;
import com.revshop.repository.*;
import com.revshop.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WishlistServiceImpl implements WishlistService {
    private final WishlistRepository wishlistRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final ProductServiceImpl productService;

    private Wishlist getOrCreate(Long buyerId) {
        User buyer = userRepository.findById(buyerId).orElseThrow();
        return wishlistRepository.findByBuyer(buyer).orElseGet(() ->
            wishlistRepository.save(Wishlist.builder().buyer(buyer).build()));
    }

    @Override
    public WishlistResponse getWishlist(Long buyerId) { return toResponse(getOrCreate(buyerId)); }

    @Override
    public WishlistResponse addToWishlist(Long buyerId, Long productId) {
        Wishlist wishlist = getOrCreate(buyerId);
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new ResourceNotFoundException("Product", productId));
        if (!wishlist.getProducts().stream().anyMatch(p -> p.getId().equals(productId))) {
            wishlist.getProducts().add(product);
        }
        return toResponse(wishlistRepository.save(wishlist));
    }

    @Override
    public WishlistResponse removeFromWishlist(Long buyerId, Long productId) {
        Wishlist wishlist = getOrCreate(buyerId);
        wishlist.getProducts().removeIf(p -> p.getId().equals(productId));
        return toResponse(wishlistRepository.save(wishlist));
    }

    private WishlistResponse toResponse(Wishlist w) {
        return WishlistResponse.builder().id(w.getId())
            .products(w.getProducts().stream().map(productService::toResponse).collect(Collectors.toList()))
            .build();
    }
}
