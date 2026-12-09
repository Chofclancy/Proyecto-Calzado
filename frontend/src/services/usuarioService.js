import { pedir } from './api';
import { adaptarUsuario } from './authService';

async function listar() {
    const datos = await pedir('/usuarios');
    return datos.usuarios.map(function (usuario) {
        return adaptarUsuario(usuario);
    });
}

async function crear(nombre, correo, password, rol) {
    const datos = await pedir('/usuarios', {
        metodo: 'POST',
        cuerpo: { nombre: nombre, correo: correo, password: password, rol: rol }
    });
    return adaptarUsuario(datos.usuario);
}

async function cambiarRol(id, rol) {
    const datos = await pedir('/usuarios/' + id + '/rol', {
        metodo: 'PATCH',
        cuerpo: { rol: rol }
    });
    return adaptarUsuario(datos.usuario);
}

async function eliminar(id) {
    await pedir('/usuarios/' + id, { metodo: 'DELETE' });
}

export { listar, crear, cambiarRol, eliminar };