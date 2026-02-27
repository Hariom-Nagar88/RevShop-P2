package com.revshop.service.impl;

import com.revshop.dto.request.ProductRequest;
import com.revshop.dto.response.*;
import com.revshop.entity.*;
import com.revshop.exception.*;
import com.revshop.repository.*;
import com.revshop.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final ReviewRepository reviewRepository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    @Override
    public PageResponse<ProductResponse> getAllProducts(Pageable pageable) {
        Page<Product> page = productRepository.findByActiveTrue(pageable);
        return toPageResponse(page);
    }

    @Override
    public PageResponse<ProductResponse> searchProducts(String keyword, Pageable pageable) {
        Page<Product> page = productRepository.searchProducts(keyword, pageable);
        return toPageResponse(page);
    }

    @Override
    public PageResponse<ProductResponse> getProductsByCategory(Long categoryId, Pageable pageable) {
        Page<Product> page = productRepository.findByActiveTrueAndCategoryId(categoryId, pageable);
        return toPageResponse(page);
    }

    @Override
    public ProductResponse getProductById(Long id) {
        Product p = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product", id));
        return toResponse(p);
    }

    @Override
    public ProductResponse createProduct(ProductRequest request, Long sellerId) {
        User seller = userRepository.findById(sellerId).orElseThrow();
        Category category = categoryRepository.findById(request.getCategoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Category", request.getCategoryId()));
        Product product = Product.builder()
            .name(request.getName()).description(request.getDescription())
            .price(request.getPrice()).stock(request.getStock())
            .lowStockThreshold(request.getLowStockThreshold())
            .imageUrl(request.getImageUrl()).category(category).seller(seller).active(true)
            .build();
        return toResponse(productRepository.save(product));
    }

    @Override
    public ProductResponse updateProduct(Long id, ProductRequest request, Long sellerId) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product", id));
        if (!product.getSeller().getId().equals(sellerId)) {
            throw new UnauthorizedException("Not authorized to update this product");
        }
        Category category = categoryRepository.findById(request.getCategoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Category", request.getCategoryId()));
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setStock(request.getStock());
        product.setLowStockThreshold(request.getLowStockThreshold());
        if (request.getImageUrl() != null) product.setImageUrl(request.getImageUrl());
        product.setCategory(category);
        return toResponse(productRepository.save(product));
    }

    @Override
    public void deleteProduct(Long id, Long sellerId) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product", id));
        if (!product.getSeller().getId().equals(sellerId)) {
            throw new UnauthorizedException("Not authorized to delete this product");
        }
        product.setActive(false);
        productRepository.save(product);
    }

    @Override
    public String uploadImage(MultipartFile file) {
        try {
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) Files.createDirectories(uploadPath);
            String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Files.copy(file.getInputStream(), uploadPath.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
            return "/api/uploads/" + filename;
        } catch (IOException e) {
            throw new BadRequestException("Failed to upload image: " + e.getMessage());
        }
    }

    private PageResponse<ProductResponse> toPageResponse(Page<Product> page) {
        return PageResponse.<ProductResponse>builder()
            .content(page.getContent().stream().map(this::toResponse).collect(Collectors.toList()))
            .pageNumber(page.getNumber()).pageSize(page.getSize())
            .totalElements(page.getTotalElements()).totalPages(page.getTotalPages())
            .last(page.isLast()).build();
    }

    public ProductResponse toResponse(Product p) {
        Double avgRating = reviewRepository.getAverageRating(p.getId());
        int reviewCount = reviewRepository.findByProductId(p.getId()).size();
        return ProductResponse.builder()
            .id(p.getId()).name(p.getName()).description(p.getDescription())
            .price(p.getPrice()).stock(p.getStock()).lowStockThreshold(p.getLowStockThreshold())
            .imageUrl(p.getImageUrl()).active(p.getActive())
            .categoryId(p.getCategory().getId()).categoryName(p.getCategory().getName())
            .sellerId(p.getSeller().getId()).sellerName(p.getSeller().getName())
            .averageRating(avgRating).reviewCount(reviewCount).createdAt(p.getCreatedAt())
            .lowStock(p.getStock() <= p.getLowStockThreshold())
            .build();
    }
}
