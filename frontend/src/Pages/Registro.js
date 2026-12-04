
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';
import { validarUsuario } from '../utils/validacionesUsuario';
import { ROLES } from '../models/Usuario';
import './Registro.css';

function Registro() {

  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [mensaje, setMensaje] = useState('');

  const { registrar: registrarEnApi } = useSesion();
  const navigate = useNavigate();
  const [enviando, setEnviando] = useState(false);

  async function registrar(e) {
    e.preventDefault();

    const datos = {
      nombre,
      apellido,
      correo,
      contrasena,
      confirmacion,
      rol: ROLES.CLIENTE
    };

    const errores = validarUsuario(datos);

    if (Object.keys(errores).length > 0) {
      setMensaje(Object.values(errores)[0]);
      return;
    }

    try {
      setEnviando(true);
      setMensaje('');
      // El backend crea la cuenta como CLIENTE y devuelve los tokens: queda con la sesión iniciada.
      await registrarEnApi({
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        correo: correo.trim().toLowerCase(),
        contrasena
      });
      navigate('/');
    } catch (error) {
      // Por ejemplo: "Ya existe un usuario con ese correo" (409 del backend).
      setMensaje(error.message || 'No se pudo crear la cuenta. Inténtalo nuevamente.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div
      className="registro-pagina"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,0,0,0.75), rgba(0,0,0,0.85)), url('/img/fondo.png')"
      }}
    >

      <div className="registro-contenedor">

        {/* Logo */}
        <Link to="/">
          <img
            src="/img/logo.png"
            alt="Logo CHRONOS"
            className="registro-logo"
          />
        </Link>

        <p className="registro-etiqueta">
          ÚNETE A CHRONOS
        </p>

        <h1>Crear cuenta</h1>

        <p className="registro-descripcion">
          Regístrate y descubre nuestra colección de relojes.
        </p>

        {/* Formulario */}
        <form onSubmit={registrar}>

          <label htmlFor="nombre">Nombre</label>
          <input
            id="nombre"
            type="text"
            placeholder="Ingresa tu nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />

          <label htmlFor="apellido">Apellido</label>
          <input
            id="apellido"
            type="text"
            placeholder="Ingresa tu apellido"
            value={apellido}
            onChange={(e) => setApellido(e.target.value)}
            required
          />

          <label htmlFor="correoRegistro">
            Correo electrónico
          </label>
          <input
            id="correoRegistro"
            type="email"
            placeholder="ejemplo@correo.com"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />

          <label htmlFor="claveRegistro">Contraseña</label>
          <input
            id="claveRegistro"
            type="password"
            placeholder="Mínimo 8 caracteres, mayúscula y número"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            required
          />

          <label htmlFor="confirmarClave">
            Confirmar contraseña
          </label>
          <input
            id="confirmarClave"
            type="password"
            placeholder="Repite tu contraseña"
            value={confirmacion}
            onChange={(e) => setConfirmacion(e.target.value)}
            required
          />

          <button type="submit" className="registro-boton" disabled={enviando}>
            {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>

        </form>

        {/* Mensaje de validación */}
        {mensaje && (
          <p className="registro-mensaje">{mensaje}</p>
        )}

        <p className="registro-login">
          ¿Ya tienes una cuenta?{' '}
          <Link to="/login">Inicia sesión aquí</Link>
        </p>

        <Link to="/" className="registro-volver">
          Volver al inicio
        </Link>

      </div>

    </div>
  );
}

export default Registro;
