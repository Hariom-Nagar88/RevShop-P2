package com.revshop.service.impl;

import com.revshop.dto.request.ReviewRequest;
import com.revshop.dto.response.ReviewResponse;
import com.revshop.entity.*;
import com.revshop.exception.*;
import com.revshop.repository.*;
import com.revshop.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {
    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Override
    public ReviewResponse addReview(Long buyerId, ReviewRequest request) {
        if (reviewRepository.existsByProductIdAndBuyerId(request.getProductId(), buyerId)) {
            throw new BadRequestException("You have already reviewed this product");
        }
        Product product = productRepository.findById(request.getProductId())
            .orElseThrow(() -> new ResourceNotFoundException("Product", request.getProductId()));
        User buyer = userRepository.findById(buyerId).orElseThrow();
        Review review = Review.builder()
            .product(product).buyer(buyer).rating(request.getRating()).comment(request.getComment())
            .build();
        return toResponse(reviewRepository.save(review));
    }

    @Override
    public List<ReviewResponse> getProductReviews(Long productId) {
        return reviewRepository.findByProductId(productId).stream()
            .map(this::toResponse).collect(Collectors.toList());
    }

    private ReviewResponse toResponse(Review r) {
        return ReviewResponse.builder()
            .id(r.getId()).productId(r.getProduct().getId())
            .buyerName(r.getBuyer().getName()).rating(r.getRating())
            .comment(r.getComment()).createdAt(r.getCreatedAt())
            .build();
    }
}
