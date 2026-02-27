package com.revshop;

import com.revshop.entity.*;
import com.revshop.enums.Role;
import com.revshop.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.math.BigDecimal;
import java.util.*;

@SpringBootApplication
@RequiredArgsConstructor
public class RevShopApplication {
    public static void main(String[] args) {
        SpringApplication.run(RevShopApplication.class, args);
    }

    @Bean
    CommandLineRunner seedData(
            UserRepository userRepo,
            CategoryRepository categoryRepo,
            ProductRepository productRepo,
            PasswordEncoder encoder) {
        return args -> {
            if (categoryRepo.count() > 0) return; // Already seeded

            // Categories
            List<Category> categories = categoryRepo.saveAll(List.of(
                Category.builder().name("Electronics").description("Phones, Laptops, Gadgets").imageUrl("https://picsum.photos/seed/electronics/300/200").build(),
                Category.builder().name("Clothing").description("Men and Women Fashion").imageUrl("https://picsum.photos/seed/clothing/300/200").build(),
                Category.builder().name("Books").description("Fiction, Non-fiction, Education").imageUrl("https://picsum.photos/seed/books/300/200").build(),
                Category.builder().name("Home & Kitchen").description("Furniture and Appliances").imageUrl("https://picsum.photos/seed/kitchen/300/200").build(),
                Category.builder().name("Sports").description("Fitness and Outdoor").imageUrl("https://picsum.photos/seed/sports/300/200").build()
            ));

            // Seller
            User seller = userRepo.save(User.builder()
                .name("Tech Seller").email("seller@revshop.com")
                .password(encoder.encode("seller123")).mobile("9876543210")
                .businessName("TechZone Pvt Ltd").role(Role.SELLER).build());

            // Buyer
            userRepo.save(User.builder()
                .name("John Buyer").email("buyer@revshop.com")
                .password(encoder.encode("buyer123")).mobile("9876543211")
                .role(Role.BUYER).build());

            // Products
            Category electronics = categories.get(0);
            Category clothing = categories.get(1);
            Category books = categories.get(2);

            productRepo.saveAll(List.of(
                Product.builder().name("iPhone 15 Pro").description("Latest Apple smartphone with A17 chip and ProRes video").price(new BigDecimal("1299.99")).stock(50).lowStockThreshold(5).imageUrl("https://picsum.photos/seed/iphone/400/300").category(electronics).seller(seller).active(true).build(),
                Product.builder().name("Samsung Galaxy S24").description("Samsung flagship with Galaxy AI features").price(new BigDecimal("999.99")).stock(75).lowStockThreshold(10).imageUrl("https://picsum.photos/seed/samsung/400/300").category(electronics).seller(seller).active(true).build(),
                Product.builder().name("MacBook Pro 14\"").description("Apple M3 chip, 16GB RAM, 512GB SSD").price(new BigDecimal("1999.99")).stock(30).lowStockThreshold(5).imageUrl("https://picsum.photos/seed/macbook/400/300").category(electronics).seller(seller).active(true).build(),
                Product.builder().name("Sony WH-1000XM5").description("Industry leading noise cancelling headphones").price(new BigDecimal("349.99")).stock(100).lowStockThreshold(15).imageUrl("https://picsum.photos/seed/headphones/400/300").category(electronics).seller(seller).active(true).build(),
                Product.builder().name("Nike Air Max 270").description("Comfortable running shoes with Air cushioning").price(new BigDecimal("129.99")).stock(200).lowStockThreshold(20).imageUrl("https://picsum.photos/seed/nike/400/300").category(clothing).seller(seller).active(true).build(),
                Product.builder().name("Levi's 501 Jeans").description("Classic straight fit jeans").price(new BigDecimal("79.99")).stock(150).lowStockThreshold(25).imageUrl("https://picsum.photos/seed/jeans/400/300").category(clothing).seller(seller).active(true).build(),
                Product.builder().name("Clean Code").description("A handbook of agile software craftsmanship by Robert Martin").price(new BigDecimal("45.99")).stock(80).lowStockThreshold(10).imageUrl("https://picsum.photos/seed/cleancode/400/300").category(books).seller(seller).active(true).build(),
                Product.builder().name("The Pragmatic Programmer").description("Your journey to mastery in software development").price(new BigDecimal("49.99")).stock(60).lowStockThreshold(10).imageUrl("https://picsum.photos/seed/pragmatic/400/300").category(books).seller(seller).active(true).build(),
                Product.builder().name("iPad Air").description("Powerful, colorful and capable Apple tablet").price(new BigDecimal("749.99")).stock(3).lowStockThreshold(5).imageUrl("https://picsum.photos/seed/ipad/400/300").category(electronics).seller(seller).active(true).build()
            ));

            System.out.println("✅ Seed data loaded successfully!");
            System.out.println("   Buyer: buyer@revshop.com / buyer123");
            System.out.println("   Seller: seller@revshop.com / seller123");
        };
    }
}
