package com.revshop.service;
import com.revshop.dto.request.ProductRequest;
import com.revshop.dto.response.*;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;
public interface ProductService {
    PageResponse<ProductResponse> getAllProducts(Pageable pageable);
    PageResponse<ProductResponse> searchProducts(String keyword, Pageable pageable);
    PageResponse<ProductResponse> getProductsByCategory(Long categoryId, Pageable pageable);
    ProductResponse getProductById(Long id);
    ProductResponse createProduct(ProductRequest request, Long sellerId);
    ProductResponse updateProduct(Long id, ProductRequest request, Long sellerId);
    void deleteProduct(Long id, Long sellerId);
    String uploadImage(MultipartFile file);
}
