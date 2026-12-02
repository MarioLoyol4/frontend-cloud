import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import NavBar from './NavBar';
import { cerrarSesion, obtenerRol } from '../services/api';
import { useMsal } from '@azure/msal-react';

vi.mock('../services/api', () => ({
    cerrarSesion: vi.fn(),
    obtenerRol: vi.fn(),
}));

vi.mock('@azure/msal-react', () => ({
    useMsal: vi.fn(),
}));

describe('NavBar Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        useMsal.mockReturnValue({ accounts: [{ name: 'Juan Pérez' }] });
    });

    it('debe renderizar la información básica y el rol del usuario', () => {
        // Simulamos que el rol actual es 'DOCENTE'
        obtenerRol.mockReturnValue('DOCENTE');

        render(<NavBar />);

        // Verificamos que se muestre el logo / nombre del colegio
        expect(screen.getByText(/Colegio O'Higgins/i)).toBeInTheDocument();

        // Verificamos que se muestre el nombre del usuario y la etiqueta del rol
        expect(screen.getByText('Juan Pérez')).toBeInTheDocument();
        expect(screen.getByText('Docente')).toBeInTheDocument(); // Viene de etiquetaRol['DOCENTE']
    });

    it('debe mostrar el nombre predeterminado si no hay una cuenta', () => {
        obtenerRol.mockReturnValue('ADMIN');
        useMsal.mockReturnValue({ accounts: [] });

        render(<NavBar />);

        expect(screen.getByText('Usuario')).toBeInTheDocument();
        expect(screen.getByText('Administrador')).toBeInTheDocument();
    });

    it('debe llamar a cerrarSesion al hacer clic en Cerrar sesión', async () => {
        obtenerRol.mockReturnValue('ESTUDIANTE');
        useMsal.mockReturnValue({ accounts: [] });

        render(<NavBar />);

        const btnCerrarSesion = screen.getByRole('button', { name: /Cerrar sesión/i });
        fireEvent.click(btnCerrarSesion);

        await waitFor(() => expect(cerrarSesion).toHaveBeenCalledTimes(1));
    });
});
