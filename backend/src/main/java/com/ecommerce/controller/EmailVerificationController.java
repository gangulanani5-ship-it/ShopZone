
package com.ecommerce.controller;

import com.ecommerce.service.EmailVerificationService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class EmailVerificationController {

    private final EmailVerificationService verificationService;

    public EmailVerificationController(
            EmailVerificationService verificationService) {

        this.verificationService = verificationService;
    }

    @GetMapping("/verify-email")
    public ResponseEntity<String> verifyEmail(
            @RequestParam String token) {

        verificationService.verifyEmail(token);

        return ResponseEntity.ok(
                "Email verified successfully! Your account is activated."
        );
    }
}
