
package com.madybasket.controller;

import com.madybasket.dto.ProductResponse;
import com.madybasket.entity.Product;
import com.madybasket.service.ProductService;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Set;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

        private final ProductService productService;

        public ProductController(ProductService productService) {
                this.productService = productService;
        }

        // GET all active, non-deleted products
        @GetMapping
        public ResponseEntity<Page<ProductResponse>> getAllProducts(

                        @RequestParam(required = false) String search,
                        @RequestParam(required = false) Long categoryId,
                        @RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "12") int size,
                        @RequestParam(defaultValue = "createdAt") String sortBy,
                        @RequestParam(defaultValue = "desc") String sortDir) {

                if (page < 0 || size < 1 || size > 100) {
                        throw new IllegalArgumentException(
                                        "Page must be non-negative and size must be between 1 and 100");
                }

                if (!Set.of("name", "price", "createdAt").contains(sortBy)) {
                        throw new IllegalArgumentException("Unsupported sort field");
                }

                Sort.Direction direction = Sort.Direction.fromString(sortDir);

                Pageable pageable = PageRequest.of(
                                page,
                                size,
                                Sort.by(direction, sortBy));

                Page<Product> products;

                boolean hasSearch = search != null && !search.isBlank();

                if (hasSearch && categoryId != null) {
                        products = productService.searchProductsByCategory(
                                        search.trim(), categoryId, pageable);

                } else if (hasSearch) {
                        products = productService.searchProducts(
                                        search.trim(), pageable);

                } else if (categoryId != null) {
                        products = productService.getProductsByCategory(
                                        categoryId, pageable);

                } else {
                        products = productService.getAllProducts(pageable);
                }

                return ResponseEntity.ok(products.map(ProductResponse::from));
        }

        // GET product by ID
        @GetMapping("/{id}")
        public ResponseEntity<ProductResponse> getProductById(
                        @PathVariable Long id) {

                return ResponseEntity.ok(
                                ProductResponse.from(
                                                productService.getProductById(id)));
        }

        // GET product by slug
        @GetMapping("/slug/{slug}")
        public ResponseEntity<ProductResponse> getProductBySlug(
                        @PathVariable String slug) {

                return ResponseEntity.ok(
                                ProductResponse.from(
                                                productService.getProductBySlug(slug)));
        }

        // GET featured products
        @GetMapping("/featured")
        public ResponseEntity<Page<ProductResponse>> getFeaturedProducts(

                        @RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "12") int size) {

                if (page < 0 || size < 1 || size > 100) {
                        throw new IllegalArgumentException(
                                        "Page must be non-negative and size must be between 1 and 100");
                }

                Pageable pageable = PageRequest.of(
                                page,
                                size,
                                Sort.by(Sort.Direction.DESC, "createdAt"));

                Page<ProductResponse> products = productService
                                .getFeaturedProducts(pageable)
                                .map(ProductResponse::from);

                return ResponseEntity.ok(products);
        }
}
