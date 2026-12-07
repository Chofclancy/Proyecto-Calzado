import { useState, useEffect } from 'react';
import AuthContext from './AuthContext';
import * as authService from '../services/authService';

function AuthProvider(props) {
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(localStorage.getItem('token') !== null);

    useEffect(function () {
        if (localStorage.getItem('token') === null) {
            return;
        }

        authService.obtenerPerfil()
            .then(function (datos) {
                setUsuario(datos);
            })
            .catch(function () {
                localStorage.removeItem('token');
                setUsuario(null);
            })
            .finally(function () {
                setCargando(false);
            });
    }, []);

    async function iniciarSesion(correo, password) {
        const resultado = await authService.login(correo, password);
        localStorage.setItem('token', resultado.token);
        setUsuario(resultado.usuario);
    }

    function cerrarSesion() {
        localStorage.removeItem('token');
        setUsuario(null);
    }

    const valor = {
        usuario: usuario,
        cargando: cargando,
        iniciarSesion: iniciarSesion,
        cerrarSesion: cerrarSesion
    };

    return (
        <AuthContext.Provider value={valor}>
            {props.children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;