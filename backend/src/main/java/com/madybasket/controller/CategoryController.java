package com.madybasket.controller;

import com.madybasket.dto.CategoryRequest;
import com.madybasket.dto.CategoryResponse;
import com.madybasket.entity.Category;
import com.madybasket.service.CategoryService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @PostMapping
    public ResponseEntity<CategoryResponse> createCategory(
            @Valid @RequestBody CategoryRequest request) {

        Category category = new Category();
        category.setName(request.name());
        category.setSlug(request.slug());
        category.setDescription(request.description());
        category.setImageUrl(request.imageUrl());
        category.setDepartment(request.department());
        category.setMenuGroup(request.menuGroup());

        Category savedCategory = categoryService.createCategory(category);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(CategoryResponse.from(savedCategory));
    }

    @GetMapping
    public ResponseEntity<List<CategoryResponse>> getAllCategories(
            @RequestParam(required = false) String department) {

        List<Category> categoryList;

        if (department == null || department.isBlank()) {
            categoryList = categoryService.getAllCategories();
        } else {
            categoryList = categoryService.getCategoriesByDepartment(department);
        }

        List<CategoryResponse> categories = categoryList.stream()
                .map(CategoryResponse::from)
                .toList();

        return ResponseEntity.ok(categories);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CategoryResponse> getCategoryById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                CategoryResponse.from(categoryService.getCategoryById(id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CategoryResponse> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request) {

        Category category = new Category();
        category.setName(request.name());
        category.setSlug(request.slug());
        category.setDescription(request.description());
        category.setImageUrl(request.imageUrl());
        category.setDepartment(request.department());
        category.setMenuGroup(request.menuGroup());

        Category updatedCategory = categoryService.updateCategory(id, category);

        return ResponseEntity.ok(CategoryResponse.from(updatedCategory));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        categoryService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }
}