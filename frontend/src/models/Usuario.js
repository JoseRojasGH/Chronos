// Modelo de Usuario en el frontend. La forma la define el backend (entidad Usuario de Spring):
//   { id, nombre, apellido, correo, rol, fechaCreacion }  -> la contraseña nunca llega al navegador.
// CONTRATO CON EL EQUIPO: los roles van en mayúscula, igual que en el backend.

export const ROLES = {
  ADMIN: 'ADMIN',
  CLIENTE: 'CLIENTE',
};

export function nombreCompleto(usuario) {
  return `${usuario?.nombre ?? ''} ${usuario?.apellido ?? ''}`.trim();
}
