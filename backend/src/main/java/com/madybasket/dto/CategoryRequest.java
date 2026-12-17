
package com.madybasket.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(

                @NotBlank(message = "Category name is required") @Size(max = 100, message = "Category name cannot exceed 100 characters") String name,

                @NotBlank(message = "Category slug is required") @Size(max = 120, message = "Category slug cannot exceed 120 characters") String slug,

                @Size(max = 500, message = "Description cannot exceed 500 characters") String description,

                @Size(max = 1000, message = "Image URL cannot exceed 1000 characters") String imageUrl,

                @NotBlank(message = "Department is required") String department,

                @NotBlank(message = "Menu group is required") @Size(max = 100, message = "Menu group cannot exceed 100 characters") String menuGroup

) {
}
