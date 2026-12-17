
package com.madybasket.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record AdminDashboardResponse(
                long totalProducts,
                long totalOrders,
                long totalCustomers,
                BigDecimal totalRevenue,
                List<RecentOrder> recentOrders) {

        public record RecentOrder(
                        Long id,
                        String orderNumber,
                        String customerName,
                        BigDecimal totalAmount,
                        String status,
                        LocalDateTime createdAt) {
        }
}
