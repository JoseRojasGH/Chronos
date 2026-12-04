// Sesión del usuario contra la API (/api/auth). La sesión son los tokens JWT que guarda apiClient;
// los datos del usuario se piden al backend (/api/auth/me), nunca se guardan en el navegador.
// CONTRATO CON EL EQUIPO: los roles que devuelve el backend van en mayúscula (ROLES_API).
import { apiFetch, borrarTokens, guardarTokens, leerTokens } from './apiClient';
import { ROLES } from '../models/Usuario';

// Mismos roles que models/Usuario.js (una sola fuente).
export const ROLES_API = ROLES;

// Claves de la versión antigua (solo localStorage). Se borran al cerrar sesión para no dejar restos.
const CLAVES_ANTIGUAS = ['chronos_sesion', 'chronos_usuarios'];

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
  CLAVES_ANTIGUAS.forEach((clave) => localStorage.removeItem(clave));
}

export function esAdmin(usuario) {
  return usuario?.rol === ROLES_API.ADMIN;
}
