
package com.madybasket.service;

import com.madybasket.dto.AdminDashboardResponse;
import com.madybasket.entity.Order;
import com.madybasket.entity.Role;
import com.madybasket.repository.OrderRepository;
import com.madybasket.repository.ProductRepository;
import com.madybasket.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class AdminDashboardService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public AdminDashboardService(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard() {

        long totalProducts = productRepository.count();

        long totalOrders = orderRepository.count();

        long totalCustomers = userRepository.countByRole(Role.CUSTOMER);

        BigDecimal totalRevenue = orderRepository.calculateTotalRevenue();

        List<AdminDashboardResponse.RecentOrder> recentOrders = orderRepository.findTop5ByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapRecentOrder)
                .toList();

        return new AdminDashboardResponse(
                totalProducts,
                totalOrders,
                totalCustomers,
                totalRevenue,
                recentOrders);
    }

    private AdminDashboardResponse.RecentOrder mapRecentOrder(Order order) {

        return new AdminDashboardResponse.RecentOrder(
                order.getId(),
                order.getOrderNumber(),
                order.getDeliveryName(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getCreatedAt());
    }
}
