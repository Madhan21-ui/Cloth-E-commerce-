
package com.madybasket.repository;

import com.madybasket.entity.Coupon;

import org.springframework.data.jpa.repository.JpaRepository;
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
    // Native SQL avoids Hibernate generating an incompatible
    // "FOR UPDATE OF alias" clause.
    @Query(value = """
            SELECT *
            FROM coupons
            WHERE LOWER(code) = LOWER(:code)
            FOR UPDATE
            """, nativeQuery = true)
    Optional<Coupon> findByCodeForUpdate(@Param("code") String code);
}
