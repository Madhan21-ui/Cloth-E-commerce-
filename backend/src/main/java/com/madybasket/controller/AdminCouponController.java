
package com.madybasket.controller;

import com.madybasket.dto.CreateCouponRequest;
import com.madybasket.dto.UpdateCouponRequest;
import com.madybasket.entity.Coupon;
import com.madybasket.service.AdminCouponService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/coupons")
public class AdminCouponController {

    private final AdminCouponService adminCouponService;

    public AdminCouponController(AdminCouponService adminCouponService) {
        this.adminCouponService = adminCouponService;
    }

    // Get all coupons
    @GetMapping
    public ResponseEntity<List<Coupon>> getAllCoupons() {
        return ResponseEntity.ok(
                adminCouponService.getAllCoupons());
    }

    // Create a coupon
    @PostMapping
    public ResponseEntity<Coupon> createCoupon(
            @Valid @RequestBody CreateCouponRequest request) {

        Coupon coupon = adminCouponService.createCoupon(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(coupon);
    }

    // Update a coupon
    @PutMapping("/{couponId}")
    public ResponseEntity<Coupon> updateCoupon(
            @PathVariable Long couponId,
            @RequestBody UpdateCouponRequest request) {

        return ResponseEntity.ok(
                adminCouponService.updateCoupon(couponId, request));
    }

    // Deactivate a coupon
    @PatchMapping("/{couponId}/deactivate")
    public ResponseEntity<Coupon> deactivateCoupon(
            @PathVariable Long couponId) {

        return ResponseEntity.ok(
                adminCouponService.deactivateCoupon(couponId));
    }

    // Safe delete: deactivates instead of permanently deleting
    @DeleteMapping("/{couponId}")
    public ResponseEntity<Void> deleteCoupon(
            @PathVariable Long couponId) {

        adminCouponService.deleteCoupon(couponId);

        return ResponseEntity.noContent().build();
    }
}
