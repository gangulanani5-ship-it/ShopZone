package com.ecommerce.service;

import com.ecommerce.dto.DashboardSummaryResponse;
import com.ecommerce.entity.CustomerOrder;
import com.ecommerce.repository.CustomerOrderRepository;
import com.ecommerce.repository.ProductRepository;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class DashboardService {

    private final ProductRepository productRepository;
    private final CustomerOrderRepository customerOrderRepository;

    public DashboardService(
            ProductRepository productRepository,
            CustomerOrderRepository customerOrderRepository) {

        this.productRepository = productRepository;
        this.customerOrderRepository = customerOrderRepository;
    }

    public DashboardSummaryResponse getDashboardSummary() {

        long totalProducts = productRepository.count();

        List<CustomerOrder> allOrders =
                customerOrderRepository.findAll();

        long totalOrders = allOrders.size();

        long pendingOrders = allOrders.stream()
                .filter(order -> "PLACED".equalsIgnoreCase(order.getStatus()))
                .count();

        BigDecimal totalRevenue = allOrders.stream()
                .filter(order ->
                        !"CANCELLED".equalsIgnoreCase(order.getStatus()))
                .map(CustomerOrder::getTotalAmount)
                .filter(amount -> amount != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<CustomerOrder> recentOrders =
                customerOrderRepository.findAll(
                        PageRequest.of(
                                0,
                                5,
                                Sort.by(Sort.Direction.DESC, "orderDate")
                        )
                ).getContent();

        return new DashboardSummaryResponse(
                totalProducts,
                totalOrders,
                totalRevenue,
                pendingOrders,
                recentOrders
        );
    }
}