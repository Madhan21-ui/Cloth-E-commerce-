package com.madybasket.dto;

import com.madybasket.entity.Category;
import java.time.LocalDateTime;

public record CategoryResponse(
        Long id,
        String name,
        String slug,
        String description,
        String imageUrl,
        String department,
        String menuGroup,
        Boolean active,
        LocalDateTime createdAt,
        LocalDateTime updatedAt) {

    public static CategoryResponse from(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getDescription(),
                category.getImageUrl(),
                category.getDepartment(),
                category.getMenuGroup(),
                category.getActive(),
                category.getCreatedAt(),
                category.getUpdatedAt());
    }
}