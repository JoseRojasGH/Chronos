// Único punto por donde el frontend habla con la API.
//   - Antepone /api (el "proxy" de package.json lo redirige a http://localhost:8080).
//   - Envía y recibe JSON.
//   - Si hay sesión, agrega "Authorization: Bearer <accessToken>".
//   - Si la API responde con error, lanza un Error con el mensaje que mandó el backend.
// CONTRATO CON EL EQUIPO: los tokens se guardan en localStorage bajo CLAVE_TOKENS
// con la forma { accessToken, refreshToken }. Solo este archivo y el de sesión la tocan.

export const CLAVE_TOKENS = 'chronos_tokens';

export function leerTokens() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_TOKENS));
  } catch {
    return null;
  }
}

export function guardarTokens({ accessToken, refreshToken }) {
  localStorage.setItem(CLAVE_TOKENS, JSON.stringify({ accessToken, refreshToken }));
}

export function borrarTokens() {
  localStorage.removeItem(CLAVE_TOKENS);
}

export async function apiFetch(ruta, { method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const tokens = leerTokens();
  if (tokens?.accessToken) headers.Authorization = `Bearer ${tokens.accessToken}`;

  const res = await fetch(`/api${ruta}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let mensaje = `Error ${res.status}`;
    try {
      const error = await res.json();
      if (error?.message) mensaje = error.message;
    } catch {
      // La respuesta de error no traía JSON: se usa el mensaje genérico.
    }
    const err = new Error(mensaje);
    err.status = res.status;
    throw err;
  }

  // 204 No Content (por ejemplo, DELETE) no trae cuerpo.
  if (res.status === 204) return null;
  return res.json();
}
