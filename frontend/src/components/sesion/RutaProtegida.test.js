// Quién puede entrar al panel admin. El usuario se obtiene de /api/auth/me (fetch simulado).
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import RutaProtegida from './RutaProtegida';
import { SesionProvider } from '../../context/SesionContext';
import { CLAVE_TOKENS } from '../../services/apiClient';

function renderEn(ruta) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <SesionProvider>
        <Routes>
          <Route path="/" element={<p>Inicio tienda</p>} />
          <Route path="/login" element={<p>Pantalla login</p>} />
          <Route element={<RutaProtegida />}>
            <Route path="/admin-usuarios" element={<p>Panel usuarios</p>} />
          </Route>
        </Routes>
      </SesionProvider>
    </MemoryRouter>,
  );
}

function conSesionDe(rol) {
  localStorage.setItem(CLAVE_TOKENS, JSON.stringify({ accessToken: 'A1', refreshToken: 'R1' }));
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ id: 1, nombre: 'X', apellido: 'Y', correo: 'x@chronos.cl', rol }),
  });
}

beforeEach(() => {
  localStorage.clear();
  global.fetch = jest.fn();
});

test('sin sesión, /admin-usuarios redirige a /login', async () => {
  renderEn('/admin-usuarios');
  expect(await screen.findByText('Pantalla login')).toBeInTheDocument();
});

test('un cliente con sesión termina en /', async () => {
  conSesionDe('CLIENTE');
  renderEn('/admin-usuarios');
  expect(await screen.findByText('Inicio tienda')).toBeInTheDocument();
});

test('un admin con sesión accede al panel, también después de recargar la página', async () => {
  conSesionDe('ADMIN');
  renderEn('/admin-usuarios');
  expect(await screen.findByText('Panel usuarios')).toBeInTheDocument();
});
