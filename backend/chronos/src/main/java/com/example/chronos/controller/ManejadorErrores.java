package com.example.chronos.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

// Convierte las reglas de negocio que fallan (ResponseStatusException en los servicios)
// en una respuesta JSON que SIEMPRE incluye el mensaje, sin depender de la configuración
// de errores de Spring Boot. El frontend lo muestra tal cual (apiClient.js lee "message").
//   { "timestamp", "status", "error", "message", "path" }
@RestControllerAdvice
public class ManejadorErrores {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> reglaDeNegocio(ResponseStatusException ex, HttpServletRequest request) {
        HttpStatusCode estado = ex.getStatusCode();
        HttpStatus conocido = HttpStatus.resolve(estado.value());

        Map<String, Object> cuerpo = new LinkedHashMap<>();
        cuerpo.put("timestamp", Instant.now().toString());
        cuerpo.put("status", estado.value());
        cuerpo.put("error", conocido != null ? conocido.getReasonPhrase() : estado.toString());
        cuerpo.put("message", ex.getReason());
        cuerpo.put("path", request.getRequestURI());
        return ResponseEntity.status(estado).body(cuerpo);
    }
}
