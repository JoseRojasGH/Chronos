import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, Card } from 'react-bootstrap';
import PanelAdmin from '../../components/admin/PanelAdmin';
import UsuarioForm from '../../components/usuarios/UsuarioForm';
import { actualizar, obtenerPorId } from '../../services/usuarioService';
import { nombreCompleto } from '../../models/Usuario';

function EditarUsuario() {
  const { id } = useParams(); // viene de la ruta /admin-usuarios-editar/:id
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [mensajeError, setMensajeError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let activo = true;
    obtenerPorId(id)
      .then((u) => activo && setUsuario(u))
      .catch(() => activo && setUsuario(null))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [id]);

  async function guardar(datos) {
    try {
      setGuardando(true);
      setMensajeError('');
      await actualizar(id, datos);
      navigate('/admin-usuarios-lista');
    } catch (error) {
      // Por ejemplo: quitarle el rol al último administrador (409 del backend).
      setMensajeError(error.message);
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) {
    return (
      <PanelAdmin>
        <p className="texto-suave">Cargando usuario...</p>
      </PanelAdmin>
    );
  }

  if (!usuario) {
    return (
      <PanelAdmin>
        <h1>Usuario no encontrado</h1>
        <p className="texto-suave">Puede que lo hayan eliminado. Revisa la lista actualizada.</p>
        <Link to="/admin-usuarios-lista" className="btn btn-chronos-contorno">Volver a la lista</Link>
      </PanelAdmin>
    );
  }

  return (
    <PanelAdmin>
      <div className="encabezado-pagina">
        <div>
          <h1>Editar usuario</h1>
          <p className="texto-suave mb-0">{nombreCompleto(usuario)}</p>
        </div>
        <Link to="/admin-usuarios-lista" className="enlace-admin">Volver a la lista</Link>
      </div>

      {mensajeError && (
        <Alert variant="danger" dismissible onClose={() => setMensajeError('')}>{mensajeError}</Alert>
      )}

      <Card>
        <Card.Body className="p-4">
          <UsuarioForm modo="editar" usuarioInicial={usuario} onGuardar={guardar} guardando={guardando} />
        </Card.Body>
      </Card>
    </PanelAdmin>
  );
}

export default EditarUsuario;
