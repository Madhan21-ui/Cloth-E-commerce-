
package com.madybasket.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;
import java.util.Set;

@Service
public class ImageStorageService {

    private final Cloudinary cloudinary;

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");

    public ImageStorageService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    public String storeImage(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                    "Please select an image.");
        }

        String filename = file.getOriginalFilename();

        if (filename == null || filename.isBlank()) {
            throw new IllegalArgumentException(
                    "Invalid image filename.");
        }

        String extension = getExtension(filename);

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException(
                    "Only JPG, JPEG, PNG and WEBP images are allowed.");
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !Set.of("image/jpeg", "image/png", "image/webp")
                        .contains(contentType.toLowerCase())) {
            throw new IllegalArgumentException(
                    "Invalid image content type.");
        }

        try {
            Map<?, ?> result = cloudinary.uploader().upload(
                    file.getBytes(),
                    ObjectUtils.asMap(
                            "folder", "mady-basket/products",
                            "resource_type", "image"));

            Object secureUrl = result.get("secure_url");

            if (secureUrl == null) {
                throw new RuntimeException(
                        "Cloudinary did not return an image URL.");
            }

            return secureUrl.toString();

        } catch (IOException exception) {
            throw new RuntimeException(
                    "Unable to read product image.",
                    exception);
        }
    }

    private String getExtension(String filename) {

        int dotIndex = filename.lastIndexOf('.');

        if (dotIndex < 0 || dotIndex == filename.length() - 1) {
            throw new IllegalArgumentException(
                    "Image extension is missing.");
        }

        return filename.substring(dotIndex + 1).toLowerCase();
    }
}
