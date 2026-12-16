package com.ecommerce.service;

import com.ecommerce.entity.Customer;
import com.ecommerce.entity.EmailVerificationToken;
import com.ecommerce.repository.EmailVerificationTokenRepository;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class EmailVerificationService {

    private final EmailVerificationTokenRepository tokenRepository;
    private final JavaMailSender mailSender;

    public EmailVerificationService(
            EmailVerificationTokenRepository tokenRepository,
            JavaMailSender mailSender) {

        this.tokenRepository = tokenRepository;
        this.mailSender = mailSender;
    }

    @Transactional
    public String createVerificationToken(Customer customer) {

        // Delete previous verification token
        tokenRepository.deleteByCustomerId(customer.getId());

        // Generate unique token
        String token = UUID.randomUUID().toString();

        // Set expiry to 24 hours
        LocalDateTime expiryDate =
                LocalDateTime.now().plusHours(24);

        // Create verification token
        EmailVerificationToken verificationToken =
                new EmailVerificationToken(
                        token,
                        customer,
                        expiryDate
                );

        // Save token
        tokenRepository.save(verificationToken);

        return token;
    }

    @Transactional
    public void sendVerificationEmail(Customer customer) {

        // Generate and save verification token
        String token = createVerificationToken(customer);

        // Create verification link
        String verificationLink =
                "http://localhost:5173/verify-email?token=" + token;

        // Prepare email
        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(customer.getEmail());

        message.setSubject("ShopZone - Verify Your Email");

        message.setText(
                "Hello " + customer.getFullName() + ",\n\n" +
                        "Welcome to ShopZone!\n\n" +
                        "Please click the link below to verify your email address:\n\n" +
                        verificationLink + "\n\n" +
                        "This verification link expires in 24 hours.\n\n" +
                        "If you did not create this account, please ignore this email.\n\n" +
                        "Thank you,\n" +
                        "ShopZone Team"
        );

        // Send email
        mailSender.send(message);
        //System.out.println("Verification email sent to: " + customer.getEmail());
    }


    @Transactional
    public void verifyEmail(String token) {

        // Find verification token
        EmailVerificationToken verificationToken =
                tokenRepository.findByToken(token)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invalid verification link"));

        // Check token expiration
        if (verificationToken.getExpiryDate()
                .isBefore(LocalDateTime.now())) {

            tokenRepository.delete(verificationToken);

            throw new RuntimeException(
                    "Verification link has expired");
        }

        // Get customer
        Customer customer = verificationToken.getCustomer();

        // Activate customer account
        customer.setEnabled(true);

        // Delete token after successful verification
        tokenRepository.delete(verificationToken);
    }

}
