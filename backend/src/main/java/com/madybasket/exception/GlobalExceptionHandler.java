
package com.madybasket.exception;

import com.madybasket.dto.ApiError;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {

        // 404 - Resource not found
        @ExceptionHandler(ResourceNotFoundException.class)
        public ResponseEntity<ApiError> handleNotFound(
                        ResourceNotFoundException exception,
                        HttpServletRequest request) {

                return buildResponse(
                                HttpStatus.NOT_FOUND,
                                exception.getMessage(),
                                request.getRequestURI());
        }

        // 409 - Duplicate resource
        @ExceptionHandler(DuplicateResourceException.class)
        public ResponseEntity<ApiError> handleDuplicate(
                        DuplicateResourceException exception,
                        HttpServletRequest request) {

                return buildResponse(
                                HttpStatus.CONFLICT,
                                exception.getMessage(),
                                request.getRequestURI());
        }

        // 400 - Validation errors
        @ExceptionHandler(MethodArgumentNotValidException.class)
        public ResponseEntity<ApiError> handleValidationException(
                        MethodArgumentNotValidException exception,
                        HttpServletRequest request) {

                String message = exception.getBindingResult()
                                .getFieldErrors()
                                .stream()
                                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                                .distinct()
                                .collect(Collectors.joining(", "));

                return buildResponse(
                                HttpStatus.BAD_REQUEST,
                                message,
                                request.getRequestURI());
        }

        // 400 - Invalid arguments
        @ExceptionHandler(IllegalArgumentException.class)
        public ResponseEntity<ApiError> handleBadRequest(
                        IllegalArgumentException exception,
                        HttpServletRequest request) {

                return buildResponse(
                                HttpStatus.BAD_REQUEST,
                                exception.getMessage(),
                                request.getRequestURI());
        }

        // 500 - General server errors (temporary debugging)
        @ExceptionHandler(Exception.class)
        public ResponseEntity<ApiError> handleGeneralException(
                        Exception exception,
                        HttpServletRequest request) {

                exception.printStackTrace();

                return buildResponse(
                                HttpStatus.INTERNAL_SERVER_ERROR,
                                exception.getClass().getSimpleName() + ": "
                                                + exception.getMessage(),
                                request.getRequestURI());
        }

        // Common error response builder
        private ResponseEntity<ApiError> buildResponse(
                        HttpStatus status,
                        String message,
                        String path) {

                ApiError error = new ApiError(
                                LocalDateTime.now(),
                                status.value(),
                                status.getReasonPhrase(),
                                message,
                                path);

                return ResponseEntity.status(status).body(error);
        }
}
