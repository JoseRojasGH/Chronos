// Administración de usuarios contra la API (/api/usuarios, solo ADMIN).
// Las reglas de negocio viven en el backend: correo único, no dejar el sistema sin administradores,
// contraseña cifrada. Si alguna no se cumple, apiFetch lanza un Error con el mensaje del backend.
import { apiFetch } from './apiClient';

export function obtenerTodos() {
  return apiFetch('/usuarios');
}

export function obtenerPorId(id) {
  return apiFetch(`/usuarios/${id}`);
}

export function crear({ nombre, apellido, correo, contrasena, rol }) {
  return apiFetch('/usuarios', {
    method: 'POST',
    body: { nombre, apellido, correo, contrasena, rol },
  });
}

// Contraseña vacía = el backend conserva la actual.
export function actualizar(id, { nombre, apellido, correo, contrasena, rol }) {
  return apiFetch(`/usuarios/${id}`, {
    method: 'PUT',
    body: { nombre, apellido, correo, contrasena: contrasena || '', rol },
  });
}

export function eliminar(id) {
  return apiFetch(`/usuarios/${id}`, { method: 'DELETE' });
}
