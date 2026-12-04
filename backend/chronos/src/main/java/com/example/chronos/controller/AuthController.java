package com.example.chronos.controller;

import com.example.chronos.dto.LoginRequest;
import com.example.chronos.dto.RefreshRequest;
import com.example.chronos.dto.RegistroRequest;
import com.example.chronos.dto.TokenResponse;
import com.example.chronos.model.Usuario;
import com.example.chronos.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticación", description = "Login, registro y renovación de tokens JWT")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    @Operation(summary = "Iniciar sesión: devuelve accessToken (15 min) y refreshToken (7 días)")
    public TokenResponse login(@RequestBody LoginRequest datos) {
        return authService.login(datos);
    }

    @PostMapping("/registro")
    @Operation(summary = "Registrar un cliente nuevo e iniciar su sesión")
    public ResponseEntity<TokenResponse> registro(@RequestBody RegistroRequest datos) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registrar(datos));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Renovar los tokens con un refreshToken válido")
    public TokenResponse refresh(@RequestBody RefreshRequest datos) {
        return authService.renovar(datos);
    }

    @GetMapping("/me")
    @Operation(summary = "Datos del usuario dueño del token")
    public Usuario me(@AuthenticationPrincipal Usuario usuario) {
        return usuario;
    }
}
