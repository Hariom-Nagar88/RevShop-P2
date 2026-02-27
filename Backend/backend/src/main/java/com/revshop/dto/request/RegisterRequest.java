package com.revshop.dto.request;
import com.revshop.enums.Role;
import jakarta.validation.constraints.*;
import lombok.Data;
@Data
public class RegisterRequest {
    @NotBlank private String name;
    @Email @NotBlank private String email;
    @NotBlank @Size(min=6) private String password;
    @Pattern(regexp="^[0-9]{10}$", message="Mobile must be 10 digits") private String mobile;
    private String businessName;
    @NotNull private Role role;
}
