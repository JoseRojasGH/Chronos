import { apiFetch } from './apiClient';

// Mismas funciones que antes; ahora pasan por apiFetch, que agrega el token
// y devuelve el mensaje de error real del backend (ej. "El precio debe ser mayor a 0").
export const productoService = {
  listar: () => apiFetch('/productos'),

  obtenerPorId: (id) => apiFetch(`/productos/${id}`),

  crear: (data) => apiFetch('/productos', { method: 'POST', body: data }),

  actualizar: (id, data) => apiFetch(`/productos/${id}`, { method: 'PUT', body: data }),

  eliminar: (id) => apiFetch(`/productos/${id}`, { method: 'DELETE' }),
};
