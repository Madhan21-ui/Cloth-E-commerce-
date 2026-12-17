
package com.madybasket.service;

import com.madybasket.dto.CartItemResponse;
import com.madybasket.dto.CartResponse;
import com.madybasket.entity.AppUser;
import com.madybasket.entity.Cart;
import com.madybasket.entity.CartItem;
import com.madybasket.entity.Product;
import com.madybasket.entity.ProductVariant;
import com.madybasket.repository.UserRepository;
import com.madybasket.repository.CartItemRepository;
import com.madybasket.repository.CartRepository;
import com.madybasket.repository.ProductRepository;
import com.madybasket.repository.ProductVariantRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {

        private final CartRepository cartRepository;
        private final CartItemRepository cartItemRepository;
        private final ProductRepository productRepository;
        private final ProductVariantRepository productVariantRepository;
        private final UserRepository userRepository;

        public CartService(
                        CartRepository cartRepository,
                        CartItemRepository cartItemRepository,
                        ProductRepository productRepository,
                        ProductVariantRepository productVariantRepository,
                        UserRepository userRepository) {

                this.cartRepository = cartRepository;
                this.cartItemRepository = cartItemRepository;
                this.productRepository = productRepository;
                this.productVariantRepository = productVariantRepository;
                this.userRepository = userRepository;
        }

        private Cart getOrCreateCart(Long userId) {

                return cartRepository.findByUserId(userId)
                                .orElseGet(() -> {

                                        AppUser user = userRepository.findById(userId)
                                                        .orElseThrow(() -> new IllegalArgumentException(
                                                                        "User not found"));

                                        Cart cart = new Cart();
                                        cart.setUser(user);

                                        return cartRepository.save(cart);
                                });
        }

        private void validateProductAvailability(Product product) {

                if (!Boolean.TRUE.equals(product.getActive())) {
                        throw new IllegalArgumentException(
                                        "This product is unavailable. Coming soon!");
                }
        }

        private boolean hasVariants(Product product) {
                return product.getVariants() != null
                                && !product.getVariants().isEmpty();
        }

        private ProductVariant getSelectedVariant(Product product, Long variantId) {

                if (!hasVariants(product)) {
                        if (variantId != null) {
                                throw new IllegalArgumentException(
                                                "This product does not have size variants");
                        }
                        return null;
                }

                if (variantId == null) {
                        throw new IllegalArgumentException(
                                        "Please select a size before adding this product to your cart");
                }

                ProductVariant variant = productVariantRepository
                                .findByIdAndProductId(variantId, product.getId())
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Selected size is invalid for this product"));

                if (variant.getStockQuantity() == null
                                || variant.getStockQuantity() <= 0) {
                        throw new IllegalArgumentException(
                                        "Selected size is currently out of stock");
                }

                return variant;
        }

        private int getAvailableStock(Product product, ProductVariant variant) {

                if (variant != null) {
                        return variant.getStockQuantity();
                }

                return product.getStockQuantity() == null
                                ? 0
                                : product.getStockQuantity();
        }

        @Transactional
        public CartResponse addToCart(
                        Long userId,
                        Long productId,
                        Long variantId,
                        Integer quantity) {

                if (quantity == null || quantity <= 0) {
                        throw new IllegalArgumentException(
                                        "Quantity must be greater than zero");
                }

                Product product = productRepository.findById(productId)
                                .orElseThrow(() -> new IllegalArgumentException("Product not found"));

                validateProductAvailability(product);

                ProductVariant variant = getSelectedVariant(product, variantId);

                int stock = getAvailableStock(product, variant);

                if (stock <= 0) {
                        throw new IllegalArgumentException(
                                        "This product is currently out of stock");
                }

                Cart cart = getOrCreateCart(userId);

                CartItem item;

                if (variant != null) {

                        item = cartItemRepository
                                        .findByCartIdAndProductIdAndProductVariantId(
                                                        cart.getId(),
                                                        productId,
                                                        variant.getId())
                                        .orElse(null);

                } else {

                        item = cartItemRepository
                                        .findByCartIdAndProductIdAndProductVariantIsNull(
                                                        cart.getId(),
                                                        productId)
                                        .orElse(null);
                }

                int newQuantity = quantity;

                if (item != null) {
                        newQuantity = item.getQuantity() + quantity;
                }

                if (newQuantity > stock) {
                        throw new IllegalArgumentException(
                                        "Only " + stock + " items are available for this selection");
                }

                if (item == null) {
                        item = new CartItem();
                        item.setCart(cart);
                        item.setProduct(product);
                        item.setProductVariant(variant);
                }

                item.setQuantity(newQuantity);

                cartItemRepository.save(item);

                return getCart(userId);
        }

        @Transactional(readOnly = true)
        public CartResponse getCart(Long userId) {

                Cart cart = cartRepository.findByUserId(userId).orElse(null);

                if (cart == null) {
                        return new CartResponse(
                                        null,
                                        List.of(),
                                        0,
                                        BigDecimal.ZERO,
                                        BigDecimal.ZERO,
                                        BigDecimal.ZERO);
                }

                List<CartItemResponse> items = cartItemRepository
                                .findByCartIdOrderByCreatedAtDesc(cart.getId())
                                .stream()
                                .map(this::mapToResponse)
                                .toList();

                int totalItems = items.stream()
                                .mapToInt(CartItemResponse::getQuantity)
                                .sum();

                BigDecimal subtotal = items.stream()
                                .map(CartItemResponse::getSubtotal)
                                .reduce(BigDecimal.ZERO, BigDecimal::add);

                List<CartItem> cartItems = cartItemRepository
                                .findByCartIdOrderByCreatedAtDesc(cart.getId());

                BigDecimal mixMatchDiscount = MixMatchPricing.calculateDiscount(cartItems);
                BigDecimal payableAmount = subtotal.subtract(mixMatchDiscount);

                return new CartResponse(
                                cart.getId(),
                                items,
                                totalItems,
                                subtotal,
                                mixMatchDiscount,
                                payableAmount);
        }

        @Transactional
        public CartResponse updateQuantity(
                        Long userId,
                        Long itemId,
                        Integer quantity) {

                if (quantity == null || quantity <= 0) {
                        throw new IllegalArgumentException(
                                        "Quantity must be greater than zero");
                }

                Cart cart = cartRepository.findByUserId(userId)
                                .orElseThrow(() -> new IllegalArgumentException("Cart not found"));

                CartItem item = cartItemRepository
                                .findByIdAndCartId(itemId, cart.getId())
                                .orElseThrow(() -> new IllegalArgumentException("Cart item not found"));

                Product product = productRepository.findById(
                                item.getProduct().getId())
                                .orElseThrow(() -> new IllegalArgumentException("Product not found"));

                validateProductAvailability(product);

                ProductVariant variant = item.getProductVariant();

                int stock = getAvailableStock(product, variant);

                if (stock <= 0) {
                        throw new IllegalArgumentException(
                                        "This selection is currently out of stock");
                }

                if (quantity > stock) {
                        throw new IllegalArgumentException(
                                        "Only " + stock + " items are available for this selection");
                }

                item.setQuantity(quantity);
                cartItemRepository.save(item);

                return getCart(userId);
        }

        @Transactional
        public CartResponse removeFromCart(Long userId, Long itemId) {

                Cart cart = cartRepository.findByUserId(userId)
                                .orElseThrow(() -> new IllegalArgumentException("Cart not found"));

                CartItem item = cartItemRepository
                                .findByIdAndCartId(itemId, cart.getId())
                                .orElseThrow(() -> new IllegalArgumentException("Cart item not found"));

                cartItemRepository.delete(item);

                return getCart(userId);
        }

        @Transactional
        public CartResponse clearCart(Long userId) {

                Cart cart = cartRepository.findByUserId(userId).orElse(null);

                if (cart != null) {
                        cartItemRepository.deleteByCartId(cart.getId());
                }

                return getCart(userId);
        }

        private CartItemResponse mapToResponse(CartItem item) {

                Product product = item.getProduct();
                ProductVariant variant = item.getProductVariant();

                BigDecimal subtotal = product.getPrice()
                                .multiply(BigDecimal.valueOf(item.getQuantity()));

                int stock = getAvailableStock(product, variant);

                return new CartItemResponse(
                                item.getId(),
                                product.getId(),
                                variant != null ? variant.getId() : null,
                                variant != null ? variant.getSize() : null,
                                product.getName(),
                                product.getImageUrl(),
                                product.getPrice(),
                                product.getCompareAtPrice(),
                                item.getQuantity(),
                                stock,
                                subtotal,
                                item.getCreatedAt());
        }
}
