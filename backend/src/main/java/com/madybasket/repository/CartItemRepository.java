
package com.madybasket.repository;

import com.madybasket.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    List<CartItem> findByCartIdOrderByCreatedAtDesc(Long cartId);

    // Cart item for a particular product size.
    Optional<CartItem> findByCartIdAndProductIdAndProductVariantId(
            Long cartId,
            Long productId,
            Long variantId);

    // Cart item for a product without sizes.
    Optional<CartItem> findByCartIdAndProductIdAndProductVariantIsNull(
            Long cartId,
            Long productId);

    Optional<CartItem> findByIdAndCartId(Long id, Long cartId);

    void deleteByCartId(Long cartId);
}
