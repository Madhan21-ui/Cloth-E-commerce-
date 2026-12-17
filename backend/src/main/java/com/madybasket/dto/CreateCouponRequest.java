
package com.madybasket.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Set;

public record CreateCouponRequest(

        @NotBlank(message = "Coupon code is required") String code,

        String description,

        @NotBlank(message = "Discount type is required") String discountType,

        @NotNull(message = "Discount value is required") @DecimalMin(value = "0.01", message = "Discount must be greater than zero") BigDecimal discountValue,

        BigDecimal minimumOrderAmount,

        BigDecimal maximumDiscountAmount,

        boolean firstOrderOnly,

        Integer usageLimit,

        @Positive(message = "Per-user usage limit must be positive") Integer perUserUsageLimit,

        LocalDateTime startDate,

        LocalDateTime expiryDate,

        Set<Long> productIds) {
}
