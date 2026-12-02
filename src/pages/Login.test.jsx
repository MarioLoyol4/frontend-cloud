import { render, screen, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Login from './Login';
import { InteractionStatus } from '@azure/msal-browser';
import { loginRequest } from '../authConfig';
import { useMsal } from '@azure/msal-react';

vi.mock('@azure/msal-react', () => ({
    useMsal: vi.fn(),
}));

describe('Login Component', () => {
    let loginRedirect;

    beforeEach(() => {
        vi.clearAllMocks();
        loginRedirect = vi.fn().mockResolvedValue(undefined);
        useMsal.mockReturnValue({
            instance: { loginRedirect },
            inProgress: InteractionStatus.None,
        });
    });

    it('muestra la opción de iniciar sesión con Microsoft', () => {
        render(<Login />);

        expect(screen.getByRole('heading', { name: /Iniciar Sesión/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Iniciar sesión con Microsoft/i })).toBeInTheDocument();
    });

    it('inicia el flujo de Microsoft al hacer clic', () => {
        render(<Login />);

        fireEvent.click(screen.getByRole('button', { name: /Iniciar sesión con Microsoft/i }));

        expect(loginRedirect).toHaveBeenCalledWith(loginRequest);
    });

    it('deshabilita el botón mientras MSAL procesa la autenticación', () => {
        useMsal.mockReturnValue({
            instance: { loginRedirect },
            inProgress: InteractionStatus.Login,
        });
        render(<Login />);

        const button = screen.getByRole('button', { name: 'Cargando...' });
        expect(button).toBeDisabled();
        fireEvent.click(button);
        expect(loginRedirect).not.toHaveBeenCalled();
    });
});
