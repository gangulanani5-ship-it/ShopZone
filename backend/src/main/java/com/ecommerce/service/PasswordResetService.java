package com.ecommerce.service;

import com.ecommerce.entity.PasswordResetToken;
import com.ecommerce.repository.PasswordResetTokenRepository;
import com.ecommerce.repository.CustomerRepository;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import org.springframework.transaction.annotation.Transactional;
@Service
public class PasswordResetService {

    private final PasswordResetTokenRepository tokenRepository;
    private final CustomerRepository customerRepository;
    private final JavaMailSender mailSender;

    public PasswordResetService(
            PasswordResetTokenRepository tokenRepository,
            CustomerRepository customerRepository,
            JavaMailSender mailSender) {

        this.tokenRepository = tokenRepository;
        this.customerRepository = customerRepository;
        this.mailSender = mailSender;
    }

    @Transactional
    public void sendPasswordResetEmail(String email) {

        // Check whether customer exists
        if (!customerRepository.existsByEmail(email)) {
            return;
        }

        // Delete previous reset tokens
        tokenRepository.deleteByEmail(email);

        // Generate secure random token
        SecureRandom secureRandom = new SecureRandom();
        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        String token = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        // Set token expiry to 15 minutes
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setToken(token);
        resetToken.setEmail(email);
        resetToken.setExpiryDate(
                LocalDateTime.now().plusMinutes(15)
        );

        tokenRepository.save(resetToken);

        // Create reset link
        String resetLink =
                "http://localhost:5173/reset-password?token=" + token;

        //String resetLink = "http://10.182.128.124:5173/reset-password?token=" + token;

        // Send email
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("ShopZone - Password Reset");
        message.setText(
                "Hello,\n\n" +
                        "Click the link below to reset your ShopZone password:\n\n" +
                        resetLink +
                        "\n\nThis link expires in 15 minutes.\n\n" +
                        "If you did not request this, ignore this email."
        );

        mailSender.send(message);
    }

    public void resetPassword(
            String token,
            String newPassword,
            String confirmPassword) {

        // Find reset token
        PasswordResetToken resetToken = tokenRepository
                .findByToken(token)
                .orElseThrow(() ->
                        new RuntimeException("Invalid reset link"));

        // Check token expiry
        if (resetToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            tokenRepository.delete(resetToken);
            throw new RuntimeException("Reset link has expired");
        }

        // Check password confirmation
        if (!newPassword.equals(confirmPassword)) {
            throw new RuntimeException("Passwords do not match");
        }

        // Check password length
        if (newPassword.length() < 8) {
            throw new RuntimeException(
                    "Password must contain at least 8 characters");
        }

        // Find customer
        var customer = customerRepository.findByEmail(resetToken.getEmail())
                .orElseThrow(() ->
                        new RuntimeException("Customer not found"));

        // Encrypt and update password
        customer.setPassword(
                new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder()
                        .encode(newPassword)
        );

        customerRepository.save(customer);

        // Delete token after successful password reset
        tokenRepository.delete(resetToken);
    }
}