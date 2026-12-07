import { pedir } from './api';

function adaptarUsuario(usuario) {
    return {
        id: usuario._id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol
    };
}

async function login(correo, password) {
    const datos = await pedir('/auth/login', {
        metodo: 'POST',
        cuerpo: { correo: correo, password: password }
    });
    return { token: datos.token, usuario: adaptarUsuario(datos.usuario) };
}

async function registrar(nombre, correo, password) {
    const datos = await pedir('/auth/registro', {
        metodo: 'POST',
        cuerpo: { nombre: nombre, correo: correo, password: password }
    });
    return adaptarUsuario(datos.usuario);
}

async function obtenerPerfil() {
    const datos = await pedir('/usuarios/me');
    return adaptarUsuario(datos.usuario);
}

export { adaptarUsuario, login, registrar, obtenerPerfil };