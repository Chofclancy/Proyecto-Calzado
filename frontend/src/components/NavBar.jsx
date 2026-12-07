import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

function Navbar() {
    const auth = useContext(AuthContext);
    const navigate = useNavigate();

    const haySesion = auth.usuario !== null;
    let esDueno = false;
    if (haySesion && auth.usuario.rol === 'dueño') {
        esDueno = true;
    }

    function salir() {
        auth.cerrarSesion();
        navigate('/login');
    }

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-marca">Calzado</Link>

            <div className="navbar-enlaces">
                {haySesion && <Link to="/">Inicio</Link>}
                {haySesion && <Link to="/estilos">Estilos</Link>}
                {haySesion && <Link to="/nominas">Mis nóminas</Link>}
                {esDueno && <Link to="/usuarios">Usuarios</Link>}
                {!haySesion && <Link to="/login">Iniciar sesión</Link>}
                {!haySesion && <Link to="/registro">Registrarse</Link>}
                {haySesion && (
                    <span className="navbar-usuario">
                        {auth.usuario.nombre} ({auth.usuario.rol})
                    </span>
                )}
                {haySesion && (
                    <button className="boton-salir" onClick={salir}>Cerrar sesión</button>
                )}
            </div>
        </nav>
    );
}

export default Navbar;