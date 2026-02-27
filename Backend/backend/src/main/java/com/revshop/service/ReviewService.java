package com.revshop.service;
import com.revshop.dto.request.ReviewRequest;
import com.revshop.dto.response.ReviewResponse;
import java.util.List;
public interface ReviewService {
    ReviewResponse addReview(Long buyerId, ReviewRequest request);
    List<ReviewResponse> getProductReviews(Long productId);
}
