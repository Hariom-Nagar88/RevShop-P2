package com.revshop.service;
import com.revshop.dto.request.*;
import com.revshop.dto.response.OrderResponse;
import com.revshop.enums.OrderStatus;
import java.util.List;
public interface OrderService {
    OrderResponse placeOrder(Long buyerId, CheckoutRequest request);
    List<OrderResponse> getBuyerOrders(Long buyerId);
    OrderResponse getOrderById(Long orderId, Long userId);
    List<OrderResponse> getSellerOrders(Long sellerId);
    OrderResponse updateOrderStatus(Long orderId, OrderStatus status, Long sellerId);
}
