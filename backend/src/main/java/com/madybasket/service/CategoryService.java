
package com.madybasket.service;

import com.madybasket.entity.Category;
import com.madybasket.repository.CategoryRepository;
import com.madybasket.exception.DuplicateResourceException;
import com.madybasket.exception.ResourceNotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    // Create category
    public Category createCategory(Category category) {

        if (category.getDepartment() == null
                || category.getDepartment().isBlank()) {
            throw new IllegalArgumentException(
                    "Department is required");
        }

        if (categoryRepository
                .existsByNameIgnoreCaseAndDepartmentIgnoreCase(
                        category.getName(), category.getDepartment())) {
            throw new DuplicateResourceException(
                    "Category name already exists in this department");
        }

        if (categoryRepository
                .existsBySlugIgnoreCaseAndDepartmentIgnoreCase(
                        category.getSlug(), category.getDepartment())) {
            throw new DuplicateResourceException(
                    "Category slug already exists in this department");
        }

        category.setActive(true);

        return categoryRepository.save(category);
    }

    // Get all active categories
    @Transactional(readOnly = true)
    public List<Category> getAllCategories() {
        return categoryRepository.findByActiveTrue();
    }

    // Get active categories by department
    @Transactional(readOnly = true)
    public List<Category> getCategoriesByDepartment(String department) {
        return categoryRepository
                .findByActiveTrueAndDepartmentIgnoreCaseOrderByMenuGroupAscNameAsc(
                        department);
    }

    // Get category by ID
    @Transactional(readOnly = true)
    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .filter(category -> Boolean.TRUE.equals(category.getActive()))
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Category not found: " + id));
    }

    // Update category
    public Category updateCategory(Long id, Category updatedCategory) {

        Category existingCategory = getCategoryById(id);

        if (updatedCategory.getDepartment() == null
                || updatedCategory.getDepartment().isBlank()) {
            throw new IllegalArgumentException(
                    "Department is required");
        }

        boolean nameChanged = !existingCategory.getName()
                .equalsIgnoreCase(updatedCategory.getName())
                || !existingCategory.getDepartment()
                        .equalsIgnoreCase(updatedCategory.getDepartment());

        boolean slugChanged = !existingCategory.getSlug()
                .equalsIgnoreCase(updatedCategory.getSlug())
                || !existingCategory.getDepartment()
                        .equalsIgnoreCase(updatedCategory.getDepartment());

        if (nameChanged && categoryRepository
                .existsByNameIgnoreCaseAndDepartmentIgnoreCase(
                        updatedCategory.getName(),
                        updatedCategory.getDepartment())) {
            throw new DuplicateResourceException(
                    "Category name already exists in this department");
        }

        if (slugChanged && categoryRepository
                .existsBySlugIgnoreCaseAndDepartmentIgnoreCase(
                        updatedCategory.getSlug(),
                        updatedCategory.getDepartment())) {
            throw new DuplicateResourceException(
                    "Category slug already exists in this department");
        }

        existingCategory.setName(updatedCategory.getName());
        existingCategory.setSlug(updatedCategory.getSlug());
        existingCategory.setDescription(updatedCategory.getDescription());
        existingCategory.setImageUrl(updatedCategory.getImageUrl());
        existingCategory.setDepartment(updatedCategory.getDepartment());
        existingCategory.setMenuGroup(updatedCategory.getMenuGroup());

        return categoryRepository.save(existingCategory);
    }

    // Soft delete category
    public void deleteCategory(Long id) {

        Category category = getCategoryById(id);

        category.setActive(false);

        categoryRepository.save(category);
    }
}
