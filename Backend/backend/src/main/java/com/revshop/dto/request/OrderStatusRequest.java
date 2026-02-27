package com.revshop.dto.request;
import com.revshop.enums.OrderStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
@Data
public class OrderStatusRequest {
    @NotNull private OrderStatus status;
}
