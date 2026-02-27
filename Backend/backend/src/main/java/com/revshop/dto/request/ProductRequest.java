package com.revshop.dto.request;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
@Data
public class ProductRequest {
    @NotBlank private String name;
    private String description;
    @NotNull @DecimalMin("0.01") private BigDecimal price;
    @NotNull @Min(0) private Integer stock;
    @Min(1) private Integer lowStockThreshold = 10;
    @NotNull private Long categoryId;
    private String imageUrl;
}
