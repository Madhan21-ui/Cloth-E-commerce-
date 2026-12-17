
package com.madybasket.repository;

import com.madybasket.entity.Coupon;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CouponRepository extends JpaRepository<Coupon, Long> {

    Optional<Coupon> findByCodeIgnoreCase(String code);

    boolean existsByCodeIgnoreCase(String code);

    List<Coupon> findByActiveTrueOrderByIdDesc();

    // Lock the coupon row during order redemption.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
                SELECT c FROM Coupon c
                WHERE LOWER(c.code) = LOWER(:code)
            """)
    Optional<Coupon> findByCodeForUpdate(@Param("code") String code);
}
