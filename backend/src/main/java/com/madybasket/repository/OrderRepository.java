
package com.madybasket.repository;

import com.madybasket.entity.Order;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

        boolean existsByOrderNumber(String orderNumber);

        boolean existsByUserIdAndStatusNot(Long userId, String status);

        Optional<Order> findByIdAndUserId(Long id, Long userId);

        List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);

        List<Order> findTop5ByOrderByCreatedAtDesc();

        List<Order> findAllByOrderByCreatedAtDesc();

        long countByUserId(Long userId);

        @Query("""
                        SELECT COALESCE(SUM(o.totalAmount), 0)
                        FROM Order o
                        WHERE o.user.id = :userId
                          AND o.status <> 'CANCELLED'
                        """)
        BigDecimal calculateCustomerSpending(@Param("userId") Long userId);

        @Query("""
                        SELECT MAX(o.createdAt)
                        FROM Order o
                        WHERE o.user.id = :userId
                        """)
        Optional<java.time.LocalDateTime> findLastOrderDate(
                        @Param("userId") Long userId);

        // Count successful redemptions of a coupon by a particular customer.
        long countByUserIdAndCouponCodeIgnoreCaseAndStatusNot(
                        Long userId,
                        String couponCode,
                        String status);

        @Query("""
                        SELECT COALESCE(SUM(o.totalAmount), 0)
                        FROM Order o
                        WHERE o.status <> 'CANCELLED'
                        """)
        BigDecimal calculateTotalRevenue();
}
