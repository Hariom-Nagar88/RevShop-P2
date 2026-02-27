package com.revshop.service;
import com.revshop.dto.response.SalesAnalyticsResponse;
public interface SellerService {
    SalesAnalyticsResponse getSalesAnalytics(Long sellerId);
}
