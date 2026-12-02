import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ProtectedRoute from './ProtectedRoute';
import { obtenerRol } from '../services/api';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useIsAuthenticated } from '@azure/msal-react';

vi.mock('../services/api', () => ({
    obtenerRol: vi.fn(),
}));

vi.mock('@azure/msal-react', () => ({
    useIsAuthenticated: vi.fn(),
}));

describe('ProtectedRoute Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    const MockDashboard = () => <div>Dashboard Seguro</div>;
    const MockLogin = () => <div>Página de Login</div>;

    const renderConRutas = (rolesPermitidos) => {
        return render(
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<MockLogin />} />
                    <Route 
                        path="/dashboard" 
                        element={
                            <ProtectedRoute roles={rolesPermitidos}>
                                <MockDashboard />
                            </ProtectedRoute>
                        } 
                    />
                </Routes>
            </BrowserRouter>
        );
    };

    it('debe redirigir al login si NO hay token', () => {
        useIsAuthenticated.mockReturnValue(false);

        // Simulamos navegar directamente a /dashboard desde la memoria y renderizamos
        window.history.pushState({}, '', '/dashboard');
        renderConRutas(['ADMIN']);

        // Al intentar ir al dashboard sin token, debe redirigir a Login y mostrar su componente
        expect(screen.getByText('Página de Login')).toBeInTheDocument();
        expect(screen.queryByText('Dashboard Seguro')).not.toBeInTheDocument();
    });

    it('debe redirigir al login si el rol no está permitido en la lista', () => {
        useIsAuthenticated.mockReturnValue(true);
        obtenerRol.mockReturnValue('ESTUDIANTE');

        window.history.pushState({}, '', '/dashboard');
        // Accedemos a una ruta que requiere rol ADMIN
        renderConRutas(['ADMIN']);

        // Como el rol es distinto, debería echarnos hacia el Login nuevamente
        expect(screen.getByText('Página de Login')).toBeInTheDocument();
        expect(screen.queryByText('Dashboard Seguro')).not.toBeInTheDocument();
    });

    it('debe renderizar el contenido hijo si el token existe y el rol coincide', () => {
        useIsAuthenticated.mockReturnValue(true);
        obtenerRol.mockReturnValue('ADMIN');

        window.history.pushState({}, '', '/dashboard');
        renderConRutas(['ADMIN']);

        // Verificamos que esta vez sí podemos ver el contenido del Dashboard
        expect(screen.getByText('Dashboard Seguro')).toBeInTheDocument();
        expect(screen.queryByText('Página de Login')).not.toBeInTheDocument();
    });
});
