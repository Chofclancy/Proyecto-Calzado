import { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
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
            <NavLink to="/" className="navbar-marca">Calzado</NavLink>

            <div className="navbar-enlaces">
                {haySesion && <NavLink to="/" end>Inicio</NavLink>}
                {haySesion && <NavLink to="/estilos">Estilos</NavLink>}
                {haySesion && <NavLink to="/nominas">Mis nóminas</NavLink>}
                {esDueno && <NavLink to="/usuarios">Usuarios</NavLink>}
                {!haySesion && <NavLink to="/login">Iniciar sesión</NavLink>}
                {!haySesion && <NavLink to="/registro">Registrarse</NavLink>}
                {haySesion && (
                    <span className="navbar-usuario">
                        {auth.usuario.nombre} ({auth.usuario.rol})
                    </span>
                )}
                {haySesion && (
                    <button className="boton-salir" type="button" onClick={salir}>Cerrar sesión</button>
                )}
            </div>
        </nav>
    );
}

export default Navbar;