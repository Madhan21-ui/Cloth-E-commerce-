package com.madybasket.dto;

import com.madybasket.entity.InventoryMovement;

import java.time.LocalDateTime;

public record InventoryMovementResponse(
        Long id,
        Long productId,
        String productName,
        String sku,
        Long variantId,
        String size,
        String movementType,
        Integer quantityChange,
        Integer previousStock,
        Integer newStock,
        String reason,
        String referenceNumber,
        LocalDateTime createdAt) {
    public static InventoryMovementResponse from(InventoryMovement movement) {

        return new InventoryMovementResponse(
                movement.getId(),
                movement.getProduct().getId(),
                movement.getProduct().getName(),
                movement.getProduct().getSku(),
                movement.getVariant() != null
                        ? movement.getVariant().getId()
                        : null,
                movement.getVariant() != null
                        ? movement.getVariant().getSize()
                        : null,
                movement.getMovementType(),
                movement.getQuantityChange(),
                movement.getPreviousStock(),
                movement.getNewStock(),
                movement.getReason(),
                movement.getReferenceNumber(),
                movement.getCreatedAt());
    }
}