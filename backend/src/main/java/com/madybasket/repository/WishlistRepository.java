
package com.madybasket.repository;

import com.madybasket.entity.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, Long> {

    // Get all wishlist items belonging to a customer
    List<Wishlist> findByUserIdOrderByCreatedAtDesc(Long userId);

    // Check whether a product is already in the customer's wishlist
    boolean existsByUserIdAndProductId(Long userId, Long productId);

    // Find a specific wishlist item belonging to a customer
    Optional<Wishlist> findByUserIdAndProductId(Long userId, Long productId);

    // Find a wishlist item by its ID and customer ID
    Optional<Wishlist> findByIdAndUserId(Long id, Long userId);

    // Count the customer's wishlist items
    long countByUserId(Long userId);
}
