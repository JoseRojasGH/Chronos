import Home from './Pages/Home';
import Productos from './Pages/Productos';
import Contacto from './Pages/Contacto';
import Registro from './Pages/Registro';
import Login from './Pages/Login';
import Nosotros from './Pages/Nosotros';
import Blogs from './Pages/Blogs';
import Blog1 from './Pages/Blog1';
import Blog2 from './Pages/Blog2';
import HomeAdmin from './Pages/HomeAdmin';
import HomeProductos from './Pages/Productos/HomeProductos'; 
import CrearProducto from './Pages/Productos/CrearProducto';
import MostrarProductos from './Pages/Productos/MostrarProductos';
import EditarProducto from './Pages/Productos/EditarProducto';
import HomeUsuarios from './Pages/Usuarios/HomeUsuarios';
import CrearUsuario from './Pages/Usuarios/CrearUsuario';
import MostrarUsuarios from './Pages/Usuarios/MostrarUsuarios';
import EditarUsuario from './Pages/Usuarios/EditarUsuario';
import RutaProtegida from './components/sesion/RutaProtegida';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SesionProvider } from './context/SesionContext';

function App() {
  return (
    <BrowserRouter>
      <SesionProvider>
      <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/login" element={<Login />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/blog1" element={<Blog1 />} />
          <Route path="/blog2" element={<Blog2 />} />
          {/* Panel admin: solo con sesión de administrador (ver RutaProtegida) */}
          <Route element={<RutaProtegida />}>
            <Route path="/admin-home" element={<HomeAdmin />} />
            <Route path="/admin-productos" element={<HomeProductos />} />
            <Route path="/admin-usuarios" element={<HomeUsuarios />} />
            <Route path="/admin-usuarios-nuevo" element={<CrearUsuario />} />
            <Route path="/admin-productos-nuevo" element={<CrearProducto />} />
            <Route path="/admin-usuarios-lista" element={<MostrarUsuarios />} />
            <Route path="/admin-productos-lista" element={<MostrarProductos />} />
            <Route path="/admin-usuarios-editar/:id" element={<EditarUsuario />} />
            <Route path="/admin-productos-editar/:id" element={<EditarProducto />} />
          </Route>
        </Routes>
      </SesionProvider>
    </BrowserRouter>
  );
}

export default App;
