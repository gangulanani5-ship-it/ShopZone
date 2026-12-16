package com.ecommerce.service;

import com.ecommerce.dto.OrderItemRequest;
import com.ecommerce.dto.PlaceOrderRequest;
import com.ecommerce.entity.CustomerOrder;
import com.ecommerce.entity.OrderItem;
import com.ecommerce.entity.Product;
import com.ecommerce.repository.CustomerOrderRepository;
import com.ecommerce.repository.ProductRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;
import java.util.List;
import java.util.Locale;

@Service
public class OrderService {

    private final CustomerOrderRepository customerOrderRepository;
    private final ProductRepository productRepository;

    private static final BigDecimal DELIVERY_CHARGE =
            new BigDecimal("50.00");

    public OrderService(
            CustomerOrderRepository customerOrderRepository,
            ProductRepository productRepository) {

        this.customerOrderRepository = customerOrderRepository;
        this.productRepository = productRepository;
    }

    public List<CustomerOrder> getAllOrders() {
        return customerOrderRepository.findAll();
    }

    public List<CustomerOrder> getOrdersByEmail(String email) {
        return customerOrderRepository.findByEmail(email);
    }

    @Transactional
    public CustomerOrder placeOrder(PlaceOrderRequest request) {

        CustomerOrder order = new CustomerOrder();

        order.setFullName(request.getFullName());
        order.setEmail(request.getEmail());
        order.setPhone(request.getPhone());
        order.setAddress(request.getAddress());
        order.setCity(request.getCity());
        order.setPincode(request.getPincode());

        BigDecimal subtotal = BigDecimal.ZERO;
        Set<Long> processedProductIds = new HashSet<>();

        for (OrderItemRequest itemRequest : request.getItems()) {

            Long productId = itemRequest.getProductId();
            Integer requestedQuantity = itemRequest.getQuantity();

            if (!processedProductIds.add(productId)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Duplicate product in order: " + productId
                );
            }

            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Product not found: " + productId
                    ));

            if (product.getQuantity() < requestedQuantity) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Insufficient stock for: " + product.getName()
                );
            }

            BigDecimal unitPrice =
                    BigDecimal.valueOf(product.getPrice());

            BigDecimal lineTotal =
                    unitPrice.multiply(
                            BigDecimal.valueOf(requestedQuantity)
                    );

            OrderItem orderItem = new OrderItem();

            orderItem.setProductId(product.getId());
            orderItem.setProductName(product.getName());
            orderItem.setUnitPrice(unitPrice);
            orderItem.setQuantity(requestedQuantity);
            orderItem.setLineTotal(lineTotal);

            order.addItem(orderItem);

            subtotal = subtotal.add(lineTotal);

            product.setQuantity(
                    product.getQuantity() - requestedQuantity
            );

            productRepository.save(product);
        }

        order.setSubtotal(subtotal);
        order.setDeliveryCharge(DELIVERY_CHARGE);
        order.setTotalAmount(subtotal.add(DELIVERY_CHARGE));

        return customerOrderRepository.save(order);
    }

    public CustomerOrder getOrderById(Long id) {

        return customerOrderRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Order not found with ID: " + id
                        )
                );
    }

    @Transactional
    public CustomerOrder updateOrderStatus(Long orderId, String newStatus) {

        CustomerOrder order = getOrderById(orderId);

        if (newStatus == null || newStatus.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Order status cannot be empty"
            );
        }

        Set<String> allowedStatuses = Set.of(
                "PLACED",
                "SHIPPED",
                "DELIVERED",
                "CANCELLED"
        );

        String status = newStatus.trim().toUpperCase(Locale.ROOT);

        if (!allowedStatuses.contains(status)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid order status"
            );
        }

        order.setStatus(status);

        return customerOrderRepository.save(order);
    }
}
