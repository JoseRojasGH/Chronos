package com.example.chronos.service;

import com.example.chronos.model.Usuario;
import com.example.chronos.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.List;
import java.util.Locale;
import java.nio.charset.StandardCharsets;

@Service
public class UsuarioService {

    private final UsuarioRepository repository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public UsuarioService(UsuarioRepository repository) {
        this.repository = repository;
    }

    public List<Usuario> obtenerTodos() {
        return repository.findAll();
    }

    public Usuario obtenerPorId(String id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Usuario no encontrado"));
    }

    public Usuario crear(Usuario usuario) {

        validarDatos(usuario);
        validarCorreoDuplicado(usuario.getCorreo(), null);
        validarContrasena(usuario.getContrasena());

        usuario.setId(null);
        usuario.setFechaCreacion(null);
        usuario.setContrasena(encoder.encode(usuario.getContrasena()));

        return repository.save(usuario);
    }

    public Usuario actualizar(String id, Usuario datos) {

        Usuario usuario = obtenerPorId(id);

        validarDatos(datos);
        validarCorreoDuplicado(datos.getCorreo(), id);

        if ("admin".equals(usuario.getRol())
                && !"admin".equals(datos.getRol())) {
            validarUltimoAdmin();
        }

        usuario.setNombre(datos.getNombre());
        usuario.setApellido(datos.getApellido());
        usuario.setCorreo(datos.getCorreo());
        usuario.setRol(datos.getRol());

        if (datos.getContrasena() != null
                && !datos.getContrasena().isEmpty()) {

            validarContrasena(datos.getContrasena());
            usuario.setContrasena(encoder.encode(datos.getContrasena()));
        }

        return repository.save(usuario);
    }

    public void eliminar(String id) {

        Usuario usuario = obtenerPorId(id);

        if ("admin".equals(usuario.getRol())) {
            validarUltimoAdmin();
        }

        repository.deleteById(id);
    }

    private void validarDatos(Usuario usuario) {

        if (usuario.getNombre() == null
                || !usuario.getNombre().trim().matches("[A-Za-zÁÉÍÓÚáéíóúÑñÜü '-]{2,50}")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Nombre inválido");
        }

        if (usuario.getApellido() == null
                || !usuario.getApellido().trim().matches("[A-Za-zÁÉÍÓÚáéíóúÑñÜü '-]{2,50}")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Apellido inválido");
        }

        if (usuario.getCorreo() == null
                || !usuario.getCorreo().trim().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$")
                || usuario.getCorreo().trim().length() > 255) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Correo inválido");
        }

        if (!"admin".equals(usuario.getRol())
                && !"cliente".equals(usuario.getRol())
                && !"vendedor".equals(usuario.getRol())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Rol inválido");
        }

        usuario.setNombre(usuario.getNombre().trim());
        usuario.setApellido(usuario.getApellido().trim());
        usuario.setCorreo(usuario.getCorreo().trim().toLowerCase(Locale.ROOT));
    }

    private void validarContrasena(String contrasena) {

        if (contrasena == null
                || !contrasena.matches("^(?=.*[A-Z])(?=.*\\d).{8,}$")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número");
        }

        if (contrasena.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Contraseña demasiado larga");
        }
    }

    private void validarCorreoDuplicado(String correo, String id) {

        for (Usuario usuario : repository.findAll()) {

            if (usuario.getCorreo().equalsIgnoreCase(correo)
                    && !usuario.getId().equals(id)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "El correo ya está registrado");
            }
        }
    }

    private void validarUltimoAdmin() {

        int cantidad = 0;

        for (Usuario usuario : repository.findAll()) {

            if ("admin".equals(usuario.getRol())) {
                cantidad++;
            }
        }

        if (cantidad <= 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No se puede dejar el sistema sin administradores");
        }
    }
}