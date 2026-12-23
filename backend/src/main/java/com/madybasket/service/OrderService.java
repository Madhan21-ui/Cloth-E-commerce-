
package com.madybasket.service;

import com.madybasket.dto.CouponResponse;
import com.madybasket.dto.OrderItemResponse;
import com.madybasket.dto.OrderResponse;
import com.madybasket.dto.PlaceOrderRequest;
import com.madybasket.entity.*;
import com.madybasket.exception.ResourceNotFoundException;
import com.madybasket.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

        private final OrderRepository orderRepository;
        private final AddressRepository addressRepository;
        private final CartRepository cartRepository;
        private final CartItemRepository cartItemRepository;
        private final UserRepository userRepository;
        private final ProductRepository productRepository;
        private final CouponService couponService;
        private final ProductVariantRepository productVariantRepository;

        public OrderService(
                        OrderRepository orderRepository,
                        AddressRepository addressRepository,
                        CartRepository cartRepository,
                        CartItemRepository cartItemRepository,
                        UserRepository userRepository,
                        ProductRepository productRepository,
                        CouponService couponService,
                        ProductVariantRepository productVariantRepository) {

                this.orderRepository = orderRepository;
                this.addressRepository = addressRepository;
                this.cartRepository = cartRepository;
                this.cartItemRepository = cartItemRepository;
                this.userRepository = userRepository;
                this.productRepository = productRepository;
                this.couponService = couponService;
                this.productVariantRepository = productVariantRepository;
        }

        // CUSTOMER: Place order
        @Transactional
        public OrderResponse placeOrder(Long userId, PlaceOrderRequest request) {

                if (request == null) {
                        throw new IllegalArgumentException("Order request is required");
                }

                AppUser user = userRepository.findById(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

                Address address = addressRepository.findByIdAndUserId(
                                request.getAddressId(), userId)
                                .orElseThrow(() -> new ResourceNotFoundException("Delivery address not found"));

                if (!"COD".equalsIgnoreCase(request.getPaymentMethod())) {
                        throw new IllegalArgumentException(
                                        "Only Cash on Delivery is supported currently");
                }

                Cart cart = cartRepository.findByUserId(userId)
                                .orElseThrow(() -> new IllegalArgumentException("Your shopping bag is empty"));

                List<CartItem> cartItems = cartItemRepository
                                .findByCartIdOrderByCreatedAtDesc(cart.getId());

                if (cartItems.isEmpty()) {
                        throw new IllegalArgumentException("Your shopping bag is empty");
                }

                Order order = new Order();
                order.setOrderNumber(generateOrderNumber());
                order.setUser(user);
                order.setStatus("PLACED");
                order.setPaymentMethod("COD");
                order.setPaymentStatus("PENDING");

                order.setDeliveryName(address.getFullName());
                order.setDeliveryPhone(address.getPhone());
                order.setDeliveryAddress(address.getAddressLine());
                order.setDeliveryCity(address.getCity());
                order.setDeliveryState(address.getState());
                order.setDeliveryPincode(address.getPincode());
                order.setDeliveryAddressType(address.getAddressType());

                BigDecimal subtotal = BigDecimal.ZERO;
                List<OrderItem> orderItems = new ArrayList<>();

                // Validate products and calculate actual subtotal.
                for (CartItem cartItem : cartItems) {

                        Product product = productRepository.findById(
                                        cartItem.getProduct().getId())
                                        .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

                        // Revalidate product status at checkout.
                        if (!Boolean.TRUE.equals(product.getActive())) {
                                throw new IllegalArgumentException(
                                                product.getName() + " is unavailable. Coming soon!");
                        }

                        int quantity = cartItem.getQuantity();

                        if (quantity <= 0) {
                                throw new IllegalArgumentException(
                                                "Invalid product quantity for " + product.getName());
                        }

                        ProductVariant variant = cartItem.getProductVariant();

                        int availableStock;

                        if (variant != null) {
                                availableStock = variant.getStockQuantity() == null
                                                ? 0
                                                : variant.getStockQuantity();
                        } else {
                                availableStock = product.getStockQuantity() == null
                                                ? 0
                                                : product.getStockQuantity();
                        }

                        if (availableStock <= 0) {
                                throw new IllegalArgumentException(
                                                product.getName() + " is currently out of stock");
                        }

                        if (availableStock < quantity) {
                                throw new IllegalArgumentException(
                                                "Only " + availableStock
                                                                + " items available for "
                                                                + product.getName()
                                                                + (variant != null
                                                                                ? " (Size: " + variant.getSize() + ")"
                                                                                : ""));
                        }

                        BigDecimal unitPrice = product.getPrice();

                        BigDecimal lineTotal = unitPrice.multiply(
                                        BigDecimal.valueOf(quantity));

                        subtotal = subtotal.add(lineTotal);

                        OrderItem orderItem = new OrderItem();
                        orderItem.setOrder(order);
                        orderItem.setProductId(product.getId());

                        orderItem.setProductVariantId(
                                        variant != null ? variant.getId() : null);

                        orderItem.setSelectedSize(
                                        variant != null ? variant.getSize() : null);

                        orderItem.setProductName(product.getName());
                        orderItem.setProductSku(product.getSku());
                        orderItem.setProductImageUrl(product.getImageUrl());
                        orderItem.setUnitPrice(unitPrice);
                        orderItem.setQuantity(quantity);
                        orderItem.setLineTotal(lineTotal);

                        orderItems.add(orderItem);

                        // Deduct stock from the selected size variant.
                        if (variant != null) {
                                variant.setStockQuantity(
                                                variant.getStockQuantity() - quantity);
                        } else {
                                product.setStockQuantity(
                                                product.getStockQuantity() - quantity);

                                productRepository.save(product);
                        }
                }

                // Calculate the admin-configured Mix & Match offer.
                BigDecimal mixMatchDiscount = MixMatchPricing.calculateDiscount(cartItems);
                boolean mixMatchActive = MixMatchPricing.hasEligibleBundle(cartItems);

                // Coupons and Mix & Match cannot be combined.
                if (mixMatchActive && request.getCouponCode() != null
                                && !request.getCouponCode().isBlank()) {

                        throw new IllegalArgumentException(
                                        "Coupons cannot be combined with the Mix & Match ₹999 offer.");
                }

                // Order.discountAmount stores the total discount.
                BigDecimal discountAmount = mixMatchDiscount;
                String appliedCouponCode = null;

                if (request.getCouponCode() != null
                                && !request.getCouponCode().isBlank()) {

                        CouponResponse coupon = couponService.redeemCouponForOrder(
                                        userId,
                                        request.getCouponCode().trim());

                        if (!coupon.eligible()) {
                                throw new IllegalArgumentException(coupon.message());
                        }

                        discountAmount = coupon.discountAmount();
                        appliedCouponCode = coupon.code();
                }

                // Flat ₹10 delivery charge on every order.
                BigDecimal deliveryCharge = new BigDecimal("10.00");

                // Final amount = subtotal - discount + delivery charge.
                BigDecimal totalAmount = subtotal
                                .subtract(discountAmount)
                                .add(deliveryCharge);

                order.setSubtotal(subtotal);
                order.setCouponCode(appliedCouponCode);
                order.setDiscountAmount(discountAmount);
                order.setDeliveryCharge(deliveryCharge);
                order.setTotalAmount(totalAmount);
                order.setItems(orderItems);

                Order savedOrder = orderRepository.save(order);

                // Clear cart only after the order has been saved.
                cartItemRepository.deleteByCartId(cart.getId());

                return mapToResponse(savedOrder);
        }

        // CUSTOMER: Get all my orders
        @Transactional(readOnly = true)
        public List<OrderResponse> getMyOrders(Long userId) {

                return orderRepository.findByUserIdOrderByCreatedAtDesc(userId)
                                .stream()
                                .map(this::mapToResponse)
                                .toList();
        }

        // CUSTOMER: Get order by ID
        @Transactional(readOnly = true)
        public OrderResponse getOrder(Long userId, Long orderId) {

                Order order = orderRepository.findByIdAndUserId(orderId, userId)
                                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

                return mapToResponse(order);
        }

        // CUSTOMER: Cancel an order and restore stock.
        @Transactional
        public OrderResponse cancelOrder(Long userId, Long orderId) {

                Order order = orderRepository.findByIdAndUserId(orderId, userId)
                                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

                if (!"PLACED".equalsIgnoreCase(order.getStatus())) {
                        throw new IllegalArgumentException(
                                        "This order cannot be cancelled because its status is "
                                                        + order.getStatus());
                }

                // Restore the quantity of every product or size variant.
                for (OrderItem item : order.getItems()) {

                        Product product = productRepository.findById(item.getProductId())
                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                        "Product not found while restoring stock"));

                        if (item.getProductVariantId() != null) {

                                ProductVariant variant = productVariantRepository
                                                .findById(item.getProductVariantId())
                                                .orElseThrow(() -> new ResourceNotFoundException(
                                                                "Product variant not found while restoring stock"));

                                int currentStock = variant.getStockQuantity() == null
                                                ? 0
                                                : variant.getStockQuantity();

                                variant.setStockQuantity(
                                                currentStock + item.getQuantity());

                        } else {

                                int currentStock = product.getStockQuantity() == null
                                                ? 0
                                                : product.getStockQuantity();

                                product.setStockQuantity(
                                                currentStock + item.getQuantity());

                                productRepository.save(product);
                        }
                }

                // Release coupon usage when the order is cancelled.
                if (order.getCouponCode() != null
                                && !order.getCouponCode().isBlank()) {

                        couponService.releaseCouponRedemption(order.getCouponCode());
                }

                order.setStatus("CANCELLED");

                Order cancelledOrder = orderRepository.save(order);

                return mapToResponse(cancelledOrder);
        }

        private String generateOrderNumber() {

                return "MADY-" + UUID.randomUUID()
                                .toString()
                                .replace("-", "")
                                .substring(0, 12)
                                .toUpperCase();
        }

        // Convert Order entity to OrderResponse.
        // Convert Order entity to OrderResponse.
        private OrderResponse mapToResponse(Order order) {

                List<OrderItemResponse> items = order.getItems()
                                .stream()
                                .map(item -> new OrderItemResponse(
                                                item.getId(),
                                                item.getProductId(),
                                                item.getProductVariantId(),
                                                item.getSelectedSize(),
                                                item.getProductName(),
                                                item.getProductSku(),
                                                item.getProductImageUrl(),
                                                item.getUnitPrice(),
                                                item.getQuantity(),
                                                item.getLineTotal()))
                                .toList();

                return new OrderResponse(
                                order.getId(),
                                order.getOrderNumber(),
                                order.getStatus(),
                                order.getPaymentMethod(),
                                order.getPaymentStatus(),
                                order.getDeliveryName(),
                                order.getDeliveryPhone(),
                                order.getDeliveryAddress(),
                                order.getDeliveryCity(),
                                order.getDeliveryState(),
                                order.getDeliveryPincode(),
                                order.getDeliveryAddressType(),
                                order.getSubtotal(),
                                order.getCouponCode(),
                                order.getDiscountAmount(),
                                order.getDeliveryCharge(),
                                order.getTotalAmount(),
                                items,
                                order.getCreatedAt());
        }

        // ADMIN: Get all orders
        @Transactional(readOnly = true)
        public List<OrderResponse> getAllOrdersForAdmin() {

                return orderRepository.findAllByOrderByCreatedAtDesc()
                                .stream()
                                .map(this::mapToResponse)
                                .toList();
        }

        // ADMIN: Get order by ID
        @Transactional(readOnly = true)
        public OrderResponse getOrderForAdmin(Long orderId) {

                Order order = orderRepository.findById(orderId)
                                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

                return mapToResponse(order);
        }

        // ADMIN: Update order status
        @Transactional
        public OrderResponse updateOrderStatusByAdmin(
                        Long orderId,
                        String newStatus) {

                Order order = orderRepository.findById(orderId)
                                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

                String currentStatus = order.getStatus().toUpperCase();

                String status = newStatus == null
                                ? ""
                                : newStatus.trim().toUpperCase();

                List<String> allowedStatuses = List.of(
                                "PLACED",
                                "CONFIRMED",
                                "PACKED",
                                "SHIPPED",
                                "OUT_FOR_DELIVERY",
                                "DELIVERED",
                                "CANCELLED");

                if (!allowedStatuses.contains(status)) {
                        throw new IllegalArgumentException("Invalid order status");
                }

                // Validate order status progression.
                boolean validTransition = switch (currentStatus) {

                        case "PLACED" ->
                                List.of("CONFIRMED", "CANCELLED").contains(status);

                        case "CONFIRMED" ->
                                List.of("PACKED", "CANCELLED").contains(status);

                        case "PACKED" ->
                                List.of("SHIPPED", "CANCELLED").contains(status);

                        case "SHIPPED" ->
                                "OUT_FOR_DELIVERY".equals(status);

                        case "OUT_FOR_DELIVERY" ->
                                "DELIVERED".equals(status);

                        default -> false;
                };

                if (!validTransition) {
                        throw new IllegalArgumentException(
                                        "Cannot change order status from "
                                                        + currentStatus + " to " + status);
                }

                // Restore stock and release coupon usage when cancelled.
                if ("CANCELLED".equals(status)) {

                        for (OrderItem item : order.getItems()) {

                                Product product = productRepository.findById(
                                                item.getProductId())
                                                .orElseThrow(() -> new ResourceNotFoundException(
                                                                "Product not found while restoring stock"));

                                if (item.getProductVariantId() != null) {

                                        ProductVariant variant = productVariantRepository
                                                        .findById(item.getProductVariantId())
                                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                                        "Product variant not found while restoring stock"));

                                        int currentStock = variant.getStockQuantity() == null
                                                        ? 0
                                                        : variant.getStockQuantity();

                                        variant.setStockQuantity(
                                                        currentStock + item.getQuantity());

                                } else {

                                        int currentStock = product.getStockQuantity() == null
                                                        ? 0
                                                        : product.getStockQuantity();

                                        product.setStockQuantity(
                                                        currentStock + item.getQuantity());

                                        productRepository.save(product);
                                }
                        }

                        // Release coupon usage.
                        if (order.getCouponCode() != null
                                        && !order.getCouponCode().isBlank()) {

                                couponService.releaseCouponRedemption(order.getCouponCode());
                        }
                }

                order.setStatus(status);

                Order updatedOrder = orderRepository.save(order);

                return mapToResponse(updatedOrder);
        }

        // ADMIN: Mark a delivered COD order as paid.
        @Transactional
        public OrderResponse markCodPaymentAsPaid(Long orderId) {

                Order order = orderRepository.findById(orderId)
                                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

                // Only COD orders can use manual payment confirmation.
                if (!"COD".equalsIgnoreCase(order.getPaymentMethod())) {
                        throw new IllegalArgumentException(
                                        "Manual payment confirmation is only available for COD orders");
                }

                // Payment can only be collected after delivery.
                if (!"DELIVERED".equalsIgnoreCase(order.getStatus())) {
                        throw new IllegalArgumentException(
                                        "Payment can only be marked as paid after order delivery");
                }

                // Prevent changing an already-paid order.
                if ("PAID".equalsIgnoreCase(order.getPaymentStatus())) {
                        throw new IllegalArgumentException(
                                        "This order has already been marked as paid");
                }

                if (!"PENDING".equalsIgnoreCase(order.getPaymentStatus())) {
                        throw new IllegalArgumentException(
                                        "This order does not have a pending payment");
                }

                order.setPaymentStatus("PAID");

                Order updatedOrder = orderRepository.save(order);

                return mapToResponse(updatedOrder);
        }
}
