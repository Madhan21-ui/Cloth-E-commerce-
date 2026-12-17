
package com.madybasket.service;

import com.madybasket.dto.CustomerResponse;
import com.madybasket.entity.AppUser;
import com.madybasket.entity.Role;
import com.madybasket.repository.OrderRepository;
import com.madybasket.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CustomerService {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public CustomerService(
            UserRepository userRepository,
            OrderRepository orderRepository) {

        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public List<CustomerResponse> getAllCustomersForAdmin() {

        List<AppUser> customers = userRepository.findAllByRoleOrderByCreatedAtDesc(
                Role.CUSTOMER);

        return customers.stream()
                .map(this::mapToCustomerResponse)
                .toList();
    }

    private CustomerResponse mapToCustomerResponse(AppUser customer) {

        Long customerId = customer.getId();

        long totalOrders = orderRepository.countByUserId(customerId);

        BigDecimal totalSpending = orderRepository.calculateCustomerSpending(customerId);

        if (totalSpending == null) {
            totalSpending = BigDecimal.ZERO;
        }

        return new CustomerResponse(
                customer.getId(),
                customer.getFirstName(),
                customer.getLastName(),
                customer.getEmail(),
                customer.getPhone(),
                customer.getActive(),
                customer.getCreatedAt(),
                totalOrders,
                totalSpending,
                orderRepository.findLastOrderDate(customerId).orElse(null));
    }
}
