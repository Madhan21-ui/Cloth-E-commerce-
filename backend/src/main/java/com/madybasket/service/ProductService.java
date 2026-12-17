
package com.madybasket.service;

import com.madybasket.entity.Category;
import com.madybasket.entity.Product;
import com.madybasket.entity.ProductImage;
import com.madybasket.entity.ProductVariant;
import com.madybasket.repository.CategoryRepository;
import com.madybasket.repository.ProductRepository;
import com.madybasket.exception.DuplicateResourceException;
import com.madybasket.exception.ResourceNotFoundException;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@Transactional
public class ProductService {

        private final ProductRepository productRepository;
        private final CategoryRepository categoryRepository;

        public ProductService(
                        ProductRepository productRepository,
                        CategoryRepository categoryRepository) {

                this.productRepository = productRepository;
                this.categoryRepository = categoryRepository;
        }

        // CREATE PRODUCT
        public Product createProduct(Product product) {

                validateProduct(product);

                if (productRepository.existsBySlug(product.getSlug())) {
                        throw new DuplicateResourceException(
                                        "Product slug already exists");
                }

                if (productRepository.existsBySku(product.getSku())) {
                        throw new DuplicateResourceException(
                                        "Product SKU already exists");
                }

                Category category = getActiveCategory(
                                product.getCategory().getId());

                product.setCategory(category);
                product.setActive(true);
                product.setDeleted(false);

                // Configure Mix & Match offer.
                configureMixMatch(product);

                // Configure size variants and calculate total stock.
                configureVariants(product, product.getVariants());

                // Configure product gallery.
                configureImages(product, product.getImages());

                return productRepository.save(product);
        }

        // CUSTOMER: Get active products that are not deleted
        @Transactional(readOnly = true)
        public Page<Product> getAllProducts(Pageable pageable) {

                return productRepository.findByActiveTrueAndDeletedFalse(pageable);
        }

        // CUSTOMER: Get product by ID only if active and not deleted
        @Transactional(readOnly = true)
        public Product getProductById(Long id) {

                return productRepository.findById(id)
                                .filter(product -> Boolean.TRUE.equals(product.getActive())
                                                && !Boolean.TRUE.equals(product.getDeleted()))
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Product not found: " + id));
        }

        // CUSTOMER: Get product by slug only if active and not deleted
        @Transactional(readOnly = true)
        public Product getProductBySlug(String slug) {

                return productRepository.findBySlug(slug)
                                .filter(product -> Boolean.TRUE.equals(product.getActive())
                                                && !Boolean.TRUE.equals(product.getDeleted()))
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Product not found: " + slug));
        }

        // CUSTOMER: Search active, non-deleted products
        @Transactional(readOnly = true)
        public Page<Product> searchProducts(
                        String name,
                        Pageable pageable) {

                return productRepository
                                .findByActiveTrueAndDeletedFalseAndNameContainingIgnoreCase(
                                                name, pageable);
        }

        // CUSTOMER: Featured active, non-deleted products
        @Transactional(readOnly = true)
        public Page<Product> getFeaturedProducts(Pageable pageable) {

                return productRepository
                                .findByFeaturedTrueAndActiveTrueAndDeletedFalse(pageable);
        }

        // CUSTOMER: Products by category
        @Transactional(readOnly = true)
        public Page<Product> getProductsByCategory(
                        Long categoryId,
                        Pageable pageable) {

                getActiveCategory(categoryId);

                return productRepository
                                .findByActiveTrueAndDeletedFalseAndCategory_Id(
                                                categoryId, pageable);
        }

        // CUSTOMER: Search within category
        @Transactional(readOnly = true)
        public Page<Product> searchProductsByCategory(
                        String name,
                        Long categoryId,
                        Pageable pageable) {

                getActiveCategory(categoryId);

                return productRepository
                                .findByActiveTrueAndDeletedFalseAndNameContainingIgnoreCaseAndCategory_Id(
                                                name, categoryId, pageable);
        }

        // UPDATE PRODUCT
        public Product updateProduct(
                        Long id,
                        Product updatedProduct) {

                Product existingProduct = productRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Product not found: " + id));

                if (Boolean.TRUE.equals(existingProduct.getDeleted())) {
                        throw new IllegalArgumentException(
                                        "Deleted products must be restored before editing");
                }

                validateProduct(updatedProduct);

                if (!existingProduct.getSlug().equals(updatedProduct.getSlug())
                                && productRepository.existsBySlug(updatedProduct.getSlug())) {

                        throw new DuplicateResourceException(
                                        "Product slug already exists");
                }

                if (!existingProduct.getSku().equals(updatedProduct.getSku())
                                && productRepository.existsBySku(updatedProduct.getSku())) {

                        throw new DuplicateResourceException(
                                        "Product SKU already exists");
                }

                Category category = getActiveCategory(
                                updatedProduct.getCategory().getId());

                existingProduct.setName(updatedProduct.getName());
                existingProduct.setSlug(updatedProduct.getSlug());
                existingProduct.setSku(updatedProduct.getSku());
                existingProduct.setShortDescription(
                                updatedProduct.getShortDescription());
                existingProduct.setDescription(
                                updatedProduct.getDescription());
                existingProduct.setPrice(updatedProduct.getPrice());
                existingProduct.setCompareAtPrice(
                                updatedProduct.getCompareAtPrice());
                existingProduct.setFeatured(updatedProduct.getFeatured());
                existingProduct.setCategory(category);

                // Update Mix & Match settings when supplied.
                // Null means an older client did not send these fields.
                if (updatedProduct.getMixMatchEligible() != null) {

                        existingProduct.setMixMatchEligible(
                                        updatedProduct.getMixMatchEligible());

                        existingProduct.setMixMatchGroup(
                                        updatedProduct.getMixMatchGroup());

                        configureMixMatch(existingProduct);
                }

                // Update primary image URL when supplied.
                if (updatedProduct.getImageUrl() != null
                                && !updatedProduct.getImageUrl().isBlank()) {

                        existingProduct.setImageUrl(
                                        updatedProduct.getImageUrl().trim());
                }

                // Update variants without deleting existing variant records.
                // This preserves their IDs for future cart/order references.
                configureVariants(
                                existingProduct,
                                updatedProduct.getVariants());

                // Update gallery only when imageUrls were supplied.
                // A null image list means preserve the current gallery.
                if (updatedProduct.getImages() != null) {
                        configureImages(
                                        existingProduct,
                                        updatedProduct.getImages());
                }

                return productRepository.save(existingProduct);
        }

        // CONFIGURE PRODUCT IMAGES
        private void configureImages(
                        Product product,
                        List<ProductImage> incomingImages) {

                if (incomingImages == null) {
                        return;
                }

                // Build a clean list of valid image URLs.
                List<String> imageUrls = incomingImages.stream()
                                .map(ProductImage::getImageUrl)
                                .filter(url -> url != null && !url.isBlank())
                                .map(String::trim)
                                .distinct()
                                .toList();

                // Backward compatibility:
                // If no gallery images were sent, use the old imageUrl.
                if (imageUrls.isEmpty()
                                && product.getImageUrl() != null
                                && !product.getImageUrl().isBlank()) {

                        imageUrls = List.of(product.getImageUrl().trim());
                }

                // Remove old gallery entries.
                product.getImages().clear();

                // Add the new gallery entries in display order.
                int order = 0;

                for (String imageUrl : imageUrls) {

                        ProductImage image = new ProductImage(
                                        product,
                                        imageUrl,
                                        order++);

                        product.getImages().add(image);
                }

                // Keep first gallery image as primary image.
                if (!imageUrls.isEmpty()) {
                        product.setImageUrl(imageUrls.get(0));
                }
        }

        // CONFIGURE PRODUCT SIZE VARIANTS
        private void configureVariants(
                        Product product,
                        List<ProductVariant> incomingVariants) {

                if (incomingVariants == null || incomingVariants.isEmpty()) {

                        // No sizes: retain normal product-level stock.
                        // Existing variants are set to zero rather than deleted,
                        // so existing references are not broken.
                        if (product.getVariants() != null) {
                                product.getVariants().forEach(
                                                variant -> variant.setStockQuantity(0));
                        }

                        return;
                }

                Set<String> incomingSizes = new HashSet<>();

                for (ProductVariant incoming : incomingVariants) {

                        String size = normalizeSize(incoming.getSize());

                        if (!incomingSizes.add(size.toLowerCase())) {
                                throw new IllegalArgumentException(
                                                "Duplicate product size: " + size);
                        }

                        if (incoming.getStockQuantity() == null
                                        || incoming.getStockQuantity() < 0) {

                                throw new IllegalArgumentException(
                                                "Stock cannot be negative for size: " + size);
                        }
                }

                int totalStock = 0;

                for (ProductVariant incoming : incomingVariants) {

                        String size = normalizeSize(incoming.getSize());

                        ProductVariant existingVariant = product.getVariants()
                                        .stream()
                                        .filter(variant -> variant.getSize().equalsIgnoreCase(size))
                                        .findFirst()
                                        .orElse(null);

                        if (existingVariant != null) {

                                existingVariant.setStockQuantity(
                                                incoming.getStockQuantity());

                        } else {

                                ProductVariant newVariant = new ProductVariant();

                                newVariant.setProduct(product);
                                newVariant.setSize(size);
                                newVariant.setStockQuantity(
                                                incoming.getStockQuantity());

                                product.getVariants().add(newVariant);
                        }

                        totalStock += incoming.getStockQuantity();
                }

                // Sizes omitted from an update are retained with zero stock.
                for (ProductVariant existing : product.getVariants()) {

                        boolean included = incomingSizes.contains(
                                        existing.getSize().toLowerCase());

                        if (!included) {
                                existing.setStockQuantity(0);
                        }
                }

                product.setStockQuantity(totalStock);
        }

        private String normalizeSize(String size) {

                if (size == null || size.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Product size cannot be empty");
                }

                return size.trim();
        }

        // CONFIGURE MIX & MATCH OFFER
        private void configureMixMatch(Product product) {

                Boolean eligible = product.getMixMatchEligible();

                if (!Boolean.TRUE.equals(eligible)) {
                        product.setMixMatchEligible(false);
                        product.setMixMatchGroup(null);
                        return;
                }

                String group = product.getMixMatchGroup();

                if (group == null || group.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Please select a Mix & Match group");
                }

                group = group.trim().toUpperCase();

                if (!group.equals("SHIRT") && !group.equals("PANT")) {
                        throw new IllegalArgumentException(
                                        "Mix & Match group must be SHIRT or PANT");
                }

                product.setMixMatchEligible(true);
                product.setMixMatchGroup(group);
        }

        // SOFT DELETE PRODUCT
        public void deleteProduct(Long id) {

                Product product = productRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Product not found: " + id));

                if (Boolean.TRUE.equals(product.getDeleted())) {
                        throw new IllegalArgumentException(
                                        "Product is already in Deleted Products");
                }

                product.setDeleted(true);
                productRepository.save(product);
        }

        // RESTORE DELETED PRODUCT
        public Product restoreProduct(Long id) {

                Product product = productRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Product not found: " + id));

                if (!Boolean.TRUE.equals(product.getDeleted())) {
                        throw new IllegalArgumentException(
                                        "Product is not deleted");
                }

                product.setDeleted(false);

                // Preserve the product's previous Active/Inactive status.
                return productRepository.save(product);
        }

        // VALIDATE PRODUCT
        private void validateProduct(Product product) {

                if (product == null) {
                        throw new IllegalArgumentException(
                                        "Product details are required");
                }

                if (product.getPrice() == null
                                || product.getPrice().compareTo(BigDecimal.ZERO) <= 0) {

                        throw new IllegalArgumentException(
                                        "Product price must be greater than zero");
                }

                if (product.getStockQuantity() == null
                                || product.getStockQuantity() < 0) {

                        throw new IllegalArgumentException(
                                        "Stock quantity cannot be negative");
                }

                if (product.getName() == null || product.getName().isBlank()
                                || product.getSlug() == null || product.getSlug().isBlank()
                                || product.getSku() == null || product.getSku().isBlank()) {

                        throw new IllegalArgumentException(
                                        "Product name, slug and SKU are required");
                }

                if (product.getCategory() == null
                                || product.getCategory().getId() == null) {

                        throw new IllegalArgumentException(
                                        "Product category is required");
                }
        }

        // GET ACTIVE CATEGORY
        private Category getActiveCategory(Long categoryId) {

                return categoryRepository.findById(categoryId)
                                .filter(category -> Boolean.TRUE.equals(category.getActive()))
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Active category not found: " + categoryId));
        }
}
