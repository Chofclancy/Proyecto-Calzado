import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

function Inicio() {
    const auth = useContext(AuthContext);

    return (
        <div className="tarjeta">
            <h1>Bienvenido, {auth.usuario.nombre}</h1>
            <p>Tu rol es: <strong>{auth.usuario.rol}</strong></p>
        </div>
    );
}

export default Inicio;