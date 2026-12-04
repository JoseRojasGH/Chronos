import React, { useState, useEffect } from 'react';
import '../../css/productos.css';
import PanelAdmin from '../../components/admin/PanelAdmin';
import { Button, Modal, Card, Alert, Table, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { productoService } from '../../services/productoService';

export default function ListarProductos() {
  const [porEliminar, setPorEliminar] = useState(null);
  const [mensajeError, setMensajeError] = useState('');
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);


  useEffect(() => {
    const cargarProductos = async () => {
      try {
        const data = await productoService.listar();
        setProductos(data);
      } catch (error) {
        setMensajeError('No se pudieron cargar los productos desde el servidor.');
      } finally {
        setCargando(false);
      }
    };

    cargarProductos();
  }, []);

  const formatearPrecio = (numero) => '$' + Number(numero).toLocaleString('es-CL');

  async function confirmarEliminacion() {
    try {
      await productoService.eliminar(porEliminar.id);
      setProductos((productosActuales) =>
        productosActuales.filter((producto) => producto.id !== porEliminar.id)
      );
      setMensajeError('');
    } catch (error) {
      setMensajeError('Error al eliminar el producto en el servidor.');
    } finally {
      setPorEliminar(null);
    }
  }

  if (cargando) {
    return (
      <PanelAdmin>
        <h1>Productos</h1>
        <div className="mt-4">
          <Spinner animation="border" size="sm" className="me-2" />
          Cargando productos...
        </div>
      </PanelAdmin>
    );
  }

  if (productos.length === 0) {
    return (
      <PanelAdmin>
        <h1>Productos</h1>
        {mensajeError && (
          <Alert variant="danger" dismissible onClose={() => setMensajeError('')}>
            {mensajeError}
          </Alert>
        )}
        <Card className="mt-3">
          <Card.Body className="p-4">
            <p>No se encontraron productos registrados.</p>
            <Link to="/admin-productos-nuevo" className="btn btn-chronos">Crear el primero</Link>
          </Card.Body>
        </Card>
      </PanelAdmin>
    );
  }

  return (
    <PanelAdmin>
      <div className="encabezado-pagina">
        <div>
          <h1>Productos</h1>
          <p className="texto-suave mb-0">{productos.length} en total</p>
        </div>
        <Link to="/admin-productos-nuevo" className="btn btn-chronos">Crear producto</Link>
      </div>

      {mensajeError && (
        <Alert variant="danger" dismissible onClose={() => setMensajeError('')}>{mensajeError}</Alert>
      )}

      <Table responsive hover className="tabla-usuarios">
        <thead>
          <tr><th>Nombre</th><th>Precio</th><th className="text-end">Acciones</th></tr>
        </thead>
        <tbody>
          {productos.map((p) => (
            <tr key={p.id}>
              <td>{p.nombre}</td>
              <td>{formatearPrecio(p.precio)}</td>
              <td className="text-end">
                <Link to={`/admin-productos-editar/${p.id}`} className="btn btn-chronos-contorno btn-sm me-2">
                  Editar
                </Link>
                <Button variant="outline-danger" size="sm" onClick={() => setPorEliminar(p)}>
                  Eliminar
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal
        show={Boolean(porEliminar)}
        onHide={() => setPorEliminar(null)}
        centered
        data-bs-theme="dark"
        contentClassName="modal-chronos"
      >
        <Modal.Header closeButton>
          <Modal.Title>Eliminar producto</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          ¿Eliminar a <strong>{porEliminar?.nombre}</strong>? Esta acción no se puede deshacer.
        </Modal.Body>
        <Modal.Footer>
          <Button className="btn-chronos-contorno" onClick={() => setPorEliminar(null)}>Cancelar</Button>
          <Button variant="danger" onClick={confirmarEliminacion}>Eliminar producto</Button>
        </Modal.Footer>
      </Modal>
    </PanelAdmin>
  );
}