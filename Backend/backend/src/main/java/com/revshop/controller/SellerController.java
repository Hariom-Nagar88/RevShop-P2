package com.revshop.controller;

import com.revshop.dto.request.*;
import com.revshop.dto.response.*;
import com.revshop.entity.User;
import com.revshop.exception.ResourceNotFoundException;
import com.revshop.repository.ProductRepository;
import com.revshop.repository.UserRepository;
import com.revshop.security.UserPrincipal;
import com.revshop.service.*;
import com.revshop.service.impl.ProductServiceImpl;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/seller")
@Tag(name = "Seller")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class SellerController {
    private final ProductService productService;
    private final ProductServiceImpl productServiceImpl;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderService orderService;
    private final NotificationService notificationService;
    private final SellerService sellerService;

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<?>> getMyProducts(@AuthenticationPrincipal UserPrincipal user) {
        User seller = userRepository.findById(user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("User", user.getId()));
        var prods = productRepository.findBySellerAndActiveTrue(seller).stream()
            .map(productServiceImpl::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(prods));
    }

    @PostMapping("/products")
    public ResponseEntity<ApiResponse<ProductResponse>> create(@AuthenticationPrincipal UserPrincipal user,
            @Valid @RequestBody ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Product created", productService.createProduct(request, user.getId())));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<ApiResponse<ProductResponse>> update(@AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Product updated", productService.updateProduct(id, request, user.getId())));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@AuthenticationPrincipal UserPrincipal user, @PathVariable Long id) {
        productService.deleteProduct(id, user.getId());
        return ResponseEntity.ok(ApiResponse.success("Product deleted", null));
    }

    @PostMapping("/products/upload-image")
    public ResponseEntity<ApiResponse<String>> uploadImage(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(ApiResponse.success("Uploaded", productService.uploadImage(file)));
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<?>> getOrders(@AuthenticationPrincipal UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(orderService.getSellerOrders(user.getId())));
    }

    @PatchMapping("/orders/{orderId}/status")
    public ResponseEntity<ApiResponse<OrderResponse>> updateStatus(@AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long orderId, @Valid @RequestBody OrderStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Status updated",
            orderService.updateOrderStatus(orderId, request.getStatus(), user.getId())));
    }

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<SalesAnalyticsResponse>> getAnalytics(@AuthenticationPrincipal UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(sellerService.getSalesAnalytics(user.getId())));
    }

    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<?>> getNotifications(@AuthenticationPrincipal UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(notificationService.getUserNotifications(user.getId())));
    }

    @GetMapping("/inventory/low-stock")
    public ResponseEntity<ApiResponse<?>> getLowStock(@AuthenticationPrincipal UserPrincipal user) {
        User seller = userRepository.findById(user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("User", user.getId()));
        var prods = productRepository.findBySellerAndActiveTrueAndStockLessThanEqual(seller, 10).stream()
            .map(productServiceImpl::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(prods));
    }
}
