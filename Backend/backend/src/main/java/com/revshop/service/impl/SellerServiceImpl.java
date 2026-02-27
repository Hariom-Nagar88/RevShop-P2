package com.revshop.service.impl;

import com.revshop.dto.response.*;
import com.revshop.entity.*;
import com.revshop.enums.OrderStatus;
import com.revshop.repository.*;
import com.revshop.service.SellerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SellerServiceImpl implements SellerService {
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductServiceImpl productService;

    @Override
    public SalesAnalyticsResponse getSalesAnalytics(Long sellerId) {
        User seller = userRepository.findById(sellerId).orElseThrow();
        List<Order> orders = orderRepository.findOrdersBySeller(seller);
        List<Product> products = productRepository.findBySellerAndActiveTrue(seller);
        List<Product> lowStock = productRepository.findBySellerAndActiveTrueAndStockLessThanEqual(seller, 10);

        BigDecimal revenue = orders.stream()
            .filter(o -> o.getStatus() != com.revshop.enums.OrderStatus.CANCELLED)
            .flatMap(o -> o.getItems().stream())
            .filter(i -> i.getProduct().getSeller().getId().equals(sellerId))
            .map(i -> i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<ProductResponse> topProducts = products.stream()
            .sorted((a, b) -> Integer.compare(b.getStock(), a.getStock()))
            .limit(5)
            .map(productService::toResponse)
            .collect(Collectors.toList());

        return SalesAnalyticsResponse.builder()
            .totalOrders(orders.size()).totalRevenue(revenue)
            .totalProducts(products.size()).lowStockProducts(lowStock.size())
            .topProducts(topProducts)
            .build();
    }
}
