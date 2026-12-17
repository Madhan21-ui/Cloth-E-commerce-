
package com.madybasket.controller;

import com.madybasket.dto.AddressRequest;
import com.madybasket.dto.AddressResponse;
import com.madybasket.service.AddressService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/addresses")
public class AddressController {

    private final AddressService addressService;

    public AddressController(AddressService addressService) {
        this.addressService = addressService;
    }

    // Add a new address
    @PostMapping
    public ResponseEntity<AddressResponse> addAddress(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody AddressRequest request) {

        Long userId = getUserId(jwt);

        AddressResponse response = addressService.addAddress(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get all addresses
    @GetMapping
    public ResponseEntity<List<AddressResponse>> getAddresses(
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = getUserId(jwt);

        return ResponseEntity.ok(
                addressService.getAddresses(userId));
    }

    // Update an address
    @PutMapping("/{addressId}")
    public ResponseEntity<AddressResponse> updateAddress(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long addressId,
            @Valid @RequestBody AddressRequest request) {

        Long userId = getUserId(jwt);

        return ResponseEntity.ok(
                addressService.updateAddress(userId, addressId, request));
    }

    // Delete an address
    @DeleteMapping("/{addressId}")
    public ResponseEntity<Void> deleteAddress(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long addressId) {

        Long userId = getUserId(jwt);

        addressService.deleteAddress(userId, addressId);

        return ResponseEntity.noContent().build();
    }

    // Set an address as default
    @PatchMapping("/{addressId}/default")
    public ResponseEntity<AddressResponse> setDefaultAddress(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long addressId) {

        Long userId = getUserId(jwt);

        return ResponseEntity.ok(
                addressService.setDefaultAddress(userId, addressId));
    }

    // Read customer ID from the authenticated JWT
    private Long getUserId(Jwt jwt) {

        Object userId = jwt.getClaim("userId");

        if (!(userId instanceof Number)) {
            throw new IllegalStateException("Invalid user ID in authentication token");
        }

        return ((Number) userId).longValue();
    }
}
