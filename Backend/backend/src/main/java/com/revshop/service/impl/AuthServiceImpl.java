package com.revshop.service.impl;

import com.revshop.dto.request.*;
import com.revshop.dto.response.AuthResponse;
import com.revshop.entity.User;
import com.revshop.exception.BadRequestException;
import com.revshop.repository.UserRepository;
import com.revshop.security.*;
import com.revshop.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;

    @Override
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered: " + request.getEmail());
        }
        User user = User.builder()
            .name(request.getName())
            .email(request.getEmail())
            .password(passwordEncoder.encode(request.getPassword()))
            .mobile(request.getMobile())
            .businessName(request.getBusinessName())
            .role(request.getRole())
            .build();
        user = userRepository.save(user);
        Authentication auth = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        String token = tokenProvider.generateToken(auth);
        return AuthResponse.builder()
            .token(token).type("Bearer").expiresIn(tokenProvider.getExpirationMs())
            .role(user.getRole()).userId(user.getId()).name(user.getName()).email(user.getEmail())
            .build();
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        String token = tokenProvider.generateToken(auth);
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        User user = userRepository.findById(principal.getId()).orElseThrow();
        return AuthResponse.builder()
            .token(token).type("Bearer").expiresIn(tokenProvider.getExpirationMs())
            .role(user.getRole()).userId(user.getId()).name(user.getName()).email(user.getEmail())
            .build();
    }
}
