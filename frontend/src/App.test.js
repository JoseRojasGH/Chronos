import { render, screen } from '@testing-library/react';
import App from './App';

test('muestra la página de inicio', async () => {
  render(<App />);
  // findBy espera a que SesionProvider termine de validar la sesión al cargar.
  expect(await screen.findByRole('heading', { name: /el tiempo define/i })).toBeInTheDocument();
});
