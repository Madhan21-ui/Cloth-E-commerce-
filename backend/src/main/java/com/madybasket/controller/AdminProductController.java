package com.madybasket.controller;

import com.madybasket.dto.ProductRequest;
import com.madybasket.dto.ProductResponse;
import com.madybasket.entity.Category;
import com.madybasket.entity.Product;
import com.madybasket.entity.ProductImage;
import com.madybasket.entity.ProductVariant;
import com.madybasket.exception.ResourceNotFoundException;
import com.madybasket.repository.ProductRepository;
import com.madybasket.service.ImageStorageService;
import com.madybasket.service.ProductService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/v1/admin/products")
public class AdminProductController {

        private static final Logger log = LoggerFactory.getLogger(AdminProductController.class);

        private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
                        "id",
                        "name",
                        "price",
                        "createdAt",
                        "stockQuantity");

        private final ProductService productService;
        private final ProductRepository productRepository;
        private final ImageStorageService imageStorageService;

        // FIX: ImageStorageService is now a constructor parameter so Spring can
        // inject it (previously it was assigned but never declared as a parameter).
        public AdminProductController(
                        ProductService productService,
                        ProductRepository productRepository,
                        ImageStorageService imageStorageService) {

                this.productService = productService;
                this.productRepository = productRepository;
                this.imageStorageService = imageStorageService;
        }

        // Convert request DTO into Product entity
        private Product toEntity(ProductRequest request) {

                Product product = new Product();

                product.setName(request.name());
                product.setSlug(request.slug());
                product.setSku(request.sku());
                product.setShortDescription(request.shortDescription());
                product.setDescription(request.description());
                product.setPrice(request.price());
                product.setCompareAtPrice(request.compareAtPrice());
                product.setStockQuantity(request.stockQuantity());
                product.setImageUrl(request.imageUrl());

                product.setFeatured(
                                request.featured() != null
                                                ? request.featured()
                                                : false);

                // Mix & Match offer fields
                // Keep null values null so updates from older clients
                // do not accidentally disable an existing offer.
                product.setMixMatchEligible(request.mixMatchEligible());
                product.setMixMatchGroup(request.mixMatchGroup());

                // NOTE: ProductService should resolve this to a managed Category
                // (e.g. categoryRepository.findById / getReferenceById) before saving.
                Category category = new Category();
                category.setId(request.categoryId());
                product.setCategory(category);

                // Convert incoming size variants
                product.setVariants(new ArrayList<>());

                if (request.variants() != null) {
                        for (var variantRequest : request.variants()) {

                                ProductVariant variant = new ProductVariant();

                                variant.setProduct(product);
                                variant.setSize(variantRequest.size());
                                variant.setStockQuantity(variantRequest.stockQuantity());

                                product.getVariants().add(variant);
                        }
                }

                // Convert incoming product images
                product.setImages(new ArrayList<>());

                if (request.imageUrls() != null) {
                        int order = 0;

                        for (String imageUrl : request.imageUrls()) {
                                if (imageUrl != null && !imageUrl.isBlank()) {

                                        ProductImage image = new ProductImage(
                                                        product,
                                                        imageUrl.trim(),
                                                        order++);

                                        product.getImages().add(image);
                                }
                        }
                }

                return product;
        }

        // Validate pagination and sorting
        private Pageable createPageable(
                        int page,
                        int size,
                        String sortBy,
                        String sortDir) {

                if (page < 0 || size < 1 || size > 100) {
                        throw new IllegalArgumentException(
                                        "Page must be non-negative and size must be between 1 and 100");
                }

                if (!ALLOWED_SORT_FIELDS.contains(sortBy)) {
                        throw new IllegalArgumentException(
                                        "Unsupported sort field");
                }

                // Throws IllegalArgumentException for invalid values;
                // make sure a @RestControllerAdvice maps it to HTTP 400.
                Sort.Direction direction = Sort.Direction.fromString(sortDir);

                return PageRequest.of(
                                page,
                                size,
                                Sort.by(direction, sortBy));
        }

        // GET normal products
        @GetMapping
        public ResponseEntity<Page<ProductResponse>> getAllProducts(
                        @RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "100") int size,
                        @RequestParam(defaultValue = "createdAt") String sortBy,
                        @RequestParam(defaultValue = "desc") String sortDir) {

                Pageable pageable = createPageable(page, size, sortBy, sortDir);

                Page<ProductResponse> products = productRepository
                                .findByDeletedFalse(pageable)
                                .map(ProductResponse::from);

                return ResponseEntity.ok(products);
        }

        // GET deleted products
        @GetMapping("/deleted")
        public ResponseEntity<Page<ProductResponse>> getDeletedProducts(
                        @RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "100") int size,
                        @RequestParam(defaultValue = "createdAt") String sortBy,
                        @RequestParam(defaultValue = "desc") String sortDir) {

                Pageable pageable = createPageable(page, size, sortBy, sortDir);

                Page<ProductResponse> products = productRepository
                                .findByDeletedTrue(pageable)
                                .map(ProductResponse::from);

                return ResponseEntity.ok(products);
        }

        // GET product by ID
        @GetMapping("/{id}")
        public ResponseEntity<ProductResponse> getProductById(
                        @PathVariable Long id) {

                Product product = productRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Product not found: " + id));

                return ResponseEntity.ok(ProductResponse.from(product));
        }

        // CREATE product
        @PostMapping
        public ResponseEntity<ProductResponse> createProduct(
                        @Valid @RequestBody ProductRequest request) {

                Product savedProduct = productService.createProduct(toEntity(request));

                return ResponseEntity
                                .status(HttpStatus.CREATED)
                                .body(ProductResponse.from(savedProduct));
        }

        // UPLOAD PRODUCT IMAGE TO CLOUDINARY
        @PostMapping(value = "/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
        public ResponseEntity<Map<String, String>> uploadImage(
                        @RequestParam("file") MultipartFile file) {

                try {
                        String imageUrl = imageStorageService.storeImage(file);

                        return ResponseEntity.ok(
                                        Map.of(
                                                        "message", "Image uploaded successfully",
                                                        "imageUrl", imageUrl));

                } catch (IllegalArgumentException exception) {

                        return ResponseEntity.badRequest().body(
                                        Map.of("message", exception.getMessage()));

                } catch (Exception exception) {

                        // Log the real cause so upload failures can be debugged
                        log.error("Image upload failed", exception);

                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                                        Map.of("message", "Image upload failed. Please try again."));
                }
        }

        // UPDATE product
        @PutMapping("/{id}")
        public ResponseEntity<ProductResponse> updateProduct(
                        @PathVariable Long id,
                        @Valid @RequestBody ProductRequest request) {

                // NOTE: ProductService.updateProduct should copy fields onto the
                // existing managed entity rather than saving this new instance,
                // so createdAt/active/deleted are preserved.
                Product updatedProduct = productService.updateProduct(id, toEntity(request));

                return ResponseEntity.ok(ProductResponse.from(updatedProduct));
        }

        // ENABLE / DISABLE product
        @PatchMapping("/{id}/status")
        public ResponseEntity<ProductResponse> updateProductStatus(
                        @PathVariable Long id,
                        @RequestParam Boolean active) {

                Product product = productRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Product not found: " + id));

                if (Boolean.TRUE.equals(product.getDeleted())) {
                        throw new IllegalArgumentException(
                                        "Restore the product before changing its status");
                }

                product.setActive(active);

                Product updatedProduct = productRepository.save(product);

                return ResponseEntity.ok(ProductResponse.from(updatedProduct));
        }

        // SOFT DELETE product
        @DeleteMapping("/{id}")
        public ResponseEntity<Void> deleteProduct(
                        @PathVariable Long id) {

                productService.deleteProduct(id);

                return ResponseEntity.noContent().build();
        }

        // RESTORE deleted product
        @PatchMapping("/{id}/restore")
        public ResponseEntity<ProductResponse> restoreProduct(
                        @PathVariable Long id) {

                Product restoredProduct = productService.restoreProduct(id);

                return ResponseEntity.ok(ProductResponse.from(restoredProduct));
        }
}