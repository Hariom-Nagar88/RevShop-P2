package com.revshop.dto.response;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ProductResponse {
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private Integer stock;
    private Integer lowStockThreshold;
    private String imageUrl;
    private Boolean active;
    private Long categoryId;
    private String categoryName;
    private Long sellerId;
    private String sellerName;
    private Double averageRating;
    private int reviewCount;
    private LocalDateTime createdAt;
    private boolean lowStock;
}
