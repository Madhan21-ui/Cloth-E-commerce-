
package com.madybasket.service;

import com.madybasket.dto.CouponResponse;
import com.madybasket.entity.Cart;
import com.madybasket.entity.CartItem;
import com.madybasket.entity.Coupon;
import com.madybasket.repository.CartItemRepository;
import com.madybasket.repository.CartRepository;
import com.madybasket.repository.CouponRepository;
import com.madybasket.repository.OrderRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Service
public class CouponService {

    private final CouponRepository couponRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderRepository orderRepository;

    public CouponService(
            CouponRepository couponRepository,
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            OrderRepository orderRepository) {

        this.couponRepository = couponRepository;
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.orderRepository = orderRepository;
    }

    // CUSTOMER: Get all available coupons.
    @Transactional(readOnly = true)
    public List<CouponResponse> getAvailableCoupons(Long userId) {

        Cart cart = getCart(userId);

        List<CartItem> cartItems = cartItemRepository.findByCartIdOrderByCreatedAtDesc(cart.getId());

        BigDecimal subtotal = calculateSubtotal(cartItems);

        // Coupon codes are unavailable while a Mix & Match bundle is active.
        if (MixMatchPricing.hasEligibleBundle(cartItems)) {
            return List.of();
        }

        List<Coupon> coupons = couponRepository.findByActiveTrueOrderByIdDesc();

        List<CouponResponse> responses = new ArrayList<>();

        for (Coupon coupon : coupons) {

            ValidationResult result = validateCoupon(coupon, userId, cartItems, subtotal);

            responses.add(toResponse(coupon, result));
        }

        return responses;
    }

    // CUSTOMER: Preview and validate a coupon.
    @Transactional(readOnly = true)
    public CouponResponse applyCoupon(Long userId, String couponCode) {

        if (couponCode == null || couponCode.isBlank()) {
            throw new IllegalArgumentException("Coupon code is required");
        }

        Cart cart = getCart(userId);

        List<CartItem> cartItems = cartItemRepository.findByCartIdOrderByCreatedAtDesc(cart.getId());

        BigDecimal subtotal = calculateSubtotal(cartItems);

        if (MixMatchPricing.hasEligibleBundle(cartItems)) {
            throw new IllegalArgumentException(
                    "Coupons cannot be combined with the Mix & Match ₹999 offer. Remove eligible items to use a coupon.");
        }

        Coupon coupon = couponRepository
                .findByCodeIgnoreCase(couponCode.trim())
                .orElseThrow(() -> new IllegalArgumentException("Invalid coupon code"));

        ValidationResult result = validateCoupon(coupon, userId, cartItems, subtotal);

        if (!result.eligible()) {
            throw new IllegalArgumentException(result.message());
        }

        return toResponse(coupon, result);
    }

    // CUSTOMER: Redeem coupon during order placement.
    // The database lock prevents simultaneous redemptions
    // from exceeding the global coupon usage limit.
    @Transactional
    public CouponResponse redeemCouponForOrder(
            Long userId,
            String couponCode) {

        if (couponCode == null || couponCode.isBlank()) {
            throw new IllegalArgumentException("Coupon code is required");
        }

        Coupon coupon = couponRepository
                .findByCodeForUpdate(couponCode.trim())
                .orElseThrow(() -> new IllegalArgumentException("Invalid coupon code"));

        Cart cart = getCart(userId);

        List<CartItem> cartItems = cartItemRepository.findByCartIdOrderByCreatedAtDesc(cart.getId());

        if (MixMatchPricing.hasEligibleBundle(cartItems)) {
            throw new IllegalArgumentException(
                    "Coupons cannot be combined with the Mix & Match ₹999 offer. Remove eligible items to use a coupon.");
        }

        BigDecimal subtotal = calculateSubtotal(cartItems);

        // Revalidate immediately before redemption.
        ValidationResult result = validateCoupon(coupon, userId, cartItems, subtotal);

        if (!result.eligible()) {
            throw new IllegalArgumentException(result.message());
        }

        // Increase global usage count.
        coupon.setUsageCount(coupon.getUsageCount() + 1);

        couponRepository.save(coupon);

        return toResponse(coupon, result);
    }

    // Release coupon usage when an order is cancelled.
    @Transactional
    public void releaseCouponRedemption(String couponCode) {

        if (couponCode == null || couponCode.isBlank()) {
            return;
        }

        Coupon coupon = couponRepository
                .findByCodeForUpdate(couponCode.trim())
                .orElse(null);

        if (coupon == null) {
            return;
        }

        // Prevent the usage count from becoming negative.
        if (coupon.getUsageCount() > 0) {
            coupon.setUsageCount(coupon.getUsageCount() - 1);
            couponRepository.save(coupon);
        }
    }

    // Validate coupon rules and calculate discount.
    private ValidationResult validateCoupon(
            Coupon coupon,
            Long userId,
            List<CartItem> cartItems,
            BigDecimal subtotal) {

        LocalDateTime now = LocalDateTime.now();

        if (!coupon.isActive()) {
            return invalid("This coupon is inactive");
        }

        if (coupon.getStartDate() != null
                && now.isBefore(coupon.getStartDate())) {

            return invalid("This coupon is not active yet");
        }

        if (coupon.getExpiryDate() != null
                && now.isAfter(coupon.getExpiryDate())) {

            return invalid("This coupon has expired");
        }

        // Global usage limit.
        if (coupon.getUsageLimit() != null
                && coupon.getUsageCount() >= coupon.getUsageLimit()) {

            return invalid("Coupon usage limit has been reached");
        }

        // Per-customer usage limit.
        if (coupon.getPerUserUsageLimit() != null) {

            long customerUsageCount = orderRepository.countByUserIdAndCouponCodeIgnoreCaseAndStatusNot(
                    userId,
                    coupon.getCode(),
                    "CANCELLED");

            if (customerUsageCount >= coupon.getPerUserUsageLimit()) {
                return invalid(
                        "You have already used this coupon the maximum number of times");
            }
        }

        // Minimum order amount.
        if (coupon.getMinimumOrderAmount() != null
                && subtotal.compareTo(coupon.getMinimumOrderAmount()) < 0) {

            return invalid(
                    "Minimum order amount is ₹"
                            + coupon.getMinimumOrderAmount());
        }

        // First successful purchase eligibility.
        if (Boolean.TRUE.equals(coupon.isFirstOrderOnly())
                && orderRepository.existsByUserIdAndStatusNot(
                        userId, "CANCELLED")) {

            return invalid(
                    "This coupon is only for first-time customers");
        }

        // Non-first-order coupons must have selected products.
        if (!Boolean.TRUE.equals(coupon.isFirstOrderOnly())
                && (coupon.getProductIds() == null
                        || coupon.getProductIds().isEmpty())) {

            return invalid(
                    "No products are configured for this coupon");
        }

        BigDecimal eligibleAmount = calculateEligibleAmount(coupon, cartItems);

        if (eligibleAmount.compareTo(BigDecimal.ZERO) <= 0) {
            return invalid(
                    "This coupon does not apply to your cart products");
        }

        BigDecimal discount;

        if ("PERCENTAGE".equalsIgnoreCase(coupon.getDiscountType())) {

            discount = eligibleAmount
                    .multiply(coupon.getDiscountValue())
                    .divide(
                            new BigDecimal("100"),
                            2,
                            RoundingMode.HALF_UP);

        } else if ("FLAT".equalsIgnoreCase(coupon.getDiscountType())) {

            discount = coupon.getDiscountValue().min(eligibleAmount);

        } else {

            return invalid("Unsupported coupon discount type");
        }

        // Apply maximum discount cap.
        if (coupon.getMaximumDiscountAmount() != null) {

            discount = discount.min(
                    coupon.getMaximumDiscountAmount());
        }

        discount = discount.min(subtotal)
                .setScale(2, RoundingMode.HALF_UP);

        return new ValidationResult(
                true,
                "Coupon applied successfully",
                discount,
                eligibleAmount);
    }

    // First-order coupon applies to the entire cart.
    // Other coupons apply only to selected products.
    private BigDecimal calculateEligibleAmount(
            Coupon coupon,
            List<CartItem> cartItems) {

        if (Boolean.TRUE.equals(coupon.isFirstOrderOnly())) {
            return calculateSubtotal(cartItems);
        }

        Set<Long> productIds = coupon.getProductIds();

        if (productIds == null || productIds.isEmpty()) {
            return BigDecimal.ZERO;
        }

        BigDecimal amount = BigDecimal.ZERO;

        for (CartItem item : cartItems) {

            if (productIds.contains(item.getProduct().getId())) {

                BigDecimal lineTotal = item.getProduct()
                        .getPrice()
                        .multiply(
                                BigDecimal.valueOf(item.getQuantity()));

                amount = amount.add(lineTotal);
            }
        }

        return amount.setScale(2, RoundingMode.HALF_UP);
    }

    // Calculate cart subtotal.
    private BigDecimal calculateSubtotal(List<CartItem> cartItems) {

        BigDecimal subtotal = BigDecimal.ZERO;

        for (CartItem item : cartItems) {

            BigDecimal lineTotal = item.getProduct()
                    .getPrice()
                    .multiply(
                            BigDecimal.valueOf(item.getQuantity()));

            subtotal = subtotal.add(lineTotal);
        }

        return subtotal.setScale(2, RoundingMode.HALF_UP);
    }

    private Cart getCart(Long userId) {

        return cartRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Shopping cart not found"));
    }

    private ValidationResult invalid(String message) {

        return new ValidationResult(
                false,
                message,
                BigDecimal.ZERO,
                BigDecimal.ZERO);
    }

    private CouponResponse toResponse(
            Coupon coupon,
            ValidationResult result) {

        return new CouponResponse(
                coupon.getId(),
                coupon.getCode(),
                coupon.getDescription(),
                coupon.getDiscountType(),
                coupon.getDiscountValue(),
                coupon.getMinimumOrderAmount(),
                coupon.getMaximumDiscountAmount(),
                coupon.isFirstOrderOnly(),
                result.eligibleAmount(),
                result.discountAmount(),
                result.eligible(),
                result.message(),
                coupon.getProductIds());
    }

    private record ValidationResult(
            boolean eligible,
            String message,
            BigDecimal discountAmount,
            BigDecimal eligibleAmount) {
    }
}
