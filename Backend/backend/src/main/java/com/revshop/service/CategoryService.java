package com.revshop.service;
import com.revshop.dto.response.CategoryResponse;
import java.util.List;
public interface CategoryService {
    List<CategoryResponse> getAllCategories();
    CategoryResponse getCategoryById(Long id);
}
