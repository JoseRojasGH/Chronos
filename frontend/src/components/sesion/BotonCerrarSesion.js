import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSesion } from '../../context/SesionContext';

export default function BotonCerrarSesion({ className = '' }) {
  const navigate = useNavigate();
  const { cerrarSesion } = useSesion();

  function salir() {
    cerrarSesion();
    navigate('/login', { replace: true });
  }

  return (
    <button type="button" className={className} onClick={salir}>
      Cerrar sesión
    </button>
  );
}
