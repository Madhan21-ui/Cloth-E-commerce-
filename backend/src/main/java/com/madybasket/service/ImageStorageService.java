
package com.madybasket.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Service
public class ImageStorageService {

    @Value("${app.upload.dir}")
    private String uploadDir;

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");

    public String storeImage(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select an image.");
        }

        String originalFilename = file.getOriginalFilename();

        if (originalFilename == null || originalFilename.isBlank()) {
            throw new IllegalArgumentException("Invalid image filename.");
        }

        String extension = getExtension(originalFilename);

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException(
                    "Only JPG, JPEG, PNG and WEBP images are allowed.");
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !Set.of("image/jpeg", "image/png", "image/webp")
                        .contains(contentType.toLowerCase())) {
            throw new IllegalArgumentException("Invalid image content type.");
        }

        try {
            Path uploadPath = Paths.get(uploadDir)
                    .toAbsolutePath()
                    .normalize();

            Files.createDirectories(uploadPath);

            String newFilename = UUID.randomUUID() + "." + extension;

            Path destination = uploadPath.resolve(newFilename).normalize();

            if (!destination.startsWith(uploadPath)) {
                throw new IllegalArgumentException("Invalid image path.");
            }

            Files.copy(
                    file.getInputStream(),
                    destination,
                    StandardCopyOption.REPLACE_EXISTING);

            return "/uploads/products/" + newFilename;

        } catch (IOException exception) {
            throw new RuntimeException(
                    "Unable to store product image.",
                    exception);
        }
    }

    private String getExtension(String filename) {
        int dotIndex = filename.lastIndexOf('.');

        if (dotIndex < 0 || dotIndex == filename.length() - 1) {
            throw new IllegalArgumentException("Image extension is missing.");
        }

        return filename.substring(dotIndex + 1).toLowerCase();
    }
}
