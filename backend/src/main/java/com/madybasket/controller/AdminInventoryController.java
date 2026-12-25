package com.madybasket.controller;

import com.madybasket.dto.InventoryAdjustmentRequest;
import com.madybasket.dto.InventoryMovementResponse;
import com.madybasket.service.InventoryService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/inventory")
public class AdminInventoryController {

    private final InventoryService inventoryService;

    public AdminInventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> getOverview() {
        return ResponseEntity.ok(inventoryService.getOverview());
    }

    @GetMapping("/products")
    public ResponseEntity<List<Map<String, Object>>> getProducts() {
        return ResponseEntity.ok(
                inventoryService.getInventoryProducts());
    }

    @PostMapping("/adjust")
    public ResponseEntity<InventoryMovementResponse> adjustStock(
            @Valid @RequestBody InventoryAdjustmentRequest request) {

        return ResponseEntity.ok(
                inventoryService.adjustStock(request));
    }

    @GetMapping("/movements")
    public ResponseEntity<List<InventoryMovementResponse>> getMovements() {
        return ResponseEntity.ok(
                inventoryService.getMovementHistory());
    }
}