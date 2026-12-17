package com.madybasket.dto;

import jakarta.validation.constraints.NotBlank;

public record UpdatePaymentStatusRequest(

        @NotBlank(message = "Payment status is required")
        String paymentStatus

) {
}