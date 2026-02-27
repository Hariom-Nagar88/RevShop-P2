package com.revshop.service;

import com.revshop.dto.request.ProductRequest;
import com.revshop.dto.response.ProductResponse;
import com.revshop.entity.*;
import com.revshop.enums.Role;
import com.revshop.exception.*;
import com.revshop.repository.*;
import com.revshop.service.impl.ProductServiceImpl;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.*;
import org.springframework.test.util.ReflectionTestUtils;
import java.math.BigDecimal;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {
    @Mock ProductRepository productRepository;
    @Mock CategoryRepository categoryRepository;
    @Mock UserRepository userRepository;
    @Mock ReviewRepository reviewRepository;
    @InjectMocks ProductServiceImpl productService;

    @BeforeEach
    void setup() { ReflectionTestUtils.setField(productService, "uploadDir", "./uploads"); }

    @Test
    void getProductById_Found() {
        Category cat = Category.builder().id(1L).name("Electronics").build();
        User seller = User.builder().id(1L).name("Seller").build();
        Product product = Product.builder().id(1L).name("Phone").price(new BigDecimal("999"))
            .stock(10).lowStockThreshold(5).active(true).category(cat).seller(seller).build();
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(reviewRepository.getAverageRating(1L)).thenReturn(4.5);
        when(reviewRepository.findByProductId(1L)).thenReturn(List.of());

        ProductResponse response = productService.getProductById(1L);
        assertNotNull(response);
        assertEquals("Phone", response.getName());
    }

    @Test
    void getProductById_NotFound_Throws() {
        when(productRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> productService.getProductById(99L));
    }

    @Test
    void createProduct_Success() {
        ProductRequest req = new ProductRequest();
        req.setName("Laptop"); req.setPrice(new BigDecimal("1500"));
        req.setStock(20); req.setCategoryId(1L); req.setLowStockThreshold(5);

        Category cat = Category.builder().id(1L).name("Electronics").build();
        User seller = User.builder().id(1L).name("Seller").role(Role.SELLER).build();
        Product saved = Product.builder().id(1L).name("Laptop").price(new BigDecimal("1500"))
            .stock(20).lowStockThreshold(5).category(cat).seller(seller).active(true).build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(seller));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(cat));
        when(productRepository.save(any())).thenReturn(saved);
        when(reviewRepository.getAverageRating(1L)).thenReturn(null);
        when(reviewRepository.findByProductId(1L)).thenReturn(List.of());

        ProductResponse response = productService.createProduct(req, 1L);
        assertNotNull(response);
        assertEquals("Laptop", response.getName());
    }

    @Test
    void deleteProduct_NotOwner_Throws() {
        User owner = User.builder().id(1L).build();
        Category cat = Category.builder().id(1L).name("Cat").build();
        Product product = Product.builder().id(1L).seller(owner).category(cat).active(true).build();
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        assertThrows(UnauthorizedException.class, () -> productService.deleteProduct(1L, 2L));
    }
}
