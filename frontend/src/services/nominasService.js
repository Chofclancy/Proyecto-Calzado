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

async function abrir() {
    return pedir('/nominas', { metodo: 'POST' });
}

export { obtenerPorId, listar, abrir };