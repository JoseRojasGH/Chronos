package com.example.chronos.dto;

import com.example.chronos.model.Usuario;

// Respuesta de login, registro y refresh: los dos tokens y los datos públicos del usuario.
public record TokenResponse(String accessToken, String refreshToken, String tipo, Usuario usuario) {

    public static TokenResponse bearer(String accessToken, String refreshToken, Usuario usuario) {
        return new TokenResponse(accessToken, refreshToken, "Bearer", usuario);
    }
}
