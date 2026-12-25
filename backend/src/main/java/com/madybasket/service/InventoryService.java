package com.madybasket.service;

import com.madybasket.dto.InventoryAdjustmentRequest;
import com.madybasket.dto.InventoryMovementResponse;
import com.madybasket.entity.InventoryMovement;
import com.madybasket.entity.Product;
import com.madybasket.entity.ProductVariant;
import com.madybasket.repository.InventoryMovementRepository;
import com.madybasket.repository.ProductRepository;
import com.madybasket.repository.ProductVariantRepository;

import jakarta.transaction.Transactional;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class InventoryService {

    private static final int LOW_STOCK_LIMIT = 10;

    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final InventoryMovementRepository movementRepository;

    public InventoryService(
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            InventoryMovementRepository movementRepository) {

        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.movementRepository = movementRepository;
    }

    public Map<String, Object> getOverview() {

        List<Product> products = productRepository.findAll()
                .stream()
                .filter(p -> !Boolean.TRUE.equals(p.getDeleted()))
                .toList();

        int totalProducts = products.size();
        int totalStock = 0;
        int lowStock = 0;
        int outOfStock = 0;

        for (Product product : products) {

            int stock = product.getStockQuantity() == null
                    ? 0
                    : product.getStockQuantity();

            totalStock += stock;

            if (stock == 0) {
                outOfStock++;
            } else if (stock <= LOW_STOCK_LIMIT) {
                lowStock++;
            }
        }

        return Map.of(
                "totalProducts", totalProducts,
                "totalStock", totalStock,
                "lowStockProducts", lowStock,
                "outOfStockProducts", outOfStock,
                "lowStockLimit", LOW_STOCK_LIMIT);
    }

    public List<Map<String, Object>> getInventoryProducts() {

        return productRepository.findAll()
                .stream()
                .filter(p -> !Boolean.TRUE.equals(p.getDeleted()))
                .map(product -> {

                    List<Map<String, Object>> variants = variantRepository
                            .findByProductIdOrderByIdAsc(product.getId())
                            .stream()
                            .map(v -> Map.<String, Object>of(
                                    "id", v.getId(),
                                    "size", v.getSize(),
                                    "stockQuantity",
                                    v.getStockQuantity() == null
                                            ? 0
                                            : v.getStockQuantity()))
                            .toList();

                    return Map.<String, Object>of(
                            "id", product.getId(),
                            "name", product.getName(),
                            "sku", product.getSku(),
                            "imageUrl", product.getImageUrl() == null
                                    ? ""
                                    : product.getImageUrl(),
                            "stockQuantity",
                            product.getStockQuantity() == null
                                    ? 0
                                    : product.getStockQuantity(),
                            "variants", variants);
                })
                .toList();
    }

    @Transactional
    public InventoryMovementResponse adjustStock(
            InventoryAdjustmentRequest request) {

        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));

        if (Boolean.TRUE.equals(product.getDeleted())) {
            throw new IllegalArgumentException(
                    "Cannot update stock for a deleted product");
        }

        InventoryMovement movement = new InventoryMovement();

        movement.setProduct(product);
        movement.setMovementType("MANUAL_ADJUSTMENT");
        movement.setReason(request.reason().trim());

        int change = request.quantityChange();

        if (request.variantId() != null) {

            ProductVariant variant = variantRepository
                    .findByIdAndProductId(
                            request.variantId(),
                            product.getId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Product size variant not found"));

            int previous = variant.getStockQuantity() == null
                    ? 0
                    : variant.getStockQuantity();

            int updated = previous + change;

            if (updated < 0) {
                throw new IllegalArgumentException(
                        "Stock cannot be less than zero");
            }

            variant.setStockQuantity(updated);

            int totalStock = variantRepository
                    .findByProductIdOrderByIdAsc(product.getId())
                    .stream()
                    .mapToInt(v -> v.getId().equals(variant.getId())
                            ? updated
                            : (v.getStockQuantity() == null
                                    ? 0
                                    : v.getStockQuantity()))
                    .sum();

            product.setStockQuantity(totalStock);

            movement.setVariant(variant);
            movement.setPreviousStock(previous);
            movement.setNewStock(updated);

        } else {

            boolean hasVariants = !variantRepository
                    .findByProductIdOrderByIdAsc(product.getId())
                    .isEmpty();

            if (hasVariants) {
                throw new IllegalArgumentException(
                        "Select a size variant to adjust this product's stock");
            }

            int previous = product.getStockQuantity() == null
                    ? 0
                    : product.getStockQuantity();

            int updated = previous + change;

            if (updated < 0) {
                throw new IllegalArgumentException(
                        "Stock cannot be less than zero");
            }

            product.setStockQuantity(updated);

            movement.setPreviousStock(previous);
            movement.setNewStock(updated);
        }

        movement.setQuantityChange(change);

        productRepository.save(product);

        return InventoryMovementResponse.from(
                movementRepository.save(movement));
    }

    public List<InventoryMovementResponse> getMovementHistory() {

        return movementRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(InventoryMovementResponse::from)
                .toList();
    }
}