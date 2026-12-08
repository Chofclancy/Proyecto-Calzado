import { Link } from 'react-router-dom';

function NoEncontrada() {
    return (
        <div className="status-page">
            <section className="status-card state-card">
                <span className="status-symbol">404</span>
                <p className="page-eyebrow">Página no encontrada</p>
                <h1 className="page-title">No encontramos esa página</h1>
                <p className="page-description">Puede que el enlace haya cambiado o que la dirección esté escrita incorrectamente.</p>
                <Link className="app-button app-button--primary" to="/">Volver al inicio</Link>
            </section>
        </div>
    );
}

export default NoEncontrada;