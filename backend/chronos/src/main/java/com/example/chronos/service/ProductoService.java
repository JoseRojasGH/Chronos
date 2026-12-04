package com.example.chronos.service;

import com.example.chronos.model.Producto;
import com.example.chronos.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

// Lógica de negocio de productos. El controlador no valida nada: todo pasa por aquí.
@Service
public class ProductoService {

    private final ProductoRepository repositorio;

    public ProductoService(ProductoRepository repositorio) {
        this.repositorio = repositorio;
    }

    public List<Producto> listar() {
        return repositorio.findAll();
    }

    public Producto obtenerPorId(Long id) {
        return repositorio.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "No existe el producto con id " + id));
    }

    public Producto crear(Producto datos) {
        validar(datos);
        Producto nuevo = new Producto(datos.getNombre().trim(), datos.getPrecio(), datos.getDescripcion().trim());
        return repositorio.save(nuevo);
    }

    public Producto actualizar(Long id, Producto datos) {
        Producto existente = obtenerPorId(id);
        validar(datos);
        existente.setNombre(datos.getNombre().trim());
        existente.setPrecio(datos.getPrecio());
        existente.setDescripcion(datos.getDescripcion().trim());
        return repositorio.save(existente);
    }

    public void eliminar(Long id) {
        if (!repositorio.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No existe el producto con id " + id);
        }
        repositorio.deleteById(id);
    }

    // Reglas de negocio: las mismas que ya validaba el frontend.
    private void validar(Producto datos) {
        if (datos == null || datos.getNombre() == null || datos.getNombre().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre es obligatorio");
        }
        if (datos.getDescripcion() == null || datos.getDescripcion().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La descripción es obligatoria");
        }
        if (datos.getPrecio() == null || datos.getPrecio() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El precio debe ser mayor a 0");
        }
    }
}
