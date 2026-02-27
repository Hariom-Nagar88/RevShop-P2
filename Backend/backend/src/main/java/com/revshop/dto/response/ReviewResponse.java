package com.revshop.dto.response;
import lombok.*;
import java.time.LocalDateTime;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ReviewResponse {
    private Long id;
    private Long productId;
    private String buyerName;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
}
