package com.revshop.dto.response;
import lombok.*;
import java.util.List;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class WishlistResponse {
    private Long id;
    private List<ProductResponse> products;
}
