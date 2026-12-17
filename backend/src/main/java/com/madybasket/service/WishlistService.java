
package com.madybasket.service;

import com.madybasket.dto.WishlistRequest;
import com.madybasket.dto.WishlistResponse;
import com.madybasket.entity.AppUser;
import com.madybasket.entity.Product;
import com.madybasket.entity.Wishlist;
import com.madybasket.exception.ResourceNotFoundException;
import com.madybasket.repository.ProductRepository;
import com.madybasket.repository.UserRepository;
import com.madybasket.repository.WishlistRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public WishlistService(
            WishlistRepository wishlistRepository,
            UserRepository userRepository,
            ProductRepository productRepository) {

        this.wishlistRepository = wishlistRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    // Add a product to the customer's wishlist
    @Transactional
    public WishlistResponse addToWishlist(Long userId, WishlistRequest request) {

        AppUser user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        if (!Boolean.TRUE.equals(product.getActive())) {
            throw new IllegalArgumentException("This product is not available");
        }

        if (wishlistRepository.existsByUserIdAndProductId(
                userId, product.getId())) {
            throw new IllegalArgumentException(
                    "Product is already in your wishlist");
        }

        Wishlist wishlist = new Wishlist();
        wishlist.setUser(user);
        wishlist.setProduct(product);

        Wishlist savedWishlist = wishlistRepository.save(wishlist);

        return mapToResponse(savedWishlist);
    }

    // Get all wishlist items for a customer
    @Transactional(readOnly = true)
    public List<WishlistResponse> getWishlist(Long userId) {

        return wishlistRepository
                .findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Remove a product from the customer's wishlist
    @Transactional
    public void removeFromWishlist(Long userId, Long wishlistId) {

        Wishlist wishlist = wishlistRepository
                .findByIdAndUserId(wishlistId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Wishlist item not found"));

        wishlistRepository.delete(wishlist);
    }

    private WishlistResponse mapToResponse(Wishlist wishlist) {

        Product product = wishlist.getProduct();

        return new WishlistResponse(
                wishlist.getId(),
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getCompareAtPrice(),
                product.getImageUrl(),
                product.getStockQuantity(),
                wishlist.getCreatedAt());
    }
}
