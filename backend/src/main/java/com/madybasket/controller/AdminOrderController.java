
package com.madybasket.controller;

import com.madybasket.dto.UpdateOrderStatusRequest;
import com.madybasket.dto.OrderResponse;
import com.madybasket.service.OrderService;

import jakarta.validation.Valid;
import com.madybasket.dto.UpdatePaymentStatusRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/orders")
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // Get all customer orders
    @GetMapping
    public ResponseEntity<List<OrderResponse>> getAllOrders() {

        return ResponseEntity.ok(
                orderService.getAllOrdersForAdmin());
    }

    // Get complete order details
    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrder(
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.getOrderForAdmin(orderId));
    }

    // Update order status
    @PatchMapping("/{orderId}/status")
    public ResponseEntity<OrderResponse> updateOrderStatus(
            @PathVariable Long orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request) {

        return ResponseEntity.ok(
                orderService.updateOrderStatusByAdmin(
                        orderId,
                        request.status()));
    }

    // ADMIN: Confirm COD payment received.
    @PatchMapping("/{orderId}/payment")
    public ResponseEntity<OrderResponse> markPaymentAsPaid(
            @PathVariable Long orderId,
            @Valid @RequestBody UpdatePaymentStatusRequest request) {

        if (!"PAID".equalsIgnoreCase(request.paymentStatus().trim())) {
            throw new IllegalArgumentException(
                    "Only PAID payment status is supported");
        }

        return ResponseEntity.ok(
                orderService.markCodPaymentAsPaid(orderId));
    }
}
