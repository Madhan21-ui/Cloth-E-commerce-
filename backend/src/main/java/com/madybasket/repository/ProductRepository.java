
package com.madybasket.repository;

import com.madybasket.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

        Optional<Product> findBySlug(String slug);

        Optional<Product> findBySku(String sku);

        boolean existsBySlug(String slug);

        boolean existsBySku(String sku);

        // ADMIN: Normal product list (active and inactive, excluding deleted)
        Page<Product> findByDeletedFalse(Pageable pageable);

        // ADMIN: Deleted products only
        Page<Product> findByDeletedTrue(Pageable pageable);

        // CUSTOMER: Only active products that are not deleted
        Page<Product> findByActiveTrueAndDeletedFalse(Pageable pageable);

        // CUSTOMER: Search active, non-deleted products
        Page<Product> findByActiveTrueAndDeletedFalseAndNameContainingIgnoreCase(
                        String name, Pageable pageable);

        // CUSTOMER: Products by category
        Page<Product> findByActiveTrueAndDeletedFalseAndCategory_Id(
                        Long categoryId, Pageable pageable);

        // CUSTOMER: Search within category
        Page<Product> findByActiveTrueAndDeletedFalseAndNameContainingIgnoreCaseAndCategory_Id(
                        String name, Long categoryId, Pageable pageable);

        // CUSTOMER: Featured active, non-deleted products
        Page<Product> findByFeaturedTrueAndActiveTrueAndDeletedFalse(
                        Pageable pageable);

        // ADMIN: Search non-deleted products
        Page<Product> findByDeletedFalseAndNameContainingIgnoreCase(
                        String name, Pageable pageable);

        // ADMIN: Filter non-deleted products by category
        Page<Product> findByDeletedFalseAndCategory_Id(
                        Long categoryId, Pageable pageable);

        // ADMIN: Search non-deleted products within category
        Page<Product> findByDeletedFalseAndNameContainingIgnoreCaseAndCategory_Id(
                        String name, Long categoryId, Pageable pageable);

        // ADMIN: Featured products excluding deleted products
        Page<Product> findByFeaturedTrueAndDeletedFalse(Pageable pageable);
}
