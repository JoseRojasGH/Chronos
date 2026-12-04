// Sesión del usuario contra la API (/api/auth). La sesión son los tokens JWT que guarda apiClient;
// los datos del usuario se piden al backend (/api/auth/me), nunca se guardan en el navegador.
// CONTRATO CON EL EQUIPO: los roles que devuelve el backend van en mayúscula (ROLES_API).
import { apiFetch, borrarTokens, guardarTokens, leerTokens } from './apiClient';

export const ROLES_API = {
  ADMIN: 'ADMIN',
  CLIENTE: 'CLIENTE',
};

// Clave de la sesión antigua (solo localStorage). Se borra al cerrar sesión para no dejar restos.
const CLAVE_SESION_ANTIGUA = 'chronos_sesion';

export async function iniciarSesion(correo, contrasena) {
  const respuesta = await apiFetch('/auth/login', {
    method: 'POST',
    body: { correo, contrasena },
  });
  guardarTokens(respuesta);
  return respuesta.usuario;
}

export async function registrar({ nombre, apellido, correo, contrasena }) {
  const respuesta = await apiFetch('/auth/registro', {
    method: 'POST',
    body: { nombre, apellido, correo, contrasena },
  });
  guardarTokens(respuesta);
  return respuesta.usuario;
}

// Devuelve el usuario de la sesión actual leído desde el backend, o null si no hay sesión válida.
// Se usa al cargar la página: así la sesión sobrevive a una recarga (F5).
export async function obtenerUsuarioActual() {
  if (!leerTokens()) return null;
  try {
    return await apiFetch('/auth/me');
  } catch {
    return null;
  }
}

export function cerrarSesion() {
  borrarTokens();
  localStorage.removeItem(CLAVE_SESION_ANTIGUA);
}

export function esAdmin(usuario) {
  return usuario?.rol === ROLES_API.ADMIN;
}
