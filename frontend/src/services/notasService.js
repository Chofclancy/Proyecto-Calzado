import { pedir } from './api'; // Ajusta el nombre si el archivo de Giovanni se llama distinto

export function obtenerNotasPorEstilo(estiloId) {
    return pedir(`/estilos/${estiloId}/notas`);
}

export function crearNota(estiloId, texto) {
    return pedir(`/estilos/${estiloId}/notas`, {
        metodo: 'POST',
        cuerpo: { texto }
    });
}

export function actualizarNota(notaId, texto) {
    return pedir(`/notas/${notaId}`, {
        metodo: 'PUT',
        cuerpo: { texto }
    });
}

export function eliminarNota(notaId) {
    return pedir(`/notas/${notaId}`, {
        metodo: 'DELETE'
    });
}