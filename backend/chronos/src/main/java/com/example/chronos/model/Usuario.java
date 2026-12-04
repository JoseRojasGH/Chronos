package com.example.chronos.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import java.time.Instant;
import java.util.UUID;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "usuarios")
@Getter
@Setter
@NoArgsConstructor
public class Usuario {

    @Id
    private String id;

    @Column(nullable = false, length = 50)
    private String nombre;

    @Column(nullable = false, length = 50)
    private String apellido;

    @Column(nullable = false, unique = true)
    private String correo;

    @Column(nullable = false)
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String contrasena;

    @Column(nullable = false)
    private String rol = "cliente";

    @Column(nullable = false)
    private Instant fechaCreacion;

    @PrePersist
    public void antesDeGuardar() {
        if (id == null) {
            id = UUID.randomUUID().toString();
        }

        if (fechaCreacion == null) {
            fechaCreacion = Instant.now();
        }
    }
}