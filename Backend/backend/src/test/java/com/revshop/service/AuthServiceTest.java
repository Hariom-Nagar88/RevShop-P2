package com.revshop.service;

import com.revshop.dto.request.LoginRequest;
import com.revshop.dto.request.RegisterRequest;
import com.revshop.dto.response.AuthResponse;
import com.revshop.entity.User;
import com.revshop.enums.Role;
import com.revshop.exception.BadRequestException;
import com.revshop.repository.UserRepository;
import com.revshop.security.*;
import com.revshop.service.impl.AuthServiceImpl;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock UserRepository userRepository;
    @Mock PasswordEncoder passwordEncoder;
    @Mock AuthenticationManager authenticationManager;
    @Mock JwtTokenProvider tokenProvider;
    @InjectMocks AuthServiceImpl authService;

    @Test
    void register_Success() {
        RegisterRequest req = new RegisterRequest();
        req.setName("Test"); req.setEmail("test@test.com");
        req.setPassword("pass123"); req.setRole(Role.BUYER);

        when(userRepository.existsByEmail("test@test.com")).thenReturn(false);
        when(passwordEncoder.encode("pass123")).thenReturn("encoded");
        User saved = User.builder().id(1L).name("Test").email("test@test.com")
            .password("encoded").role(Role.BUYER).build();
        when(userRepository.save(any())).thenReturn(saved);
        Authentication auth = mock(Authentication.class);
        UserPrincipal principal = mock(UserPrincipal.class);
        when(principal.getId()).thenReturn(1L);
        when(auth.getPrincipal()).thenReturn(principal);
        when(authenticationManager.authenticate(any())).thenReturn(auth);
        when(tokenProvider.generateToken(auth)).thenReturn("jwt-token");
        when(tokenProvider.getExpirationMs()).thenReturn(86400000L);
        when(userRepository.findById(1L)).thenReturn(java.util.Optional.of(saved));

        AuthResponse response = authService.register(req);

        assertNotNull(response);
        assertEquals("jwt-token", response.getToken());
        assertEquals(Role.BUYER, response.getRole());
    }

    @Test
    void register_DuplicateEmail_ThrowsException() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("existing@test.com"); req.setRole(Role.BUYER);
        when(userRepository.existsByEmail("existing@test.com")).thenReturn(true);
        assertThrows(BadRequestException.class, () -> authService.register(req));
    }

    @Test
    void login_Success() {
        LoginRequest req = new LoginRequest();
        req.setEmail("test@test.com"); req.setPassword("pass123");

        Authentication auth = mock(Authentication.class);
        UserPrincipal principal = mock(UserPrincipal.class);
        when(principal.getId()).thenReturn(1L);
        when(auth.getPrincipal()).thenReturn(principal);
        when(authenticationManager.authenticate(any())).thenReturn(auth);
        when(tokenProvider.generateToken(auth)).thenReturn("jwt-token");
        when(tokenProvider.getExpirationMs()).thenReturn(86400000L);
        User user = User.builder().id(1L).name("Test").email("test@test.com").role(Role.BUYER).build();
        when(userRepository.findById(1L)).thenReturn(java.util.Optional.of(user));

        AuthResponse response = authService.login(req);
        assertNotNull(response);
        assertEquals("jwt-token", response.getToken());
    }
}
