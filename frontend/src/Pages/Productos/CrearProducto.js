import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../../css/productos.css';
import PanelAdmin from '../../components/admin/PanelAdmin';
import { Button, Card } from 'react-bootstrap';
import { productoService } from '../../services/productoService';

export default function CrearProducto() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nombre: '',
    precio: '',
    descripcion: ''
  });

  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [guardando, setGuardando] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setExito('');

    const nombreLimpio = formData.nombre.trim();
    const descripcionLimpia = formData.descripcion.trim();
    const precioNumerico = parseInt(formData.precio, 10);

    if (!nombreLimpio || !formData.precio || !descripcionLimpia) {
      setError('Por favor, completa todos los campos.');
      return;
    }

    if (isNaN(precioNumerico) || precioNumerico <= 0) {
      setError('El precio debe ser un número entero mayor a 0.');
      return;
    }

    const nuevoProducto = {
      nombre: nombreLimpio,
      precio: precioNumerico,
      descripcion: descripcionLimpia
    };

    try {
      setGuardando(true);
      await productoService.crear(nuevoProducto);
      setExito('¡Producto creado con éxito! Redirigiendo al catálogo...');

      setTimeout(() => {
        navigate('/admin-productos-lista');
      }, 1500);
    } catch (err) {
      setError('No se pudo guardar el producto en el servidor. Intenta nuevamente.');
      setGuardando(false);
    }
  };

  return (
    <PanelAdmin>
      <div className="encabezado-pagina">
        <div>
          <h1>Crear producto</h1>
        </div>
        <Link to="/admin-productos-lista" className="enlace-admin">Volver a la lista</Link>
      </div>

      <Card>
        <Card.Body className="p-4">
          {error && (
            <div style={{ color: '#e65c5c', backgroundColor: 'rgba(230, 92, 92, 0.1)', padding: '10px', borderRadius: '6px', marginBottom: '15px', textAlign: 'center' }}>
              {error}
            </div>
          )}

          {exito && (
            <div style={{ color: '#28a745', backgroundColor: 'rgba(40, 167, 69, 0.1)', padding: '10px', borderRadius: '6px', marginBottom: '15px', textAlign: 'center' }}>
              {exito}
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
                required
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
                required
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
                required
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
        </Card.Body>
      </Card>
    </PanelAdmin>
  );
}