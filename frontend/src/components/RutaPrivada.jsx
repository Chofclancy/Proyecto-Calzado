import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

function RutaPrivada(props) {
    const auth = useContext(AuthContext);

    if (auth.cargando) {
        return <p className="mensaje">Cargando sesión...</p>;
    }

    if (auth.usuario === null) {
        return <Navigate to="/login" replace />;
    }

    if (props.roles && props.roles.indexOf(auth.usuario.rol) === -1) {
        return <Navigate to="/sin-permiso" replace />;
    }

    return props.children;
}

export default RutaPrivada;