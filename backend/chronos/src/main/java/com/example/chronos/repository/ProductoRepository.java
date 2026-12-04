package com.example.chronos.repository;

import com.example.chronos.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;

// Acceso a la tabla producto. JpaRepository ya trae findAll, findById, save, deleteById, etc.
public interface ProductoRepository extends JpaRepository<Producto, Long> {
}
