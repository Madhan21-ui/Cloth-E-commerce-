
package com.madybasket.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PlaceOrderRequest {

    @NotNull(message = "Please select a delivery address")
    private Long addressId;

    @NotBlank(message = "Payment method is required")
    @Pattern(regexp = "COD", message = "Currently only Cash on Delivery is supported")
    private String paymentMethod = "COD";

    // Optional coupon code selected by the customer
    private String couponCode;
}
