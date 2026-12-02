import { msalInstance } from '../msalInstance';
import { loginRequest } from '../authConfig';

const BFF_URL =  import.meta.env.VITE_BFF_URL ||'http://localhost:9090';
const RABBIT_URL = `${BFF_URL}/api/bff/rabbit`;

export const obtenerRol = () => sessionStorage.getItem('rol');
export const obtenerToken = () => sessionStorage.getItem('token');
export const guardarToken = (token, rol) => {
    sessionStorage.setItem('token', token);
    sessionStorage.setItem('rol', rol);
};
export const obtenerReferenciaId = () => sessionStorage.getItem('referenciaId');
export const obtenerEstudiantesACargo = () => {
    const guardado = sessionStorage.getItem('estudiantesACargo');
    return guardado ? JSON.parse(guardado) : [];
};

export const obtenerAccessToken = async () => {
    const account = msalInstance.getActiveAccount();

    if (!account) {
        throw new Error('No hay una sesión activa de Microsoft Entra ID');
    }

    try {
        const respuesta = await msalInstance.acquireTokenSilent({ ...loginRequest, account });
        return respuesta.accessToken;
    } catch {
        await msalInstance.acquireTokenRedirect({ ...loginRequest, account });
        return null;
    }
};

const headers = async () => {
    const token = obtenerToken() || await obtenerAccessToken();
    return {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
    };
};
export const cerrarSesion = async () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('rol');
    sessionStorage.removeItem('referenciaId');
    sessionStorage.removeItem('estudiantesACargo');

    const account = msalInstance.getActiveAccount();
    if (account) {
        await msalInstance.logoutRedirect({ account });
    }
};

export const login = async (rut, password) => {
    const res = await fetch(`${BFF_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rut, password }),
    });

    return res.json();
};
export const sincronizarPerfil = async () => {
    const res = await fetch(`${BFF_URL}/api/bff/perfil`, {
        headers: await headers(),
    });

    const data = await res.json();

    if (data.rol) {
        sessionStorage.setItem('rol', data.rol);
        sessionStorage.setItem('referenciaId', data.referenciaId ?? '');
        sessionStorage.setItem('estudiantesACargo', JSON.stringify(data.estudiantesACargo ?? []));
    }

    return data;
};

export const getDashboardEstudiante = async (id) => {
    const res = await fetch(`${BFF_URL}/api/bff/dashboard/estudiante/${id}`, {
        headers: await headers(),
    });

    return res.json();
};

export const getMiPerfil = async () => {
    const res = await fetch(`${BFF_URL}/api/bff/dashboard/miperfil`, {
        headers: await headers(),
    });

    return res.json();
};

export const getDashboardCurso = async (id) => {
    const res = await fetch(`${BFF_URL}/api/bff/dashboard/curso/${id}`, {
        headers: await headers(),
    });

    return res.json();
};

export const getAsignaturas = async () => {
    const res = await fetch(`${BFF_URL}/api/bff/dashboard/asignaturas`, {
        headers: await headers(),
    });

    return res.json();
};

export const getEvaluaciones = async () => {
    const res = await fetch(`${BFF_URL}/api/bff/dashboard/evaluaciones`, {
        headers: await headers(),
    });

    return res.json();
};

export const registrarAsistencia = async (datos) => {
    const res = await fetch(`${BFF_URL}/api/bff/dashboard/asistencias`, {
        method: 'POST',
        headers: await headers(),
        body: JSON.stringify(datos),
    });

    return res.json();
};

export const registrarAnotacion = async (datos) => {
    const res = await fetch(`${BFF_URL}/api/bff/dashboard/anotaciones`, {
        method: 'POST',
        headers: await headers(),
        body: JSON.stringify(datos),
    });

    return res.json();
};

export const publicarComunicado = async (datos) => {
    const res = await fetch(`${BFF_URL}/api/bff/dashboard/comunicados`, {
        method: 'POST',
        headers: await headers(),
        body: JSON.stringify(datos),
    });

    return res.json();
};

export const crearEvaluacion = async (datos) => {
    const res = await fetch(`${BFF_URL}/api/bff/dashboard/evaluaciones`, {
        method: 'POST',
        headers: await headers(),
        body: JSON.stringify(datos),
    });

    return res.json();
};

export const registrarNota = async (datos) => {
    const res = await fetch(`${BFF_URL}/api/bff/dashboard/notas`, {
        method: 'POST',
        headers: await headers(),
        body: JSON.stringify(datos),
    });

    return res.json();
};
export const solicitarBoletin = async (estudianteId) => {
    return leerRespuesta(
        await fetch(`${BFF_URL}/api/bff/dashboard/boletines/${estudianteId}`, {
            method: 'POST',
            headers: await headers(),
        })
    );
};

export const getEstudiantesApoderado = async (apoderadoId) => {
    const res = await fetch(`${BFF_URL}/apoderados/${apoderadoId}/estudiantes`, {
        headers: await headers(),
    });

    return res.json();
};

// Convierte la respuesta en datos o en un Error con los detalles de
const leerRespuesta = async (res) => {
    const texto = await res.text();
    const data = texto ? JSON.parse(texto) : {};

    if (!res.ok) {
        const error = new Error(data.error || `Error ${res.status}`);
        error.detalles = data.detalles || [];
        throw error;
    }

    return data;
};


const rabbit = async (metodo, ruta, cuerpo) =>

    leerRespuesta(
        await fetch(`${RABBIT_URL}${ruta}`, {
            method: metodo,
            headers: await headers(),
            body: cuerpo ? JSON.stringify(cuerpo) : undefined,
        })
    );
export const getColasSistema = () => rabbit('GET', '/colas');
export const crearCola = (datos) => rabbit('POST', '/colas', datos);
export const eliminarCola = (nombre) => rabbit('DELETE', `/colas/${encodeURIComponent(nombre)}`);
export const purgarCola = (nombre) => rabbit('POST', `/colas/${encodeURIComponent(nombre)}/purgar`);
export const crearExchange = (datos) => rabbit('POST', '/exchanges', datos);
export const eliminarExchange = (nombre) => rabbit('DELETE', `/exchanges/${encodeURIComponent(nombre)}`);
export const crearBinding = (datos) => rabbit('POST', '/bindings', datos);
export const eliminarBinding = (datos) => rabbit('DELETE', '/bindings', datos); 

export const solicitarBoletin = async (estudianteId) =>
    leerRespuesta(
        await fetch(`${BFF_URL}/api/bff/dashboard/boletines/${estudianteId}`, {
            method: 'POST',
            headers: await headers(),
        })
    );

const KAFKA_URL = `${BFF_URL}/api/bff/kafka`;
const kafka = async (metodo, ruta, cuerpo) => {
    const res = await fetch(`${KAFKA_URL}${ruta}`, {
        method: metodo,
        headers: await headers(),
        body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
    const texto = await res.text();
    let datos = null;
    if (texto) {
        try {
            datos = JSON.parse(texto);
        } catch {
            datos = { message: texto };
        }
    }
    if (!res.ok) {
        throw new Error(datos?.message || datos?.error || `Error

${res.status}`);
    }
    return datos;
};
export const getTopicos = () => kafka('GET', '/topics');
export const crearTopico = (datos) => kafka('POST', '/topics', datos);
export const eliminarTopico = (nombre) => kafka('DELETE',
    `/topics/${encodeURIComponent(nombre)}`);
export const modificarConfigTopico = (nombre, datos) =>
    kafka('PUT', `/topics/${encodeURIComponent(nombre)}/config`, datos);
export const aumentarParticiones = (nombre, datos) =>
    kafka('PUT', `/topics/${encodeURIComponent(nombre)}/partitions`, datos);
export const getGruposConsumidores = () => kafka('GET', '/consumer-groups');

export const getGrupoConsumidor = (id) => kafka('GET', `/consumer-groups/${encodeURIComponent(id)}`);
