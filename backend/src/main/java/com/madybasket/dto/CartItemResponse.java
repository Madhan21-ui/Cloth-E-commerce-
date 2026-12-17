
package com.madybasket.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class CartItemResponse {

    private Long id;
    private Long productId;
    private Long variantId;
    private String selectedSize;
    private String productName;
    private String imageUrl;
    private BigDecimal price;
    private BigDecimal compareAtPrice;
    private Integer quantity;
    private Integer stockQuantity;
    private BigDecimal subtotal;
    private LocalDateTime createdAt;
}
