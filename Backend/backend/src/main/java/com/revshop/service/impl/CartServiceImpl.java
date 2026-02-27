package com.revshop.service.impl;

import com.revshop.dto.request.CartItemRequest;
import com.revshop.dto.response.*;
import com.revshop.entity.*;
import com.revshop.exception.*;
import com.revshop.repository.*;
import com.revshop.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    private Cart getOrCreateCart(Long buyerId) {
        User buyer = userRepository.findById(buyerId).orElseThrow();
        return cartRepository.findByBuyer(buyer).orElseGet(() -> {
            Cart cart = Cart.builder().buyer(buyer).build();
            return cartRepository.save(cart);
        });
    }

    @Override
    public CartResponse getCart(Long buyerId) {
        return toResponse(getOrCreateCart(buyerId));
    }

    @Override
    public CartResponse addToCart(Long buyerId, CartItemRequest request) {
        Cart cart = getOrCreateCart(buyerId);
        Product product = productRepository.findById(request.getProductId())
            .orElseThrow(() -> new ResourceNotFoundException("Product", request.getProductId()));
        if (product.getStock() < request.getQuantity()) {
            throw new BadRequestException("Insufficient stock");
        }
        cart.getItems().stream()
            .filter(i -> i.getProduct().getId().equals(request.getProductId()))
            .findFirst()
            .ifPresentOrElse(
                item -> item.setQuantity(item.getQuantity() + request.getQuantity()),
                () -> cart.getItems().add(CartItem.builder().cart(cart).product(product).quantity(request.getQuantity()).build())
            );
        return toResponse(cartRepository.save(cart));
    }

    @Override
    public CartResponse updateCartItem(Long buyerId, Long itemId, Integer quantity) {
        Cart cart = getOrCreateCart(buyerId);
        CartItem item = cart.getItems().stream()
            .filter(i -> i.getId().equals(itemId))
            .findFirst().orElseThrow(() -> new ResourceNotFoundException("Cart item", itemId));
        if (quantity <= 0) {
            cart.getItems().remove(item);
        } else {
            if (item.getProduct().getStock() < quantity) throw new BadRequestException("Insufficient stock");
            item.setQuantity(quantity);
        }
        return toResponse(cartRepository.save(cart));
    }

    @Override
    public CartResponse removeFromCart(Long buyerId, Long itemId) {
        Cart cart = getOrCreateCart(buyerId);
        cart.getItems().removeIf(i -> i.getId().equals(itemId));
        return toResponse(cartRepository.save(cart));
    }

    @Override
    public void clearCart(Long buyerId) {
        Cart cart = getOrCreateCart(buyerId);
        cart.getItems().clear();
        cartRepository.save(cart);
    }

    private CartResponse toResponse(Cart cart) {
        var items = cart.getItems().stream().map(i -> CartItemResponse.builder()
            .id(i.getId()).productId(i.getProduct().getId())
            .productName(i.getProduct().getName()).productImageUrl(i.getProduct().getImageUrl())
            .unitPrice(i.getProduct().getPrice()).quantity(i.getQuantity())
            .subtotal(i.getProduct().getPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
            .build()).collect(Collectors.toList());
        BigDecimal total = items.stream().map(CartItemResponse::getSubtotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        return CartResponse.builder().id(cart.getId()).items(items)
            .totalAmount(total).totalItems(items.size()).build();
    }
}
