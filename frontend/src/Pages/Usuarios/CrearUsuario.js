import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Card } from 'react-bootstrap';
import PanelAdmin from '../../components/admin/PanelAdmin';
import UsuarioForm from '../../components/usuarios/UsuarioForm';
import { crear } from '../../services/usuarioService';

function CrearUsuario() {
  const navigate = useNavigate();
  const [mensajeError, setMensajeError] = useState('');
  const [guardando, setGuardando] = useState(false);

  async function guardar(datos) {
    try {
      setGuardando(true);
      setMensajeError('');
      await crear(datos);
      navigate('/admin-usuarios-lista');
    } catch (error) {
      // Por ejemplo: "Ya existe un usuario con ese correo" (409 del backend).
      setMensajeError(error.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <PanelAdmin>
      <div className="encabezado-pagina">
        <div>
          <h1>Crear usuario</h1>
          <p className="texto-suave mb-0">La cuenta queda activa apenas la guardas.</p>
        </div>
        <Link to="/admin-usuarios-lista" className="enlace-admin">Volver a la lista</Link>
      </div>

      {mensajeError && (
        <Alert variant="danger" dismissible onClose={() => setMensajeError('')}>{mensajeError}</Alert>
      )}

      <Card>
        <Card.Body className="p-4">
          <UsuarioForm modo="crear" onGuardar={guardar} guardando={guardando} />
        </Card.Body>
      </Card>
    </PanelAdmin>
  );
}

export default CrearUsuario;
