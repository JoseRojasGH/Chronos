// Único punto por donde el frontend habla con la API.
//   - Antepone /api (el "proxy" de package.json lo redirige a http://localhost:8080).
//   - Envía y recibe JSON.
//   - Si hay sesión, agrega "Authorization: Bearer <accessToken>".
//   - Si la API responde 401, renueva los tokens UNA vez con el refreshToken y reintenta.
//     Si la renovación también falla, borra la sesión y avisa con el evento EVENTO_SESION_EXPIRADA.
//   - Si la API responde con error, lanza un Error con el mensaje que mandó el backend.
// CONTRATO CON EL EQUIPO: los tokens se guardan en localStorage bajo CLAVE_TOKENS
// con la forma { accessToken, refreshToken }. Solo este archivo los lee y escribe.

export const CLAVE_TOKENS = 'chronos_tokens';
export const EVENTO_SESION_EXPIRADA = 'chronos:sesion-expirada';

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

async function pedir(ruta, method, body) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const tokens = leerTokens();
  if (tokens?.accessToken) headers.Authorization = `Bearer ${tokens.accessToken}`;

  return fetch(`/api${ruta}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

// Si varias peticiones reciben 401 al mismo tiempo, todas esperan la misma renovación.
let renovacionEnCurso = null;

async function renovarTokens() {
  const refreshToken = leerTokens()?.refreshToken;
  if (!refreshToken) return false;

  if (!renovacionEnCurso) {
    renovacionEnCurso = fetch('/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (res) => {
        if (!res.ok) return false;
        guardarTokens(await res.json());
        return true;
      })
      .catch(() => false)
      .finally(() => {
        renovacionEnCurso = null;
      });
  }
  return renovacionEnCurso;
}

function expirarSesion() {
  borrarTokens();
  window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
}

export async function apiFetch(ruta, { method = 'GET', body } = {}) {
  let res = await pedir(ruta, method, body);

  // Las rutas /auth/* (login, registro, refresh) responden 401 por credenciales malas:
  // ahí no se intenta renovar.
  if (res.status === 401 && !ruta.startsWith('/auth/') && leerTokens()) {
    if (await renovarTokens()) {
      res = await pedir(ruta, method, body);
    } else {
      expirarSesion();
    }
  }

  if (!res.ok) {
    let mensaje = `Error ${res.status}`;
    try {
      const error = await res.json();
      // Spring Boot puede responder en dos formatos:
      //   clásico         -> { status, error, message, path }
      //   Problem Details -> { type, title, status, detail, instance }
      const texto = error?.message || error?.detail;
      if (texto) mensaje = texto;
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
