package com.example.chronos.service;

import com.example.chronos.dto.LoginRequest;
import com.example.chronos.dto.RefreshRequest;
import com.example.chronos.dto.RegistroRequest;
import com.example.chronos.dto.TokenResponse;
import com.example.chronos.model.Rol;
import com.example.chronos.model.Usuario;
import com.example.chronos.repository.UsuarioRepository;
import com.example.chronos.security.JwtService;
import io.jsonwebtoken.JwtException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final UsuarioService usuarioService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UsuarioRepository usuarios, UsuarioService usuarioService,
                       PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.usuarios = usuarios;
        this.usuarioService = usuarioService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public TokenResponse login(LoginRequest datos) {
        String correo = UsuarioService.normalizar(datos == null ? null : datos.correo());
        String contrasena = datos == null || datos.contrasena() == null ? "" : datos.contrasena();
        // Mismo mensaje si el correo no existe o la clave es incorrecta: no revela qué correos están registrados.
        Usuario usuario = usuarios.findByCorreo(correo)
                .filter(u -> passwordEncoder.matches(contrasena, u.getContrasena()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos"));
        return emitirTokens(usuario);
    }

    // Registro público: siempre crea un CLIENTE, aunque el JSON pida otro rol.
    public TokenResponse registrar(RegistroRequest datos) {
        Usuario nuevo = new Usuario();
        if (datos != null) {
            nuevo.setNombre(datos.nombre());
            nuevo.setApellido(datos.apellido());
            nuevo.setCorreo(datos.correo());
            nuevo.setContrasena(datos.contrasena());
        }
        nuevo.setRol(Rol.CLIENTE);
        return emitirTokens(usuarioService.crear(nuevo));
    }

    public TokenResponse renovar(RefreshRequest datos) {
        try {
            String correo = jwtService.validar(datos == null ? null : datos.refreshToken(), JwtService.TIPO_REFRESH);
            Usuario usuario = usuarios.findByCorreo(correo)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "El usuario ya no existe"));
            return emitirTokens(usuario);
        } catch (JwtException | IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token inválido o vencido");
        }
    }

    private TokenResponse emitirTokens(Usuario usuario) {
        return TokenResponse.bearer(jwtService.generarAccess(usuario), jwtService.generarRefresh(usuario), usuario);
    }
}
