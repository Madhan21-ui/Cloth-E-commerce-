
package com.madybasket.dto;

import com.madybasket.entity.Product;
import com.madybasket.entity.ProductImage;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record ProductResponse(
                Long id,
                String name,
                String slug,
                String sku,
                String shortDescription,
                String description,
                BigDecimal price,
                BigDecimal compareAtPrice,
                Integer stockQuantity,
                String imageUrl,
                List<String> imageUrls,
                Boolean active,
                Boolean featured,
                Boolean mixMatchEligible,
                String mixMatchGroup,
                Long categoryId,
                String categoryName,
                LocalDateTime createdAt,
                LocalDateTime updatedAt,
                List<ProductVariantResponse> variants) {

        public static ProductResponse from(Product product) {

                List<ProductVariantResponse> variantResponses = product.getVariants() == null
                                ? List.of()
                                : product.getVariants().stream()
                                                .map(variant -> new ProductVariantResponse(
                                                                variant.getId(),
                                                                variant.getSize(),
                                                                variant.getStockQuantity()))
                                                .toList();

                List<String> productImageUrls = product.getImages() == null
                                ? List.of()
                                : product.getImages().stream()
                                                .map(ProductImage::getImageUrl)
                                                .toList();

                // Backward compatibility for existing products.
                if (productImageUrls.isEmpty()
                                && product.getImageUrl() != null
                                && !product.getImageUrl().isBlank()) {
                        productImageUrls = List.of(product.getImageUrl());
                }

                return new ProductResponse(
                                product.getId(),
                                product.getName(),
                                product.getSlug(),
                                product.getSku(),
                                product.getShortDescription(),
                                product.getDescription(),
                                product.getPrice(),
                                product.getCompareAtPrice(),
                                product.getStockQuantity(),
                                product.getImageUrl(),
                                productImageUrls,
                                product.getActive(),
                                product.getFeatured(),
                                product.getMixMatchEligible(),
                                product.getMixMatchGroup(),
                                product.getCategory().getId(),
                                product.getCategory().getName(),
                                product.getCreatedAt(),
                                product.getUpdatedAt(),
                                variantResponses);
        }
}
