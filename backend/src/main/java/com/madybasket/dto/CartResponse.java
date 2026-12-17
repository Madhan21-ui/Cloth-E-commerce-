package com.madybasket.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@AllArgsConstructor
public class CartResponse {

    private Long cartId;
    private List<CartItemResponse> items;
    private Integer totalItems;

    // Original total before the Mix & Match offer.
    private BigDecimal subtotal;

    // Savings from all qualifying SHIRT and PANT bundles.
    private BigDecimal mixMatchDiscount;

    // Cart total after the bundle discount, before delivery charges.
    private BigDecimal payableAmount;
}
