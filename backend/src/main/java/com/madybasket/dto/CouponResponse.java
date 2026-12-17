
package com.madybasket.dto;

import java.math.BigDecimal;
import java.util.Set;

public record CouponResponse(
                Long id,
                String code,
                String description,
                String discountType,
                BigDecimal discountValue,
                BigDecimal minimumOrderAmount,
                BigDecimal maximumDiscountAmount,
                boolean firstOrderOnly,
                BigDecimal eligibleAmount,
                BigDecimal discountAmount,
                boolean eligible,
                String message,
                Set<Long> productIds) {
}
