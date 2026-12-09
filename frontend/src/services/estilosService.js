import { pedir } from './api'; // Ajusta el nombre si el archivo de Giovanni se llama distinto

export function obtenerEstilos(filtros = {}) {
    const params = new URLSearchParams();

    if (filtros.q) params.append('q', filtros.q);
    if (filtros.precioMin !== '' && filtros.precioMin !== undefined) {
        params.append('precioMin', filtros.precioMin);
    }
    if (filtros.precioMax !== '' && filtros.precioMax !== undefined) {
        params.append('precioMax', filtros.precioMax);
    }
    if (filtros.page) params.append('page', filtros.page);
    if (filtros.limit) params.append('limit', filtros.limit);

    const queryString = params.toString();
    const ruta = queryString ? `/estilos?${queryString}` : '/estilos';

    return pedir(ruta);
}

export function obtenerEstiloPorId(id) {
    return pedir(`/estilos/${id}`);
}

export function crearEstilo(datos) {
    if (datos instanceof FormData) {
        return pedir('/estilos', {
            metodo: 'POST',
            cuerpo: datos
        });
    }
    return pedir('/estilos', {
        metodo: 'POST',
        cuerpo: datos
    });
}

export function actualizarEstilo(id, datos) {
    if (datos instanceof FormData) {
        return pedir(`/estilos/${id}`, {
            metodo: 'PUT',
            cuerpo: datos
        });
    }
    return pedir(`/estilos/${id}`, {
        metodo: 'PUT',
        cuerpo: datos
    });
}

export function eliminarEstilo(id) {
    return pedir(`/estilos/${id}`, {
        metodo: 'DELETE'
    });
}