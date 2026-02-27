package com.revshop.dto.request;
import com.revshop.enums.PaymentMethod;
import jakarta.validation.constraints.*;
import lombok.Data;
@Data
public class CheckoutRequest {
    @NotBlank private String shippingAddress;
    @NotBlank private String billingAddress;
    @NotNull private PaymentMethod paymentMethod;
}
