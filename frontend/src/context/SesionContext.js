// Estado de sesión compartido por toda la app.
//   usuario  -> el usuario con sesión, o null
//   cargando -> true mientras se valida la sesión al abrir o recargar la página
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { EVENTO_SESION_EXPIRADA } from '../services/apiClient';
import * as sesionService from '../services/sesionService';

const SesionContext = createContext(null);

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Al cargar la página: si hay tokens guardados, se pregunta al backend quién es el usuario.
  useEffect(() => {
    let activo = true;
    sesionService.obtenerUsuarioActual().then((u) => {
      if (!activo) return;
      setUsuario(u);
      setCargando(false);
    });
    return () => {
      activo = false;
    };
  }, []);

  // Si apiClient no pudo renovar los tokens, la sesión terminó.
  useEffect(() => {
    const alExpirar = () => setUsuario(null);
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  }, []);

  const iniciarSesion = useCallback(async (correo, contrasena) => {
    const u = await sesionService.iniciarSesion(correo, contrasena);
    setUsuario(u);
    return u;
  }, []);

  const registrar = useCallback(async (datos) => {
    const u = await sesionService.registrar(datos);
    setUsuario(u);
    return u;
  }, []);

  const cerrarSesion = useCallback(() => {
    sesionService.cerrarSesion();
    setUsuario(null);
  }, []);

  const valor = useMemo(
    () => ({ usuario, cargando, iniciarSesion, registrar, cerrarSesion }),
    [usuario, cargando, iniciarSesion, registrar, cerrarSesion],
  );

  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}

export function useSesion() {
  const contexto = useContext(SesionContext);
  if (!contexto) throw new Error('useSesion debe usarse dentro de <SesionProvider>');
  return contexto;
}
