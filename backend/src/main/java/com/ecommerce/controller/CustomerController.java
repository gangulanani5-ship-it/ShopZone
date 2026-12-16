package com.ecommerce.controller;

import com.ecommerce.dto.CustomerRegisterRequest;
import com.ecommerce.entity.Customer;
import com.ecommerce.service.CustomerService;
import com.ecommerce.service.PasswordResetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.ecommerce.dto.CustomerLoginRequest;
import java.util.Map;
import org.springframework.security.core.Authentication;
import com.ecommerce.dto.CustomerProfileUpdateRequest;
import com.ecommerce.dto.CustomerPasswordUpdateRequest;
import com.ecommerce.dto.ForgotPasswordRequest;
import com.ecommerce.dto.ResetPasswordRequest;
import com.ecommerce.service.PasswordResetService;


@RestController
@RequestMapping("/api/customers")
@CrossOrigin(origins = "http://localhost:5173")
public class CustomerController {

    private final CustomerService customerService;
    private final PasswordResetService passwordResetService;

    public CustomerController(
            CustomerService customerService,
            PasswordResetService passwordResetService) {

        this.customerService = customerService;
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> registerCustomer(
            @Valid @RequestBody CustomerRegisterRequest request) {

        customerService.registerCustomer(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(Map.of(
                        "message",
                        "Customer registered successfully"
                ));
    }


    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> loginCustomer(
            @Valid @RequestBody CustomerLoginRequest request) {

        Customer customer = customerService.getAuthenticatedCustomer(
                request.getEmail(),
                request.getPassword()
        );

        if (customer == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid email or password"));
        }

        Map<String, Object> response = new java.util.HashMap<>();

        response.put("message", "Login successful");
        response.put("id", customer.getId());
        response.put("fullName", customer.getFullName());
        response.put("email", customer.getEmail());
        response.put("role", customer.getRole());
        response.put("phone", customer.getPhone());

        String token = customerService.generateLoginToken(
                customer.getEmail(),
                customer.getRole()
        );

        response.put("token", token);

        return ResponseEntity.ok(response);
    }


    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> getCustomerProfile(
            Authentication authentication) {

        String email = authentication.getName();

        Customer customer = customerService.getCustomerByEmail(email);

        if (customer == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Customer not found"));
        }

        Map<String, Object> response = new java.util.HashMap<>();

        response.put("id", customer.getId());
        response.put("fullName", customer.getFullName());
        response.put("email", customer.getEmail());
        response.put("phone", customer.getPhone());
        response.put("role", customer.getRole());

        return ResponseEntity.ok(response);
    }


    @PutMapping("/profile")
    public ResponseEntity<Map<String, Object>> updateCustomerProfile(
            @Valid @RequestBody CustomerProfileUpdateRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        Customer customer = customerService.updateCustomerProfile(
                email,
                request
        );

        Map<String, Object> response = new java.util.HashMap<>();

        response.put("message", "Profile updated successfully");
        response.put("id", customer.getId());
        response.put("fullName", customer.getFullName());
        response.put("email", customer.getEmail());
        response.put("phone", customer.getPhone());
        response.put("role", customer.getRole());

        return ResponseEntity.ok(response);
    }

    @PutMapping("/change-password")
    public ResponseEntity<Map<String, String>> updateCustomerPassword(
            @Valid @RequestBody CustomerPasswordUpdateRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        customerService.updateCustomerPassword(
                email,
                request
        );

        return ResponseEntity.ok(
                Map.of("message", "Password updated successfully")
        );
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        passwordResetService.sendPasswordResetEmail(request.getEmail());

        return ResponseEntity.ok(
                Map.of("message",
                        "If an account exists, a password reset link has been sent.")
        );
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {

        passwordResetService.resetPassword(
                request.getToken(),
                request.getNewPassword(),
                request.getConfirmPassword()
        );

        return ResponseEntity.ok(
                Map.of("message", "Password reset successfully")
        );
    }

}
