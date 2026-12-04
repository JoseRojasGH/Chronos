package com.example.chronos.config;

import com.example.chronos.model.Producto;
import com.example.chronos.repository.ProductoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

// Carga los 12 relojes del catálogo solo si la tabla está vacía.
// Los nombres deben coincidir con IMAGENES_RELOJES del frontend para que se vea la imagen.
@Component
public class CargaInicialProductos implements CommandLineRunner {

    private final ProductoRepository repositorio;

    public CargaInicialProductos(ProductoRepository repositorio) {
        this.repositorio = repositorio;
    }

    @Override
    public void run(String... args) {
        if (repositorio.count() > 0) {
            return;
        }
        repositorio.saveAll(List.of(
                new Producto("Michael Kors", 199990, "Estilo moderno y sofisticado. Cronógrafo con caja de acero inoxidable y diseño icónico"),
                new Producto("Rolex", 8990000, "Rendimiento y elegancia en una pieza legendaria. Resistente al agua hasta 300 metros"),
                new Producto("Tommy Hilfiger", 149990, "Diseño deportivo y elegante, correa de cuero, cronógrafo y detalles en los colores icónicos"),
                new Producto("Armani", 390990, "Diseño moderno y sofisticado. Cronógrafo con caja de acero inoxidable y estilo icónico"),
                new Producto("Casio", 59990, "Diseño elegante. Cronógrafo con precisión japonesa y resistente al agua"),
                new Producto("Seiko", 249990, "Reloj automático de buceo. Cronógrafo con resistencia al agua de 200 metros"),
                new Producto("Fossil", 129990, "Estilo clásico y moderno. Cronógrafo con caja de acero inoxidable y correa de cuero"),
                new Producto("Guess", 179990, "Cronógrafo moderno y elegante. Diseño con caja de acero inoxidable, esfera azul y brazalete metálico"),
                new Producto("Citizen", 299990, "Cronógrafo deportivo y elegante. Funciona con tecnología Eco-Drive, se carga con la luz y no requiere cambio de batería"),
                new Producto("Diesel", 159990, "Estilo urbano y rebelde. Cronógrafo con caja de acero inoxidable y diseño icónico"),
                new Producto("Swatch", 89990, "Reloj de origen suizo. Diseño moderno icónico, ligero y colorido"),
                new Producto("Tissot", 450990, "Cronógrafo elegante. Diseño suizo con caja de acero inoxidable")
        ));
    }
}
