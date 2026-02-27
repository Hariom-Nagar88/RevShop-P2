package com.revshop.service.impl;

import com.revshop.dto.response.CategoryResponse;
import com.revshop.entity.Category;
import com.revshop.exception.ResourceNotFoundException;
import com.revshop.repository.CategoryRepository;
import com.revshop.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {
    private final CategoryRepository categoryRepository;

    @Override
    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAll().stream()
            .map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public CategoryResponse getCategoryById(Long id) {
        return toResponse(categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Category", id)));
    }

    private CategoryResponse toResponse(Category c) {
        return CategoryResponse.builder()
            .id(c.getId()).name(c.getName()).description(c.getDescription())
            .imageUrl(c.getImageUrl())
            .productCount(c.getProducts() != null ? c.getProducts().size() : 0)
            .build();
    }
}
