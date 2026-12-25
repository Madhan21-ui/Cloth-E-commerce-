package com.madybasket.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record InventoryAdjustmentRequest(

                @NotNull Long productId,

                // Null for products without size variants.
                Long variantId,

                @NotNull Integer quantityChange,

                @NotBlank String reason) {
}