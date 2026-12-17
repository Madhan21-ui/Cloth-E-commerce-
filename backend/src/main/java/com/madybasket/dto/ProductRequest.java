
package com.madybasket.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

public record ProductRequest(

        @NotBlank(message = "Product name is required") @Size(max = 200, message = "Product name cannot exceed 200 characters") String name,

        @NotBlank(message = "Product slug is required") @Size(max = 220, message = "Product slug cannot exceed 220 characters") String slug,

        @NotBlank(message = "Product SKU is required") @Size(max = 100, message = "Product SKU cannot exceed 100 characters") String sku,

        @Size(max = 500, message = "Short description cannot exceed 500 characters") String shortDescription,

        String description,

        @NotNull(message = "Product price is required") @DecimalMin(value = "0.01", message = "Product price must be greater than zero") @Digits(integer = 10, fraction = 2) BigDecimal price,

        @DecimalMin(value = "0.00", message = "Compare-at price cannot be negative") @Digits(integer = 10, fraction = 2) BigDecimal compareAtPrice,

        @NotNull(message = "Stock quantity is required") @PositiveOrZero(message = "Stock quantity cannot be negative") Integer stockQuantity,

        @Size(max = 1000, message = "Image URL cannot exceed 1000 characters") String imageUrl,

        @Size(max = 20, message = "A product can have at most 20 images") List<@NotBlank(message = "Image URL cannot be blank") @Size(max = 1000, message = "Image URL cannot exceed 1000 characters") String> imageUrls,

        Boolean featured,

        @NotNull(message = "Category ID is required") @Positive(message = "Category ID must be positive") Long categoryId,

        List<@Valid ProductVariantRequest> variants,

        Boolean mixMatchEligible,

        String mixMatchGroup

) {
}
