// PRUEBAS DE SESIÓN CONTRA LA API (fetch simulado, no necesitan el backend encendido).
// Si una falla, se rompió un acuerdo del que dependen Login, Registro, la barra de navegación
// y las rutas protegidas. No cambies lo esperado sin avisar al equipo.
import { apiFetch, CLAVE_TOKENS, EVENTO_SESION_EXPIRADA, leerTokens } from './apiClient';
import { cerrarSesion, iniciarSesion, obtenerUsuarioActual } from './sesionService';

const ADMIN = { id: 1, nombre: 'Admin', apellido: 'Duoc', correo: 'adminduoc@chronos.cl', rol: 'ADMIN' };

// Respuesta falsa de fetch con el código y el cuerpo indicados.
const respuesta = (status, cuerpo) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => cuerpo,
});

beforeEach(() => {
  localStorage.clear();
  global.fetch = jest.fn();
});

describe('Contrato de tokens', () => {
  test('la clave de almacenamiento es "chronos_tokens"', () => {
    expect(CLAVE_TOKENS).toBe('chronos_tokens');
  });

  test('iniciar sesión guarda solo { accessToken, refreshToken }, nunca la contraseña', async () => {
    fetch.mockResolvedValueOnce(respuesta(200, { accessToken: 'A1', refreshToken: 'R1', usuario: ADMIN }));

    const usuario = await iniciarSesion('adminduoc@chronos.cl', 'Duoc2026$#');

    expect(usuario).toEqual(ADMIN);
    const guardado = JSON.parse(localStorage.getItem(CLAVE_TOKENS));
    expect(Object.keys(guardado).sort()).toEqual(['accessToken', 'refreshToken']);
    expect(localStorage.getItem(CLAVE_TOKENS)).not.toContain('Duoc2026');
  });

  test('credenciales incorrectas: lanza el mensaje del backend y no guarda tokens', async () => {
    fetch.mockResolvedValueOnce(respuesta(401, { message: 'Correo o contraseña incorrectos' }));

    await expect(iniciarSesion('x@x.cl', 'mala')).rejects.toThrow('Correo o contraseña incorrectos');
    expect(leerTokens()).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1); // no intenta renovar en /auth/login
  });
});

describe('Persistencia y cierre de sesión', () => {
  test('sin tokens no hay usuario y no se llama al backend', async () => {
    expect(await obtenerUsuarioActual()).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  test('con tokens guardados (recarga de página) recupera el usuario desde /api/auth/me', async () => {
    localStorage.setItem(CLAVE_TOKENS, JSON.stringify({ accessToken: 'A1', refreshToken: 'R1' }));
    fetch.mockResolvedValueOnce(respuesta(200, ADMIN));

    expect(await obtenerUsuarioActual()).toEqual(ADMIN);
    expect(fetch).toHaveBeenCalledWith('/api/auth/me', expect.objectContaining({
      headers: expect.objectContaining({ Authorization: 'Bearer A1' }),
    }));
  });

  test('cerrar sesión borra los tokens', () => {
    localStorage.setItem(CLAVE_TOKENS, JSON.stringify({ accessToken: 'A1', refreshToken: 'R1' }));
    cerrarSesion();
    expect(leerTokens()).toBeNull();
  });
});

describe('Renovación del token', () => {
  test('ante un 401 renueva con el refreshToken y reintenta una vez', async () => {
    localStorage.setItem(CLAVE_TOKENS, JSON.stringify({ accessToken: 'VENCIDO', refreshToken: 'R1' }));
    fetch
      .mockResolvedValueOnce(respuesta(401, {}))                                   // petición original
      .mockResolvedValueOnce(respuesta(200, { accessToken: 'A2', refreshToken: 'R2' })) // /auth/refresh
      .mockResolvedValueOnce(respuesta(200, [{ id: 1 }]));                          // reintento

    const datos = await apiFetch('/usuarios');

    expect(datos).toEqual([{ id: 1 }]);
    expect(leerTokens()).toEqual({ accessToken: 'A2', refreshToken: 'R2' });
    expect(fetch.mock.calls[2][1].headers.Authorization).toBe('Bearer A2');
  });

  test('si la renovación falla, borra la sesión y avisa que expiró', async () => {
    localStorage.setItem(CLAVE_TOKENS, JSON.stringify({ accessToken: 'VENCIDO', refreshToken: 'VENCIDO' }));
    fetch
      .mockResolvedValueOnce(respuesta(401, {}))
      .mockResolvedValueOnce(respuesta(401, {}));
    const alExpirar = jest.fn();
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);

    await expect(apiFetch('/usuarios')).rejects.toMatchObject({ status: 401 });

    expect(leerTokens()).toBeNull();
    expect(alExpirar).toHaveBeenCalledTimes(1);
    window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  });
});
