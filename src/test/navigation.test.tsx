import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { useSettings } from '../store/settings';
import { MODULES } from '../content/curriculum';
import { CASES } from '../content/cases';

function renderAt(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>);
}

describe('Navegación', () => {
  beforeEach(() => { localStorage.clear(); useSettings.getState().setOnboarded(true); });

  it.each([
    ['/', /en tres dimensiones/i],
    ['/odontograma', /Odontograma digital/i],
    ['/academia', /^Academia$/],
    [`/academia/modulo/${MODULES[0].id}`, new RegExp(MODULES[0].title)],
    [`/academia/modulo/${MODULES[0].id}/${MODULES[0].lessons[0].id}`, new RegExp(MODULES[0].lessons[0].title)],
    ['/academia/examen/principiante', /Examen · Itinerario principiante/],
    ['/laboratorio/histologia', /Histología dental/],
    ['/casos', /Pacientes virtuales/],
    [`/casos/${CASES[0].id}`, new RegExp(CASES[0].title)],
    ['/biblioteca', /Bibliografía científica/],
    ['/perfil', /Mi progreso/],
    ['/modulos', /Mapa de módulos/],
    ['/no-existe', /Página no encontrada/],
  ])('renderiza %s', async (path, text) => {
    renderAt(path);
    expect(await screen.findByRole('heading', { level: 1, name: text }, { timeout: 4000 })).toBeInTheDocument();
  });

  it('abre el buscador global con Ctrl+K', async () => {
    renderAt('/');
    await screen.findByRole('heading', { level: 1 });
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(screen.getByRole('dialog', { name: 'Buscador global' })).toBeInTheDocument();
  });

  it('registra una superficie al tocar el odontograma', async () => {
    renderAt('/odontograma');
    await screen.findByRole('heading', { level: 1, name: /Odontograma/ });
    const tooth = screen.getByRole('group', { name: 'Diente 16' });
    const center = tooth.querySelector('rect')!;
    fireEvent.click(center);
    expect((await screen.findAllByText(/Superficie O: Caries/)).length).toBeGreaterThan(0);
  });
});
