
package com.madybasket.service;

import com.madybasket.dto.AuthResponse;
import com.madybasket.dto.LoginRequest;
import com.madybasket.dto.RegisterRequest;
import com.madybasket.entity.AppUser;
import com.madybasket.entity.Role;
import com.madybasket.exception.DuplicateResourceException;
import com.madybasket.exception.ResourceNotFoundException;
import com.madybasket.repository.UserRepository;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {

        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new DuplicateResourceException(
                    "Email is already registered");
        }

        AppUser user = new AppUser();
        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setPhone(request.phone());
        user.setRole(Role.CUSTOMER);
        user.setActive(true);

        AppUser savedUser = userRepository.save(user);

        return buildAuthResponse(savedUser);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {

        AppUser user = userRepository
                .findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new BadCredentialsException(
                        "Invalid email or password"));

        if (!Boolean.TRUE.equals(user.getActive())
                || !passwordEncoder.matches(
                        request.password(), user.getPassword())) {
            throw new BadCredentialsException(
                    "Invalid email or password");
        }

        return buildAuthResponse(user);
    }

    private AuthResponse buildAuthResponse(AppUser user) {

        String token = jwtService.generateToken(user);

        return new AuthResponse(
                token,
                "Bearer",
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getRole().name()
        );
    }
}
