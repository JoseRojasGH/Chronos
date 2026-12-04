package com.example.chronos.config;

import com.example.chronos.model.Rol;
import com.example.chronos.model.Usuario;
import com.example.chronos.repository.UsuarioRepository;
import com.example.chronos.service.UsuarioService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

// Si no hay ningún administrador, crea el administrador inicial documentado en el README del frontend.
@Component
public class CargaInicialUsuarios implements CommandLineRunner {

    static final String CORREO_ADMIN = "adminduoc@chronos.cl";
    static final String CLAVE_ADMIN = "Duoc2026$#";

    private final UsuarioRepository repositorio;
    private final UsuarioService servicio;

    public CargaInicialUsuarios(UsuarioRepository repositorio, UsuarioService servicio) {
        this.repositorio = repositorio;
        this.servicio = servicio;
    }

    @Override
    public void run(String... args) {
        if (repositorio.countByRol(Rol.ADMIN) > 0) {
            return;
        }
        Usuario admin = new Usuario();
        admin.setNombre("Admin");
        admin.setApellido("Duoc");
        admin.setCorreo(CORREO_ADMIN);
        admin.setContrasena(CLAVE_ADMIN);
        admin.setRol(Rol.ADMIN);
        servicio.crear(admin);
    }
}
