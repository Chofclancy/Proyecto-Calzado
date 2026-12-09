import { pedir } from './api';

async function obtenerPorId(id) {
    return pedir(`/nominas/${id}`);
}

async function listar(filtros = {}) {
    const parametros = new URLSearchParams();

    Object.entries(filtros).forEach(([clave, valor]) => {
        if (valor !== undefined && valor !== '') {
            parametros.append(clave, valor);
        }
    });

    const consulta = parametros.toString();
    return pedir(`/nominas${consulta ? `?${consulta}` : ''}`);
}

async function listarTareas(nominaId, filtros = {}) {
    const parametros = new URLSearchParams();

    Object.entries(filtros).forEach(([clave, valor]) => {
        if (valor !== undefined && valor !== '') {
            parametros.append(clave, valor);
        }
    });

    const consulta = parametros.toString();

    return pedir(
        `/nominas/${nominaId}/tareas${consulta ? `?${consulta}` : ''}`
    );
}

async function abrir() {
    return pedir('/nominas', { metodo: 'POST' });
}

async function cerrarNomina(id) {
    return pedir(`/nominas/${id}/cerrar`, {
        metodo: 'PATCH'
    });
}

async function registrarTarea(nominaId, datos) {
    return pedir(`/nominas/${nominaId}/tareas`, {
        metodo: 'POST',
        cuerpo: datos
    });
}

async function actualizarTarea(nominaId, tareaId, datos) {
    return pedir(`/nominas/${nominaId}/tareas/${tareaId}`, {
        metodo: 'PUT',
        cuerpo: datos
    });
}

export {
    obtenerPorId,
    listar,
    listarTareas,
    abrir,
    cerrarNomina,
    registrarTarea,
    actualizarTarea
};