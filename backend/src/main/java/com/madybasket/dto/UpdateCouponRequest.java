
package com.madybasket.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Set;

public record UpdateCouponRequest(

        String code,

        String description,

        String discountType,

        BigDecimal discountValue,

        BigDecimal minimumOrderAmount,

        BigDecimal maximumDiscountAmount,

        Boolean firstOrderOnly,

        Integer usageLimit,

        Integer perUserUsageLimit,

        LocalDateTime startDate,

        LocalDateTime expiryDate,

        Set<Long> productIds,

        Boolean active) {
}
