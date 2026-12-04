package com.example.chronos.service;

import com.example.chronos.model.Rol;
import com.example.chronos.model.Usuario;
import com.example.chronos.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

// Lógica de negocio de usuarios. Mismas reglas que tenía el frontend con localStorage:
//   - correo único, sin mayúsculas ni espacios
//   - nunca puede quedar el sistema sin administradores
@Service
public class UsuarioService {

    public static final String MENSAJE_ULTIMO_ADMIN =
            "No se puede dejar el sistema sin administradores. Crea otro administrador antes de hacer este cambio.";

    private final UsuarioRepository repositorio;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository repositorio, PasswordEncoder passwordEncoder) {
        this.repositorio = repositorio;
        this.passwordEncoder = passwordEncoder;
    }

    public List<Usuario> listar() {
        return repositorio.findAll();
    }

    public Usuario obtenerPorId(Long id) {
        return repositorio.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No existe el usuario con id " + id));
    }

    public Usuario crear(Usuario datos) {
        validarDatos(datos, true);
        String correo = normalizar(datos.getCorreo());
        if (repositorio.existsByCorreo(correo)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un usuario con ese correo");
        }
        Usuario nuevo = new Usuario();
        nuevo.setNombre(datos.getNombre().trim());
        nuevo.setApellido(datos.getApellido().trim());
        nuevo.setCorreo(correo);
        nuevo.setContrasena(passwordEncoder.encode(datos.getContrasena()));
        nuevo.setRol(datos.getRol() == null ? Rol.CLIENTE : datos.getRol());
        nuevo.setFechaCreacion(LocalDateTime.now());
        return repositorio.save(nuevo);
    }

    public Usuario actualizar(Long id, Usuario datos) {
        Usuario existente = obtenerPorId(id);
        validarDatos(datos, false);
        String correo = normalizar(datos.getCorreo());
        repositorio.findByCorreo(correo)
                .filter(otro -> !otro.getId().equals(id))
                .ifPresent(otro -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un usuario con ese correo");
                });

        Rol rolNuevo = datos.getRol() == null ? existente.getRol() : datos.getRol();
        if (existente.getRol() == Rol.ADMIN && rolNuevo != Rol.ADMIN && esUltimoAdmin()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, MENSAJE_ULTIMO_ADMIN);
        }

        existente.setNombre(datos.getNombre().trim());
        existente.setApellido(datos.getApellido().trim());
        existente.setCorreo(correo);
        existente.setRol(rolNuevo);
        // Contraseña vacía al editar = se mantiene la actual.
        if (datos.getContrasena() != null && !datos.getContrasena().isBlank()) {
            validarContrasena(datos.getContrasena());
            existente.setContrasena(passwordEncoder.encode(datos.getContrasena()));
        }
        return repositorio.save(existente);
    }

    public void eliminar(Long id) {
        Usuario existente = obtenerPorId(id);
        if (existente.getRol() == Rol.ADMIN && esUltimoAdmin()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, MENSAJE_ULTIMO_ADMIN);
        }
        repositorio.delete(existente);
    }

    public static String normalizar(String correo) {
        return correo == null ? "" : correo.trim().toLowerCase();
    }

    private boolean esUltimoAdmin() {
        return repositorio.countByRol(Rol.ADMIN) <= 1;
    }

    private void validarDatos(Usuario datos, boolean exigirContrasena) {
        if (datos == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Faltan los datos del usuario");
        }
        if (datos.getNombre() == null || datos.getNombre().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre es obligatorio");
        }
        if (datos.getApellido() == null || datos.getApellido().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El apellido es obligatorio");
        }
        String correo = normalizar(datos.getCorreo());
        if (!correo.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El correo no es válido");
        }
        if (exigirContrasena) {
            validarContrasena(datos.getContrasena());
        }
    }

    private void validarContrasena(String contrasena) {
        if (contrasena == null || contrasena.length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña debe tener al menos 8 caracteres");
        }
    }
}
