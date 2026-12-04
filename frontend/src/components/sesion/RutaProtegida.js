import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSesion } from '../../context/SesionContext';
import { ROLES_API } from '../../services/sesionService';

// Se usa como ruta contenedora en App.js.
//   validando la sesión -> mensaje de carga (no redirige antes de saber quién es)
//   sin sesión          -> /login
//   rol distinto        -> /
// El backend vuelve a validar el rol en cada petición: esto es la capa visible, no la única.
export default function RutaProtegida({ rolRequerido = ROLES_API.ADMIN }) {
  const { usuario, cargando } = useSesion();

  if (cargando) return <p className="text-center p-5">Validando sesión...</p>;
  if (!usuario) return <Navigate to="/login" replace />;
  if (usuario.rol !== rolRequerido) return <Navigate to="/" replace />;

  return <Outlet />;
}
