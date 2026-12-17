
package com.madybasket.service;

import com.madybasket.dto.AddressRequest;
import com.madybasket.dto.AddressResponse;
import com.madybasket.entity.Address;
import com.madybasket.entity.AppUser;
import com.madybasket.exception.ResourceNotFoundException;
import com.madybasket.repository.AddressRepository;
import com.madybasket.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    public AddressService(
            AddressRepository addressRepository,
            UserRepository userRepository) {
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
    }

    // Add a new address
    @Transactional
    public AddressResponse addAddress(Long userId, AddressRequest request) {

        AppUser user = getUser(userId);

        List<Address> existingAddresses = addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId);

        Address address = new Address();

        address.setUser(user);
        updateAddressFields(address, request);

        boolean makeDefault = existingAddresses.isEmpty()
                || Boolean.TRUE.equals(request.getIsDefault());

        if (makeDefault) {
            clearDefaultAddresses(existingAddresses);
        }

        address.setIsDefault(makeDefault);

        Address savedAddress = addressRepository.save(address);

        return mapToResponse(savedAddress);
    }

    // Get all addresses belonging to a customer
    @Transactional(readOnly = true)
    public List<AddressResponse> getAddresses(Long userId) {

        return addressRepository
                .findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Update an existing address
    @Transactional
    public AddressResponse updateAddress(
            Long userId,
            Long addressId,
            AddressRequest request) {

        Address address = getCustomerAddress(addressId, userId);

        List<Address> existingAddresses = addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId);

        updateAddressFields(address, request);

        if (Boolean.TRUE.equals(request.getIsDefault())) {
            clearDefaultAddresses(existingAddresses);
            address.setIsDefault(true);
        }

        Address updatedAddress = addressRepository.save(address);

        return mapToResponse(updatedAddress);
    }

    // Delete an address
    @Transactional
    public void deleteAddress(Long userId, Long addressId) {

        Address address = getCustomerAddress(addressId, userId);

        boolean wasDefault = Boolean.TRUE.equals(address.getIsDefault());

        addressRepository.delete(address);

        if (wasDefault) {
            List<Address> remainingAddresses = addressRepository
                    .findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId);

            if (!remainingAddresses.isEmpty()) {
                Address newDefault = remainingAddresses.get(0);
                newDefault.setIsDefault(true);
                addressRepository.save(newDefault);
            }
        }
    }

    // Set an address as default
    @Transactional
    public AddressResponse setDefaultAddress(Long userId, Long addressId) {

        Address selectedAddress = getCustomerAddress(addressId, userId);

        List<Address> existingAddresses = addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId);

        clearDefaultAddresses(existingAddresses);

        selectedAddress.setIsDefault(true);

        Address savedAddress = addressRepository.save(selectedAddress);

        return mapToResponse(savedAddress);
    }

    // Find customer
    private AppUser getUser(Long userId) {

        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
    }

    // Find an address owned by the customer
    private Address getCustomerAddress(Long addressId, Long userId) {

        return addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));
    }

    // Clear existing default addresses
    private void clearDefaultAddresses(List<Address> addresses) {

        for (Address address : addresses) {
            address.setIsDefault(false);
        }

        addressRepository.saveAll(addresses);
    }

    // Update address fields
    private void updateAddressFields(
            Address address,
            AddressRequest request) {

        address.setFullName(request.getFullName());
        address.setPhone(request.getPhone());
        address.setAddressLine(request.getAddressLine());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setPincode(request.getPincode());
        address.setAddressType(request.getAddressType());
    }

    // Convert entity into response DTO
    private AddressResponse mapToResponse(Address address) {

        return new AddressResponse(
                address.getId(),
                address.getFullName(),
                address.getPhone(),
                address.getAddressLine(),
                address.getCity(),
                address.getState(),
                address.getPincode(),
                address.getAddressType(),
                address.getIsDefault(),
                address.getCreatedAt());
    }
}
