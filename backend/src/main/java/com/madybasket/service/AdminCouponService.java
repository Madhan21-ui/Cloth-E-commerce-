
package com.madybasket.service;

import com.madybasket.dto.CreateCouponRequest;
import com.madybasket.dto.UpdateCouponRequest;
import com.madybasket.entity.Coupon;
import com.madybasket.entity.Product;
import com.madybasket.repository.CouponRepository;
import com.madybasket.repository.ProductRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class AdminCouponService {

    private final CouponRepository couponRepository;
    private final ProductRepository productRepository;

    public AdminCouponService(
            CouponRepository couponRepository,
            ProductRepository productRepository) {
        this.couponRepository = couponRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<Coupon> getAllCoupons() {
        return couponRepository.findAll();
    }

    @Transactional
    public Coupon createCoupon(CreateCouponRequest request) {

        String code = normalizeCode(request.code());

        if (couponRepository.existsByCodeIgnoreCase(code)) {
            throw new IllegalArgumentException(
                    "Coupon code already exists");
        }

        validateCouponDetails(
                request.discountType(),
                request.discountValue(),
                request.minimumOrderAmount(),
                request.maximumDiscountAmount(),
                request.usageLimit(),
                request.perUserUsageLimit(),
                request.startDate(),
                request.expiryDate(),
                request.firstOrderOnly(),
                request.productIds());

        Coupon coupon = new Coupon();

        coupon.setCode(code);
        coupon.setDescription(request.description());
        coupon.setDiscountType(
                normalizeDiscountType(request.discountType()));
        coupon.setDiscountValue(request.discountValue());
        coupon.setMinimumOrderAmount(request.minimumOrderAmount());
        coupon.setMaximumDiscountAmount(request.maximumDiscountAmount());
        coupon.setFirstOrderOnly(request.firstOrderOnly());
        coupon.setUsageLimit(request.usageLimit());
        coupon.setPerUserUsageLimit(
                request.perUserUsageLimit() == null
                        ? 1
                        : request.perUserUsageLimit());
        coupon.setStartDate(request.startDate());
        coupon.setExpiryDate(request.expiryDate());
        coupon.setProductIds(
                validateAndGetProductIds(
                        request.productIds(),
                        request.firstOrderOnly()));
        coupon.setActive(true);
        coupon.setUsageCount(0);

        return couponRepository.save(coupon);
    }

    @Transactional
    public Coupon updateCoupon(Long couponId, UpdateCouponRequest request) {

        Coupon coupon = couponRepository.findById(couponId)
                .orElseThrow(() -> new IllegalArgumentException("Coupon not found"));

        if (request.code() != null && !request.code().isBlank()) {

            String newCode = normalizeCode(request.code());

            couponRepository.findByCodeIgnoreCase(newCode)
                    .filter(existing -> !existing.getId().equals(couponId))
                    .ifPresent(existing -> {
                        throw new IllegalArgumentException(
                                "Another coupon already uses this code");
                    });

            coupon.setCode(newCode);
        }

        if (request.discountType() != null) {
            coupon.setDiscountType(
                    normalizeDiscountType(request.discountType()));
        }

        if (request.discountValue() != null) {
            coupon.setDiscountValue(request.discountValue());
        }

        if (request.description() != null) {
            coupon.setDescription(request.description());
        }

        if (request.minimumOrderAmount() != null) {
            coupon.setMinimumOrderAmount(request.minimumOrderAmount());
        }

        if (request.maximumDiscountAmount() != null) {
            coupon.setMaximumDiscountAmount(
                    request.maximumDiscountAmount());
        }

        if (request.firstOrderOnly() != null) {
            coupon.setFirstOrderOnly(request.firstOrderOnly());
        }

        if (request.usageLimit() != null) {
            coupon.setUsageLimit(request.usageLimit());
        }

        if (request.perUserUsageLimit() != null) {
            coupon.setPerUserUsageLimit(request.perUserUsageLimit());
        }

        if (request.startDate() != null) {
            coupon.setStartDate(request.startDate());
        }

        if (request.expiryDate() != null) {
            coupon.setExpiryDate(request.expiryDate());
        }

        if (request.productIds() != null) {
            coupon.setProductIds(
                    validateAndGetProductIds(
                            request.productIds(),
                            Boolean.TRUE.equals(coupon.isFirstOrderOnly())));
        }

        if (request.active() != null) {
            coupon.setActive(request.active());
        }

        validateCouponDetails(
                coupon.getDiscountType(),
                coupon.getDiscountValue(),
                coupon.getMinimumOrderAmount(),
                coupon.getMaximumDiscountAmount(),
                coupon.getUsageLimit(),
                coupon.getPerUserUsageLimit(),
                coupon.getStartDate(),
                coupon.getExpiryDate(),
                coupon.isFirstOrderOnly(),
                coupon.getProductIds());

        return couponRepository.save(coupon);
    }

    @Transactional
    public Coupon deactivateCoupon(Long couponId) {

        Coupon coupon = couponRepository.findById(couponId)
                .orElseThrow(() -> new IllegalArgumentException("Coupon not found"));

        coupon.setActive(false);

        return couponRepository.save(coupon);
    }

    @Transactional
    public void deleteCoupon(Long couponId) {
        // Safe deletion: retain coupon history and usage records.
        deactivateCoupon(couponId);
    }

    private Set<Long> validateAndGetProductIds(
            Set<Long> productIds,
            boolean firstOrderOnly) {

        if (firstOrderOnly) {
            return new HashSet<>();
        }

        if (productIds == null || productIds.isEmpty()) {
            throw new IllegalArgumentException(
                    "Select at least one product for this coupon");
        }

        List<Product> products = productRepository.findAllById(productIds);

        if (products.size() != productIds.size()) {
            throw new IllegalArgumentException(
                    "One or more selected products do not exist");
        }

        return new HashSet<>(productIds);
    }

    private void validateCouponDetails(
            String discountType,
            BigDecimal discountValue,
            BigDecimal minimumOrderAmount,
            BigDecimal maximumDiscountAmount,
            Integer usageLimit,
            Integer perUserUsageLimit,
            java.time.LocalDateTime startDate,
            java.time.LocalDateTime expiryDate,
            boolean firstOrderOnly,
            Set<Long> productIds) {

        String type = normalizeDiscountType(discountType);

        if (discountValue == null
                || discountValue.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Discount value must be greater than zero");
        }

        if ("PERCENTAGE".equals(type)
                && discountValue.compareTo(new BigDecimal("100")) > 0) {
            throw new IllegalArgumentException(
                    "Percentage discount cannot exceed 100");
        }

        if (minimumOrderAmount != null
                && minimumOrderAmount.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "Minimum order amount cannot be negative");
        }

        if (maximumDiscountAmount != null
                && maximumDiscountAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Maximum discount must be greater than zero");
        }

        if (usageLimit != null && usageLimit <= 0) {
            throw new IllegalArgumentException(
                    "Usage limit must be greater than zero");
        }

        if (perUserUsageLimit != null && perUserUsageLimit <= 0) {
            throw new IllegalArgumentException(
                    "Per-user usage limit must be greater than zero");
        }

        if (startDate != null && expiryDate != null
                && !expiryDate.isAfter(startDate)) {
            throw new IllegalArgumentException(
                    "Expiry date must be after start date");
        }

        if (!firstOrderOnly
                && (productIds == null || productIds.isEmpty())) {
            throw new IllegalArgumentException(
                    "Select products for this coupon");
        }
    }

    private String normalizeCode(String code) {

        if (code == null || code.isBlank()) {
            throw new IllegalArgumentException(
                    "Coupon code is required");
        }

        return code.trim().toUpperCase(Locale.ROOT);
    }

    private String normalizeDiscountType(String type) {

        if (type == null) {
            throw new IllegalArgumentException(
                    "Discount type is required");
        }

        String normalized = type.trim().toUpperCase(Locale.ROOT);

        if (!normalized.equals("PERCENTAGE")
                && !normalized.equals("FLAT")) {
            throw new IllegalArgumentException(
                    "Discount type must be PERCENTAGE or FLAT");
        }

        return normalized;
    }
}
