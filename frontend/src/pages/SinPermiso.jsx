import { Link } from 'react-router-dom';

function SinPermiso() {
    return (
        <div className="tarjeta">
            <h1>Sin permiso</h1>
            <p>Tu rol no tiene acceso a esta sección.</p>
            <Link to="/">Volver al inicio</Link>
        </div>
    );
}

export default SinPermiso;