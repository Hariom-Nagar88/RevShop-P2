package com.revshop.service.impl;

import com.revshop.dto.request.CheckoutRequest;
import com.revshop.dto.response.*;
import com.revshop.entity.*;
import com.revshop.enums.OrderStatus;
import com.revshop.exception.*;
import com.revshop.repository.*;
import com.revshop.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {
    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public OrderResponse placeOrder(Long buyerId, CheckoutRequest request) {
        User buyer = userRepository.findById(buyerId).orElseThrow();
        Cart cart = cartRepository.findByBuyer(buyer)
            .orElseThrow(() -> new BadRequestException("Cart is empty"));
        if (cart.getItems().isEmpty()) throw new BadRequestException("Cart is empty");

        List<OrderItem> orderItems = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();
            if (product.getStock() < cartItem.getQuantity()) {
                throw new BadRequestException("Insufficient stock for: " + product.getName());
            }
            product.setStock(product.getStock() - cartItem.getQuantity());
            productRepository.save(product);
            BigDecimal subtotal = product.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            total = total.add(subtotal);
            orderItems.add(OrderItem.builder()
                .product(product).quantity(cartItem.getQuantity()).unitPrice(product.getPrice())
                .build());
        }

        Order order = Order.builder()
            .buyer(buyer).totalAmount(total).status(OrderStatus.PLACED)
            .paymentMethod(request.getPaymentMethod())
            .shippingAddress(request.getShippingAddress())
            .billingAddress(request.getBillingAddress())
            .build();
        order = orderRepository.save(order);

        for (OrderItem item : orderItems) { item.setOrder(order); }
        order.setItems(orderItems);
        order = orderRepository.save(order);

        cart.getItems().clear();
        cartRepository.save(cart);

        notificationService.createNotification(buyerId, "Your order #" + order.getId() + " has been placed successfully!");
        // Notify sellers
        Order finalOrder = order;
        order.getItems().forEach(item -> {
            Long sellerId = item.getProduct().getSeller().getId();
            notificationService.createNotification(sellerId, "New order #" + finalOrder.getId() + " received for " + item.getProduct().getName());
        });

        return toResponse(order);
    }

    @Override
    public List<OrderResponse> getBuyerOrders(Long buyerId) {
        User buyer = userRepository.findById(buyerId).orElseThrow();
        return orderRepository.findByBuyerOrderByCreatedAtDesc(buyer).stream()
            .map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public OrderResponse getOrderById(Long orderId, Long userId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));
        if (!order.getBuyer().getId().equals(userId)) {
            boolean isSeller = order.getItems().stream()
                .anyMatch(i -> i.getProduct().getSeller().getId().equals(userId));
            if (!isSeller) throw new UnauthorizedException("Access denied");
        }
        return toResponse(order);
    }

    @Override
    public List<OrderResponse> getSellerOrders(Long sellerId) {
        User seller = userRepository.findById(sellerId).orElseThrow();
        return orderRepository.findOrdersBySeller(seller).stream()
            .map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatus status, Long sellerId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));
        boolean isSeller = order.getItems().stream()
            .anyMatch(i -> i.getProduct().getSeller().getId().equals(sellerId));
        if (!isSeller) throw new UnauthorizedException("Not your order");
        order.setStatus(status);
        order.setUpdatedAt(LocalDateTime.now());
        order = orderRepository.save(order);
        notificationService.createNotification(order.getBuyer().getId(),
            "Your order #" + orderId + " status updated to: " + status.name());
        return toResponse(order);
    }

    private OrderResponse toResponse(Order o) {
        List<OrderItemResponse> items = o.getItems() == null ? List.of() :
            o.getItems().stream().map(i -> OrderItemResponse.builder()
                .id(i.getId()).productId(i.getProduct().getId())
                .productName(i.getProduct().getName()).productImageUrl(i.getProduct().getImageUrl())
                .quantity(i.getQuantity()).unitPrice(i.getUnitPrice())
                .subtotal(i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                .build()).collect(Collectors.toList());
        return OrderResponse.builder()
            .id(o.getId()).totalAmount(o.getTotalAmount()).status(o.getStatus())
            .paymentMethod(o.getPaymentMethod()).shippingAddress(o.getShippingAddress())
            .billingAddress(o.getBillingAddress()).createdAt(o.getCreatedAt()).updatedAt(o.getUpdatedAt())
            .items(items).buyerName(o.getBuyer().getName()).buyerEmail(o.getBuyer().getEmail())
            .build();
    }
}
