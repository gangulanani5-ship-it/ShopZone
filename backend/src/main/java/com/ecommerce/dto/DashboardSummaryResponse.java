package com.ecommerce.dto;

import com.ecommerce.entity.CustomerOrder;
import java.math.BigDecimal;
import java.util.List;

public class DashboardSummaryResponse {

    private long totalProducts;
    private long totalOrders;
    private BigDecimal totalRevenue;
    private long pendingOrders;
    private List<CustomerOrder> recentOrders;

    public DashboardSummaryResponse(
            long totalProducts,
            long totalOrders,
            BigDecimal totalRevenue,
            long pendingOrders,
            List<CustomerOrder> recentOrders) {

        this.totalProducts = totalProducts;
        this.totalOrders = totalOrders;
        this.totalRevenue = totalRevenue;
        this.pendingOrders = pendingOrders;
        this.recentOrders = recentOrders;
    }

    public long getTotalProducts() {
        return totalProducts;
    }

    public long getTotalOrders() {
        return totalOrders;
    }

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public long getPendingOrders() {
        return pendingOrders;
    }

    public List<CustomerOrder> getRecentOrders() {
        return recentOrders;
    }
}