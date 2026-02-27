package com.revshop.service;
import com.revshop.dto.request.*;
import com.revshop.dto.response.AuthResponse;
public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
}
