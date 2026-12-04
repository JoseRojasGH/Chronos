package com.example.chronos.security;

import com.example.chronos.repository.UsuarioRepository;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

// Se ejecuta una vez por petición. Si trae "Authorization: Bearer <token>" y el token es válido,
// marca la petición como autenticada con el rol del usuario.
// El rol se lee de la base de datos, no del token: si a alguien le quitan el rol ADMIN
// o lo eliminan, pierde el acceso de inmediato aunque su token siga vigente.
// No es @Component a propósito: así solo corre dentro de la cadena de Spring Security
// (ver SeguridadConfig) y Spring Boot no lo registra además como filtro global.
public class JwtFiltro extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UsuarioRepository usuarios;

    public JwtFiltro(JwtService jwtService, UsuarioRepository usuarios) {
        this.jwtService = jwtService;
        this.usuarios = usuarios;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String cabecera = request.getHeader("Authorization");
        if (cabecera != null && cabecera.startsWith("Bearer ")) {
            try {
                String correo = jwtService.validar(cabecera.substring(7), JwtService.TIPO_ACCESS);
                usuarios.findByCorreo(correo).ifPresent(usuario -> {
                    var autoridades = List.of(new SimpleGrantedAuthority("ROLE_" + usuario.getRol().name()));
                    var autenticacion = new UsernamePasswordAuthenticationToken(usuario, null, autoridades);
                    SecurityContextHolder.getContext().setAuthentication(autenticacion);
                });
            } catch (JwtException | IllegalArgumentException e) {
                // Token vencido, alterado o de tipo refresh: la petición sigue sin autenticar
                // y Spring Security responde 401 si el recurso lo exige.
                SecurityContextHolder.clearContext();
            }
        }
        chain.doFilter(request, response);
    }
}
