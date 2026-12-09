const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

async function pedir(ruta, opciones) {
    const configuracion = opciones || {};
    const cabeceras = {};
    const esFormData = configuracion.cuerpo instanceof FormData;

    if (!esFormData) {
        cabeceras['Content-Type'] = 'application/json';
    }

    const token = localStorage.getItem('token');
    if (token) {
        cabeceras.Authorization = 'Bearer ' + token;
    }

    const peticion = { method: 'GET', headers: cabeceras };
    if (configuracion.metodo) {
        peticion.method = configuracion.metodo;
    }
    if (configuracion.cuerpo) {
        peticion.body = esFormData
            ? configuracion.cuerpo
            : JSON.stringify(configuracion.cuerpo);
    }

    let respuesta;
    try {
        respuesta = await fetch(API_URL + ruta, peticion);
    } catch (error) {
        throw new Error('No se pudo conectar con el servidor');
    }

    let datos = {};
    try {
        datos = await respuesta.json();
    } catch (error) {
        datos = {};
    }

    if (!respuesta.ok) {
        const errorApi = new Error(datos.mensaje || 'Ocurrió un error');
        errorApi.estado = respuesta.status;
        throw errorApi;
    }

    return datos;
}

export { pedir };