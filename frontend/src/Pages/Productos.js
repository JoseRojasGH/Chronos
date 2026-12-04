import React, { useState, useEffect } from 'react';
import '../css/productos.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { productoService } from '../services/productoService';

import relojMk from '../img/relojmk.png';
import relojRolex from '../img/relojrolex.png';
import relojTommy from '../img/relojtommy.png';
import relojArmani from '../img/relojarmani.png';
import relojCasio from '../img/relojcasio.png';
import relojSeiko from '../img/relojseiko.png';
import relojFossil from '../img/relojfossil.png';
import relojGuess from '../img/relojguess.png';
import relojCitizen from '../img/relojcitizen.png';
import relojDiesel from '../img/relojdiesel.png';
import relojSwatch from '../img/relojswatch.png';
import relojTissot from '../img/relojtissot.png';

const IMAGEN_PLACEHOLDER = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="%231a1a1a"/><path d="M75 75 L225 225 M225 75 L75 225" stroke="%23c5a059" stroke-width="8" stroke-linecap="round"/></svg>`;

const IMAGENES_RELOJES = {
  'Michael Kors': relojMk,
  'Rolex': relojRolex,
  'Tommy Hilfiger': relojTommy,
  'Armani': relojArmani,
  'Casio': relojCasio,
  'Seiko': relojSeiko,
  'Fossil': relojFossil,
  'Guess': relojGuess,
  'Citizen': relojCitizen,
  'Diesel': relojDiesel,
  'Swatch': relojSwatch,
  'Tissot': relojTissot
};

const obtenerImagen = (nombre) => IMAGENES_RELOJES[nombre] || IMAGEN_PLACEHOLDER;

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  useEffect(() => {
    const cargarCatalogo = async () => {
      try {
        const data = await productoService.listar();
        setProductos(data);
      } catch (error) {
        setErrorCarga('No se pudo cargar el catálogo desde el servidor.');
      } finally {
        setCargando(false);
      }
    };

    cargarCatalogo();
  }, []);

  
  const [carrito, setCarrito] = useState(() => {
    const guardado = localStorage.getItem('carrito');
    return guardado ? JSON.parse(guardado) : [];
  });

  const [cantidades, setCantidades] = useState({});
  const [productoModal, setProductoModal] = useState(null);
  const [cantidadModal, setCantidadModal] = useState(1);
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  useEffect(() => {
    localStorage.setItem('carrito', JSON.stringify(carrito));
  }, [carrito]);

  const formatearPrecio = (numero) => {
    return '$' + Number(numero).toLocaleString('es-CL');
  };

  const cambiarCantidad = (id, delta) => {
    setCantidades((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta)
    }));
  };

  const agregarAlCarrito = (producto, cantidad) => {
    if (cantidad <= 0) return;

    setCarrito((prev) => {
      const idx = prev.findIndex((item) => item.id === producto.id);
      if (idx >= 0) {
        const nuevo = [...prev];
        nuevo[idx].cantidad += cantidad;
        return nuevo;
      }
      return [...prev, { ...producto, cantidad }];
    });

    setCantidades((prev) => ({ ...prev, [producto.id]: 0 }));
  };

  const abrirModal = (producto) => {
    setProductoModal(producto);
    setCantidadModal(1);
  };

  const cambiarCantidadModal = (delta) => {
    setCantidadModal((prev) => Math.max(1, prev + delta));
  };

  const cambiarCantidadCarrito = (id, delta) => {
    setCarrito((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nuevaCantidad = item.cantidad + delta;
            return nuevaCantidad > 0 ? { ...item, cantidad: nuevaCantidad } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const eliminarDelCarrito = (id) => {
    setCarrito((prev) => prev.filter((item) => item.id !== id));
  };

  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const totalMonto = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  return (
    <>
      <Navbar
        totalItems={totalItems}
        onAbrirCarrito={() => setCarritoAbierto(true)}
      />

      <div className="productos-container">
        <h2 className="titulo-catalogo">Catálogo Disponible</h2>

        {cargando && <p style={{ textAlign: 'center' }}>Cargando catálogo...</p>}
        {errorCarga && <p style={{ textAlign: 'center', color: '#e65c5c' }}>{errorCarga}</p>}

        {!cargando && !errorCarga && (
          <div className="productos-grid">
            {productos.map((prod) => (
              <div key={prod.id} className="producto-card" data-nombre={prod.nombre} data-precio={prod.precio}>
                <img
                  src={obtenerImagen(prod.nombre)}
                  alt={prod.nombre}
                  className="producto-img"
                  onClick={() => abrirModal(prod)}
                />
                <h3>{prod.nombre}</h3>
                <p className="precio">{formatearPrecio(prod.precio)}</p>

                <div className="cantidad-selector">
                  <button type="button" onClick={() => cambiarCantidad(prod.id, -1)}>-</button>
                  <input
                    type="text"
                    className="cantidad-input"
                    value={cantidades[prod.id] || 0}
                    readOnly
                  />
                  <button type="button" onClick={() => cambiarCantidad(prod.id, 1)}>+</button>
                </div>

                <button
                  type="button"
                  onClick={() => agregarAlCarrito(prod, cantidades[prod.id] || 0)}
                >
                  Añadir
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de Detalle */}
      <div
        id="modal-overlay"
        className={`modal-overlay ${productoModal ? 'activo' : ''}`}
        onClick={(e) => e.target.id === 'modal-overlay' && setProductoModal(null)}
      >
        {productoModal && (
          <div className="modal-producto">
            <button type="button" className="modal-cerrar" onClick={() => setProductoModal(null)}>
              &times;
            </button>
            <img
              id="modal-img"
              className="producto-img modal-img"
              src={obtenerImagen(productoModal.nombre)}
              alt={productoModal.nombre}
            />
            <h3 id="modal-nombre">{productoModal.nombre}</h3>
            <p className="precio" id="modal-precio">{formatearPrecio(productoModal.precio)}</p>
            <p className="modal-descripcion" id="modal-descripcion">
              {productoModal.descripcion || 'Descripción del producto próximamente.'}
            </p>

            <div className="cantidad-selector">
              <button type="button" onClick={() => cambiarCantidadModal(-1)}>-</button>
              <input
                type="text"
                id="modal-cantidad"
                className="cantidad-input"
                value={cantidadModal}
                readOnly
              />
              <button type="button" onClick={() => cambiarCantidadModal(1)}>+</button>
            </div>

            <button
              type="button"
              onClick={() => {
                agregarAlCarrito(productoModal, cantidadModal);
                setProductoModal(null);
              }}
            >
              Añadir al carrito
            </button>
          </div>
        )}
      </div>

      {/* Modal Carrito Lateral */}
      <div
        id="carrito-overlay"
        className={`carrito-overlay ${carritoAbierto ? 'activo' : ''}`}
        onClick={(e) => e.target.id === 'carrito-overlay' && setCarritoAbierto(false)}
      >
        <div className="carrito-panel">
          <div className="carrito-header">
            <h3>Tu Carrito</h3>
            <button type="button" className="carrito-cerrar" onClick={() => setCarritoAbierto(false)}>
              &times;
            </button>
          </div>

          <div className="carrito-lista" id="carrito-lista">
            {carrito.length === 0 ? (
              <p className="carrito-vacio">Tu carrito está vacío</p>
            ) : (
              carrito.map((item) => (
                <div key={item.id} className="carrito-item">
                  <div className="carrito-item-info">
                    <span className="nombre">{item.nombre}</span>
                    <span className="precio-unitario">{formatearPrecio(item.precio)} c/u</span>
                  </div>

                  <div className="carrito-item-controles">
                    <button type="button" onClick={() => cambiarCantidadCarrito(item.id, -1)}>-</button>
                    <span className="cantidad">{item.cantidad}</span>
                    <button type="button" onClick={() => cambiarCantidadCarrito(item.id, 1)}>+</button>
                    <button
                      type="button"
                      className="carrito-item-eliminar"
                      onClick={() => eliminarDelCarrito(item.id)}
                    >
                      &times;
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="carrito-total">
            <span>Total</span>
            <span id="carrito-total-monto">{formatearPrecio(totalMonto)}</span>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}