import { Link } from 'react-router-dom';

function NoEncontrada() {
    return (
        <div className="tarjeta">
            <h1>404</h1>
            <p>La página que buscas no existe.</p>
            <Link to="/">Volver al inicio</Link>
        </div>
    );
}

export default NoEncontrada;