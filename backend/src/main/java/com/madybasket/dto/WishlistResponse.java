
package com.madybasket.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class WishlistResponse {

    private Long id;

    private Long productId;

    private String productName;

    private String description;

    private BigDecimal price;

    private BigDecimal compareAtPrice;

    private String imageUrl;

    private Integer stock;

    private LocalDateTime createdAt;
}
