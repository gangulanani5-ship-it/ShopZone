package com.ecommerce.service;

import com.ecommerce.dto.CustomerRegisterRequest;
import com.ecommerce.entity.Customer;
import com.ecommerce.repository.CustomerRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.ecommerce.security.JwtUtil;
import com.ecommerce.dto.CustomerProfileUpdateRequest;
import com.ecommerce.dto.CustomerPasswordUpdateRequest;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final EmailVerificationService emailVerificationService;

    public CustomerService(
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil,
            EmailVerificationService emailVerificationService
            ) {

        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.emailVerificationService = emailVerificationService;
    }

    public Customer registerCustomer(CustomerRegisterRequest request) {

        if (customerRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email is already registered");
        }

        Customer customer = new Customer();

        customer.setFullName(request.getFullName());
        customer.setEmail(request.getEmail());
        customer.setPhone(request.getPhone());

        // Encrypt password using BCrypt
        customer.setPassword(
                passwordEncoder.encode(request.getPassword())
        );

        customer.setRole("CUSTOMER");

        // Save customer with account disabled
        Customer savedCustomer = customerRepository.save(customer);

        // Send verification email
        emailVerificationService.sendVerificationEmail(savedCustomer);

        return savedCustomer;
    }


    public boolean loginCustomer(String email, String password) {

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Customer not found"));

        // Check email verification
        if (!customer.isEnabled()) {
            throw new RuntimeException(
                    "Please verify your email before logging in");
        }

        // Check password
        return passwordEncoder.matches(
                password,
                customer.getPassword()
        );
    }


    public Customer getAuthenticatedCustomer(String email, String password) {
        Customer customer = customerRepository.findByEmail(email)
                .orElse(null);

        if (customer == null) {
            return null;
        }

        if (!customer.isEnabled()) {
            throw new RuntimeException(
                    "Please verify your email before logging in");
        }

        if (!passwordEncoder.matches(password, customer.getPassword())) {
            return null;
        }

        return customer;
    }

    public String generateLoginToken(String email, String role) {
        return jwtUtil.generateToken(email, role);
    }


    public Customer getCustomerByEmail(String email) {
        return customerRepository.findByEmail(email)
                .orElse(null);
    }


    public Customer updateCustomerProfile(
            String email,
            CustomerProfileUpdateRequest request) {

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Customer not found"));

        customer.setFullName(request.getFullName());
        customer.setPhone(request.getPhone());

        return customerRepository.save(customer);
    }

    public void updateCustomerPassword(
            String email,
            CustomerPasswordUpdateRequest request) {

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Customer not found"));

        // Verify current password
        if (!passwordEncoder.matches(
                request.getCurrentPassword(),
                customer.getPassword())) {

            throw new RuntimeException("Current password is incorrect");
        }

        // Check new password confirmation
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("New passwords do not match");
        }

        // Prevent using the same password
        if (passwordEncoder.matches(
                request.getNewPassword(),
                customer.getPassword())) {

            throw new RuntimeException(
                    "New password must be different from current password");
        }

        // Encrypt and save new password
        customer.setPassword(
                passwordEncoder.encode(request.getNewPassword())
        );

        customerRepository.save(customer);
    }


}
