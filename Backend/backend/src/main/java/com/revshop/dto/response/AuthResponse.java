package com.revshop.dto.response;
import com.revshop.enums.Role;
import lombok.*;
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AuthResponse {
    private String token;
    private String type = "Bearer";
    private Long expiresIn;
    private Role role;
    private Long userId;
    private String name;
    private String email;
}
