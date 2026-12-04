import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PanelAdmin from '../../components/admin/PanelAdmin';
import '../../css/productos.css';
import { Button, Spinner } from 'react-bootstrap';
import { productoService } from '../../services/productoService';

export default function EditarProducto() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [productoEncontrado, setProductoEncontrado] = useState(true);
  const [formData, setFormData] = useState({
    nombre: '',
    precio: '',
    descripcion: ''
  });
  const [mensajeError, setMensajeError] = useState('');

  // Cargar datos actuales del producto desde Spring Boot
  useEffect(() => {
    const cargarProducto = async () => {
      try {
        const prod = await productoService.obtenerPorId(id);
        setFormData({
          nombre: prod.nombre,
          precio: prod.precio,
          descripcion: prod.descripcion || ''
        });
        setProductoEncontrado(true);
      } catch (error) {
        setProductoEncontrado(false);
      } finally {
        setCargando(false);
      }
    };

    cargarProducto();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensajeError('');

    const nombreLimpio = formData.nombre.trim();
    const descripcionLimpia = formData.descripcion.trim();
    const precioNumerico = parseInt(formData.precio, 10);

    // 1. Validar campos obligatorios no vacíos
    if (!nombreLimpio || !formData.precio || !descripcionLimpia) {
      setMensajeError('Por favor, completa todos los campos obligatorios (Nombre, Precio y Descripción).');
      return;
    }

    // 2. Validar precio positivo
    if (isNaN(precioNumerico) || precioNumerico <= 0) {
      setMensajeError('El precio debe ser un número entero mayor a 0.');
      return;
    }

    // 3. Armar objeto actualizado y enviar PUT a Spring Boot
    const productoActualizado = {
      nombre: nombreLimpio,
      precio: precioNumerico,
      descripcion: descripcionLimpia
    };

    try {
      setGuardando(true);
      await productoService.actualizar(id, productoActualizado);
      navigate('/admin-productos-lista');
    } catch (error) {
      setMensajeError('No se pudieron guardar los cambios en el servidor. Intenta nuevamente.');
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <PanelAdmin>
        <h1>Editar producto</h1>
        <div className="mt-4">
          <Spinner animation="border" size="sm" className="me-2" />
          Cargando datos del producto...
        </div>
      </PanelAdmin>
    );
  }

  if (!productoEncontrado) {
    return (
      <PanelAdmin>
        <h1>Producto no encontrado</h1>
        <p className="texto-suave mb-3">El producto solicitado no existe o fue eliminado del inventario.</p>
        <Link to="/admin-productos-lista" className="btn btn-chronos-contorno">
          Volver a la lista
        </Link>
      </PanelAdmin>
    );
  }

  return (
    <PanelAdmin>
      <div className="encabezado-pagina">
        <div>
          <h1>Editar producto</h1>
        </div>
        <Link to="/admin-productos-lista" className="enlace-admin">Volver a la lista</Link>
      </div>

      {mensajeError && (
        <div style={{ color: '#e65c5c', backgroundColor: 'rgba(230, 92, 92, 0.1)', padding: '10px', borderRadius: '6px', marginBottom: '15px', textAlign: 'center' }}>
          {mensajeError}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', color: '#FFFFFF' }}>
            Nombre del Reloj *
          </label>
          <input
            type="text"
            name="nombre"
            className="input-edicion"
            style={{ width: '100%', boxSizing: 'border-box' }}
            value={formData.nombre}
            onChange={handleChange}
            placeholder="Ej: Tag Heuer Carrera"
            disabled={guardando}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', color: '#FFFFFF' }}>
            Precio (CLP) *
          </label>
          <input
            type="number"
            name="precio"
            min="1"
            className="input-edicion"
            style={{ width: '100%', boxSizing: 'border-box' }}
            value={formData.precio}
            onChange={handleChange}
            placeholder="Ej: 350000"
            disabled={guardando}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', color: '#FFFFFF' }}>
            Descripción *
          </label>
          <textarea
            name="descripcion"
            rows="4"
            className="input-edicion"
            style={{ width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' }}
            value={formData.descripcion}
            onChange={handleChange}
            placeholder="Detalles sobre el diseño, resistencia, tipo de correa, etc."
            disabled={guardando}
          />
        </div>

        <div className="d-grid d-sm-block mt-4">
          <Button
            type="submit"
            className="btn-chronos px-4"
            disabled={guardando}
          >
            {guardando ? 'Guardando...' : 'Guardar Cambios'}
          </Button>
        </div>
      </form>
    </PanelAdmin>
  );
}