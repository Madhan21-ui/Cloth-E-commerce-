
package com.madybasket.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record ProductVariantRequest(

        @NotBlank(message = "Size is required") @Size(max = 30, message = "Size cannot exceed 30 characters") String size,

        @NotNull(message = "Size stock quantity is required") @PositiveOrZero(message = "Stock cannot be negative") Integer stockQuantity

) {
}
