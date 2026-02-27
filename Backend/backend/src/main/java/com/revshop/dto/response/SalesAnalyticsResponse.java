package com.revshop.dto.response;
import lombok.*;
import java.math.BigDecimal;
import java.util.List;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SalesAnalyticsResponse {
    private long totalOrders;
    private BigDecimal totalRevenue;
    private long totalProducts;
    private long lowStockProducts;
    private List<ProductResponse> topProducts;
}
