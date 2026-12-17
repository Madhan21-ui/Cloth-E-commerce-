
package com.madybasket.repository;

import com.madybasket.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductVariantRepository
                extends JpaRepository<ProductVariant, Long> {

        List<ProductVariant> findByProductIdOrderByIdAsc(Long productId);

        Optional<ProductVariant> findByIdAndProductId(
                        Long id,
                        Long productId);

        void deleteByProductId(Long productId);
}
