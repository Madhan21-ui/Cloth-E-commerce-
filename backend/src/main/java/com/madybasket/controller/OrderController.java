package com.madybasket.controller;

import com.madybasket.dto.OrderResponse;
import com.madybasket.dto.PlaceOrderRequest;
import com.madybasket.service.OrderService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderResponse> placeOrder(
            @Valid @RequestBody PlaceOrderRequest request,
            Authentication authentication) {

        Long userId = getUserId(authentication);

        OrderResponse response = orderService.placeOrder(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<OrderResponse>> getMyOrders(
            Authentication authentication) {

        Long userId = getUserId(authentication);

        return ResponseEntity.ok(orderService.getMyOrders(userId));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrder(
            @PathVariable Long orderId,
            Authentication authentication) {

        Long userId = getUserId(authentication);

        return ResponseEntity.ok(
                orderService.getOrder(userId, orderId));
    }

    // Cancel an order.
    @PatchMapping("/{orderId}/cancel")
    public ResponseEntity<OrderResponse> cancelOrder(
            @PathVariable Long orderId,
            Authentication authentication) {

        Long userId = getUserId(authentication);

        OrderResponse response = orderService.cancelOrder(userId, orderId);

        return ResponseEntity.ok(response);
    }

    private Long getUserId(Authentication authentication) {

        if (!(authentication instanceof JwtAuthenticationToken jwtAuth)) {
            throw new IllegalArgumentException("Invalid authentication");
        }

        Object userIdClaim = jwtAuth.getToken().getClaims().get("userId");

        if (!(userIdClaim instanceof Number userId)) {
            throw new IllegalArgumentException("Invalid user ID in token");
        }

        return userId.longValue();
    }
}