
package com.madybasket.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${app.upload.dir}")
    private String uploadDir;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        Path uploadPath = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        String location = uploadPath.toUri().toString();

        if (!location.endsWith("/")) {
            location += "/";
        }

        System.out.println("Image folder: " + uploadPath);
        System.out.println("Folder exists: " +
                java.nio.file.Files.isDirectory(uploadPath));

        registry.addResourceHandler("/uploads/products/**")
                .addResourceLocations(location);
    }
}
