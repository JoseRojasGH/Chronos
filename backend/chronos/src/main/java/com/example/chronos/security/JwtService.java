package com.example.chronos.security;

import com.example.chronos.model.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Date;

// Genera y verifica los tokens JWT, firmados con HMAC-SHA256.
//   access  -> dura poco (15 min) y se envía en cada petición.
//   refresh -> dura más (7 días) y solo sirve para pedir un access nuevo en /api/auth/refresh.
@Service
public class JwtService {

    public static final String TIPO_ACCESS = "access";
    public static final String TIPO_REFRESH = "refresh";

    private final SecretKey clave;
    private final Duration duracionAccess;
    private final Duration duracionRefresh;

    public JwtService(
            @Value("${chronos.jwt.secreto}") String secreto,
            @Value("${chronos.jwt.minutos-access}") long minutosAccess,
            @Value("${chronos.jwt.dias-refresh}") long diasRefresh) {
        // HMAC-SHA256 exige una clave de al menos 32 bytes; si es más corta, Keys lanza un error al arrancar.
        this.clave = Keys.hmacShaKeyFor(secreto.getBytes(StandardCharsets.UTF_8));
        this.duracionAccess = Duration.ofMinutes(minutosAccess);
        this.duracionRefresh = Duration.ofDays(diasRefresh);
    }

    public String generarAccess(Usuario usuario) {
        return generar(usuario, TIPO_ACCESS, duracionAccess);
    }

    public String generarRefresh(Usuario usuario) {
        return generar(usuario, TIPO_REFRESH, duracionRefresh);
    }

    private String generar(Usuario usuario, String tipo, Duration duracion) {
        Date ahora = new Date();
        return Jwts.builder()
                .subject(usuario.getCorreo())
                .claim("rol", usuario.getRol().name())
                .claim("tipo", tipo)
                .issuedAt(ahora)
                .expiration(new Date(ahora.getTime() + duracion.toMillis()))
                .signWith(clave)
                .compact();
    }

    // Devuelve el correo del token si la firma es válida, no venció y es del tipo esperado.
    // En cualquier otro caso lanza JwtException.
    public String validar(String token, String tipoEsperado) {
        Claims claims = Jwts.parser()
                .verifyWith(clave)
                .build()
                .parseSignedClaims(token)
                .getPayload();
        if (!tipoEsperado.equals(claims.get("tipo", String.class))) {
            throw new JwtException("Tipo de token incorrecto");
        }
        return claims.getSubject();
    }
}
