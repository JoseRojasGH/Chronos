// PRUEBAS DEL SERVICIO DE USUARIOS (fetch simulado, no necesitan el backend encendido).
import { CLAVE_TOKENS } from './apiClient';
import { actualizar, crear, eliminar, obtenerTodos } from './usuarioService';

const respuesta = (status, cuerpo) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => cuerpo,
});

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(CLAVE_TOKENS, JSON.stringify({ accessToken: 'A1', refreshToken: 'R1' }));
  global.fetch = jest.fn();
});

test('listar llama a GET /api/usuarios con el token de admin', async () => {
  fetch.mockResolvedValueOnce(respuesta(200, []));
  await obtenerTodos();
  expect(fetch).toHaveBeenCalledWith('/api/usuarios', expect.objectContaining({
    method: 'GET',
    headers: expect.objectContaining({ Authorization: 'Bearer A1' }),
  }));
});

test('crear envía solo los campos acordados, con el rol en mayúscula', async () => {
  fetch.mockResolvedValueOnce(respuesta(201, { id: 5 }));
  await crear({ nombre: 'Ana', apellido: 'Pérez', correo: 'ana@mail.com', contrasena: 'Clave1234', rol: 'ADMIN', extra: 'x' });
  const body = JSON.parse(fetch.mock.calls[0][1].body);
  expect(Object.keys(body).sort()).toEqual(['apellido', 'contrasena', 'correo', 'nombre', 'rol']);
  expect(body.rol).toBe('ADMIN');
});

test('editar sin contraseña envía contraseña vacía (el backend conserva la actual)', async () => {
  fetch.mockResolvedValueOnce(respuesta(200, { id: 5 }));
  await actualizar(5, { nombre: 'Ana', apellido: 'Pérez', correo: 'ana@mail.com', rol: 'CLIENTE' });
  expect(fetch.mock.calls[0][0]).toBe('/api/usuarios/5');
  expect(JSON.parse(fetch.mock.calls[0][1].body).contrasena).toBe('');
});

test('un correo repetido muestra el mensaje del backend', async () => {
  fetch.mockResolvedValueOnce(respuesta(409, { message: 'Ya existe un usuario con ese correo' }));
  await expect(crear({ nombre: 'A', apellido: 'B', correo: 'a@b.cl', contrasena: 'Clave1234', rol: 'CLIENTE' }))
    .rejects.toThrow('Ya existe un usuario con ese correo');
});

test('eliminar al último admin muestra el mensaje de la regla', async () => {
  fetch.mockResolvedValueOnce(respuesta(409, {
    message: 'No se puede dejar el sistema sin administradores. Crea otro administrador antes de hacer este cambio.',
  }));
  await expect(eliminar(1)).rejects.toThrow(/sin administradores/);
});

test('también lee el mensaje si el backend responde en formato Problem Details (campo detail)', async () => {
  fetch.mockResolvedValueOnce(respuesta(409, {
    type: 'about:blank', title: 'Conflict', status: 409, detail: 'Ya existe un usuario con ese correo',
  }));
  await expect(crear({ nombre: 'A', apellido: 'B', correo: 'a@b.cl', contrasena: 'Clave1234', rol: 'CLIENTE' }))
    .rejects.toThrow('Ya existe un usuario con ese correo');
});
