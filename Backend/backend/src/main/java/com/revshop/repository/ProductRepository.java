package com.revshop.repository;
import com.revshop.entity.Product;
import com.revshop.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    Page<Product> findByActiveTrue(Pageable pageable);
    Page<Product> findByActiveTrueAndCategoryId(Long categoryId, Pageable pageable);
    @Query("SELECT p FROM Product p WHERE p.active = true AND (LOWER(p.name) LIKE LOWER(CONCAT('%',:kw,'%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%',:kw,'%')))")
    Page<Product> searchProducts(@Param("kw") String keyword, Pageable pageable);
    List<Product> findBySellerAndActiveTrueAndStockLessThanEqual(User seller, Integer threshold);
    List<Product> findBySellerAndActiveTrue(User seller);
    @Query("SELECT p.seller.id, COUNT(oi), SUM(oi.unitPrice * oi.quantity) FROM OrderItem oi JOIN oi.product p GROUP BY p.seller.id")
    List<Object[]> getSellerSalesData();
}
