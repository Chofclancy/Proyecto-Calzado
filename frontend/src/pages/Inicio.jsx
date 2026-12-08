import { useContext } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import './Inicio.css';

function Inicio() {
    const auth = useContext(AuthContext);

    return (
        <div className="page-container dashboard-page">
            <section className="dashboard-welcome">
                <div className="dashboard-welcome-copy">
                    <p className="dashboard-kicker">Panel de trabajo</p>
                    <h1>Bienvenido, {auth.usuario.nombre}</h1>
                    <p>Tu espacio para consultar estilos y mantener a mano los detalles de tu trabajo.</p>
                </div>
                <span className="dashboard-role">Sesión activa</span>
            </section>

            <section aria-labelledby="dashboard-section-title">
                <div className="dashboard-section-heading">
                    <div>
                        <p className="page-eyebrow">Acceso rápido</p>
                        <h2 id="dashboard-section-title">¿Qué necesitas hacer?</h2>
                    </div>
                </div>

                <div className="dashboard-cards">
                    <Link to="/estilos" className="dashboard-action-card">
                        <span className="dashboard-card-icon" aria-hidden="true">01</span>
                        <h3>Explorar estilos</h3>
                        <p>Busca modelos por nombre o código y revisa sus detalles.</p>
                        <span className="dashboard-card-link">Abrir catálogo <span aria-hidden="true">→</span></span>
                    </Link>

                    <article className="dashboard-profile-card">
                        <span className="dashboard-card-icon" aria-hidden="true">02</span>
                        <h3>Tu cuenta</h3>
                        <p>Tu perfil tiene acceso a las herramientas asignadas a tu rol.</p>
                        <span className="dashboard-role-label">{auth.usuario.rol}</span>
                    </article>
                </div>
            </section>
        </div>
    );
}

export default Inicio;