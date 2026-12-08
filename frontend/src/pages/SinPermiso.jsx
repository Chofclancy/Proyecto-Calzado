import { Link } from 'react-router-dom';

function SinPermiso() {
    return (
        <div className="status-page">
            <section className="status-card state-card">
                <span className="status-symbol" aria-hidden="true">!</span>
                <p className="page-eyebrow">Acceso restringido</p>
                <h1 className="page-title">No tienes permiso</h1>
                <p className="page-description">Tu cuenta no tiene acceso a esta sección. Si crees que es un error, consulta con el administrador.</p>
                <Link className="app-button app-button--primary" to="/">Volver al inicio</Link>
            </section>
        </div>
    );
}

export default SinPermiso;