
package com.madybasket.controller;

import com.madybasket.dto.CartItemRequest;
import com.madybasket.dto.CartResponse;
import com.madybasket.service.CartService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/cart")
public class CartController {

        private final CartService cartService;

        public CartController(CartService cartService) {
                this.cartService = cartService;
        }

        // Get customer's cart
        @GetMapping
        public ResponseEntity<CartResponse> getCart(
                        Authentication authentication) {

                Long userId = getUserId(authentication);

                return ResponseEntity.ok(
                                cartService.getCart(userId));
        }

        // Add product to cart with optional variant ID
        @PostMapping("/items")
        public ResponseEntity<CartResponse> addToCart(
                        Authentication authentication,
                        @Valid @RequestBody CartItemRequest request) {

                Long userId = getUserId(authentication);

                return ResponseEntity.ok(
                                cartService.addToCart(
                                                userId,
                                                request.getProductId(),
                                                request.getVariantId(),
                                                request.getQuantity()));
        }

        // Update cart item quantity
        @PutMapping("/items/{itemId}")
        public ResponseEntity<CartResponse> updateQuantity(
                        Authentication authentication,
                        @PathVariable Long itemId,
                        @Valid @RequestBody CartItemRequest request) {

                Long userId = getUserId(authentication);

                return ResponseEntity.ok(
                                cartService.updateQuantity(
                                                userId,
                                                itemId,
                                                request.getQuantity()));
        }

        // Remove one item
        @DeleteMapping("/items/{itemId}")
        public ResponseEntity<CartResponse> removeFromCart(
                        Authentication authentication,
                        @PathVariable Long itemId) {

                Long userId = getUserId(authentication);

                return ResponseEntity.ok(
                                cartService.removeFromCart(userId, itemId));
        }

        // Clear entire cart
        @DeleteMapping("/clear")
        public ResponseEntity<CartResponse> clearCart(
                        Authentication authentication) {

                Long userId = getUserId(authentication);

                return ResponseEntity.ok(
                                cartService.clearCart(userId));
        }

        // Extract user ID from JWT
        private Long getUserId(Authentication authentication) {

                if (!(authentication instanceof JwtAuthenticationToken jwtAuth)) {
                        throw new IllegalArgumentException(
                                        "Invalid authentication");
                }

                return jwtAuth.getToken().getClaim("userId");
        }
}
