
package com.madybasket.controller;

import com.madybasket.dto.ApplyCouponRequest;
import com.madybasket.dto.CouponResponse;
import com.madybasket.service.CouponService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/coupons")
public class CouponController {

    private final CouponService couponService;

    public CouponController(CouponService couponService) {
        this.couponService = couponService;
    }

    // Get all available coupons for the logged-in customer
    @GetMapping("/available")
    public ResponseEntity<List<CouponResponse>> getAvailableCoupons(
            JwtAuthenticationToken authentication) {

        Long userId = getUserId(authentication);

        return ResponseEntity.ok(
                couponService.getAvailableCoupons(userId));
    }

    // Apply a coupon and calculate its discount
    @PostMapping("/apply")
    public ResponseEntity<CouponResponse> applyCoupon(
            @Valid @RequestBody ApplyCouponRequest request,
            JwtAuthenticationToken authentication) {

        Long userId = getUserId(authentication);

        CouponResponse response = couponService.applyCoupon(
                userId,
                request.couponCode());

        return ResponseEntity.ok(response);
    }

    // Get user ID from JWT
    private Long getUserId(JwtAuthenticationToken authentication) {

        Object userId = authentication.getToken()
                .getClaim("userId");

        if (userId == null) {
            throw new IllegalArgumentException(
                    "User ID not found in authentication token");
        }

        return Long.valueOf(userId.toString());
    }
}
