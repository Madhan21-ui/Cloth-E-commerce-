
package com.madybasket.controller;

import com.madybasket.dto.WishlistRequest;
import com.madybasket.dto.WishlistResponse;
import com.madybasket.service.WishlistService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    // Add product to wishlist
    @PostMapping
    public ResponseEntity<WishlistResponse> addToWishlist(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody WishlistRequest request) {

        Long userId = getUserId(jwt);

        WishlistResponse response = wishlistService.addToWishlist(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get customer's wishlist
    @GetMapping
    public ResponseEntity<List<WishlistResponse>> getWishlist(
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = getUserId(jwt);

        return ResponseEntity.ok(
                wishlistService.getWishlist(userId));
    }

    // Remove item from wishlist
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removeFromWishlist(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id) {

        Long userId = getUserId(jwt);

        wishlistService.removeFromWishlist(userId, id);

        return ResponseEntity.noContent().build();
    }

    private Long getUserId(Jwt jwt) {

        Object userId = jwt.getClaim("userId");

        if (!(userId instanceof Number)) {
            throw new IllegalStateException(
                    "Invalid user ID in authentication token");
        }

        return ((Number) userId).longValue();
    }
}
