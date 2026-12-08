import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

function RutaPrivada(props) {
    const auth = useContext(AuthContext);

    if (auth.cargando) {
        return (
            <div className="loading-page" role="status" aria-live="polite">
                <div className="loading-card state-card">
                    <span className="loading-spinner" aria-hidden="true" />
                    <span className="state-message">Cargando tu espacio de trabajo...</span>
                </div>
            </div>
        );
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